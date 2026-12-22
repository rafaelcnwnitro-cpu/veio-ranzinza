import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  HandCoins, Receipt, Wallet, ScrollText, Send, Sparkles, MessageCircle, Bell,
} from "lucide-react";
import type { Empresa } from "../lib/data";
import type { OnlineData, Lancamento } from "../lib/api";
import {
  avisosPendentes, eventosDeHoje, receitasDoMes, despesasDoMes, dataFmt, dataHoraFmt, dataSimplesFmt,
} from "../lib/api";
import { Card, SectionTitle, PageHeader, Kpi, Badge, EmptyState, moeda, tooltipStyle } from "../lib/ui";

type P = { d: OnlineData; e: Empresa };

function ListaLancamentos({ itens, tipo }: { itens: Lancamento[]; tipo: "receita" | "despesa" }) {
  const Icone = tipo === "receita" ? HandCoins : Receipt;
  const grad = tipo === "receita" ? "from-emerald-500 to-green-700" : "from-red-500 to-rose-700";
  return (
    <div className="grid md:grid-cols-2 gap-3.5">
      {itens.map((c) => (
        <Card key={c.id} hover className="flex items-center gap-3.5">
          <span className={`w-11 h-11 rounded-2xl tile-icon bg-gradient-to-br ${grad} text-white flex items-center justify-center shrink-0`}><Icone className="w-5 h-5" /></span>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-slate-800 leading-snug">{c.descricao}</div>
            <div className="text-xs text-slate-500">{c.categoria ?? (tipo === "receita" ? "Receita" : "Despesa")} · {dataSimplesFmt(c.data)}</div>
          </div>
          <div className={`font-extrabold shrink-0 ${tipo === "receita" ? "text-emerald-600" : "text-red-500"}`}>{moeda(c.valor)}</div>
        </Card>
      ))}
    </div>
  );
}

export function Receber({ d }: P) {
  const itens = d.financeiro.filter((f) => f.tipo === "receita");
  const total = itens.reduce((a, c) => a + c.valor, 0);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Contas a Receber" sub="Toda receita que o Agente registra no financeiro da loja: Pix de venda, rifa e o que mais entrar — direto do banco de dados." cor="#10b981" />
      {itens.length === 0 ? (
        <EmptyState texto="Nenhuma receita registrada ainda. Quando o Agente lançar a primeira entrada no financeiro, ela aparece aqui." />
      ) : (
        <>
          <ListaLancamentos itens={itens} tipo="receita" />
          <Card className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Total de receitas registradas</span>
            <span className="text-xl font-extrabold text-emerald-600">{moeda(total)}</span>
          </Card>
        </>
      )}
    </div>
  );
}

export function Pagar({ d }: P) {
  const itens = d.financeiro.filter((f) => f.tipo === "despesa");
  const total = itens.reduce((a, c) => a + c.valor, 0);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Contas a Pagar" sub="Toda despesa que o Agente registra no financeiro da loja: lotes, fretes, anúncios e estrutura — direto do banco de dados." cor="#ef4444" />
      {itens.length === 0 ? (
        <EmptyState texto="Nenhuma despesa registrada ainda. Quando o Agente lançar a primeira saída no financeiro, ela aparece aqui." />
      ) : (
        <>
          <ListaLancamentos itens={itens} tipo="despesa" />
          <Card className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Total de despesas registradas</span>
            <span className="text-xl font-extrabold text-red-500">{moeda(total)}</span>
          </Card>
        </>
      )}
    </div>
  );
}

/* Agrupa os lançamentos por dia da semana atual e pelos últimos 6 meses. */
function agruparFluxo(fs: Lancamento[]) {
  const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const hoje = new Date();
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - ((hoje.getDay() + 6) % 7));
  const semana = diasSemana.slice(1).concat(diasSemana[0]).map((dia, i) => {
    const dt = new Date(segunda);
    dt.setDate(segunda.getDate() + i);
    const chave = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    return {
      dia,
      entradas: fs.filter((f) => f.tipo === "receita" && f.data === chave).reduce((a, f) => a + f.valor, 0),
      saidas: fs.filter((f) => f.tipo === "despesa" && f.data === chave).reduce((a, f) => a + f.valor, 0),
    };
  });
  const mesesNomes = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const meses: { mes: string; entradas: number; saidas: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chave = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    meses.push({
      mes: mesesNomes[dt.getMonth()],
      entradas: fs.filter((f) => f.tipo === "receita" && f.data.startsWith(chave)).reduce((a, f) => a + f.valor, 0),
      saidas: fs.filter((f) => f.tipo === "despesa" && f.data.startsWith(chave)).reduce((a, f) => a + f.valor, 0),
    });
  }
  return { semana, meses };
}

export function Fluxo({ d }: P) {
  const { semana, meses } = useMemo(() => agruparFluxo(d.financeiro), [d.financeiro]);
  const saldo = d.financeiro.reduce((a, f) => a + (f.tipo === "receita" ? f.valor : -f.valor), 0);
  const receitaMes = receitasDoMes(d.financeiro).reduce((a, f) => a + f.valor, 0);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Fluxo de Caixa" sub="Entradas e saídas da loja, dia a dia e mês a mês — montado sozinho a partir do financeiro registrado pelo Agente." cor="#0ea5e9" />
      <div className="grid grid-cols-2 gap-3.5">
        <Kpi icon={<Wallet className="w-5 h-5" />} label="Saldo (receitas − despesas)" value={moeda(saldo)} color="#059669" color2="#065f46" />
        <Kpi icon={<HandCoins className="w-5 h-5" />} label="Receita do mês" value={moeda(receitaMes)} color="#22c55e" color2="#15803d" />
      </div>
      {d.financeiro.length === 0 ? (
        <EmptyState texto="Nenhum lançamento no financeiro ainda. Os gráficos nascem assim que o Agente registrar a primeira entrada ou saída." />
      ) : (
        <div className="grid lg:grid-cols-2 gap-3.5">
          <Card hover>
            <SectionTitle sub="Entradas x saídas por dia (R$)">Semana atual</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={semana} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
                <XAxis dataKey="dia" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
                <Bar dataKey="entradas" name="Entradas" fill="#22c55e" radius={[5, 5, 0, 0]} />
                <Bar dataKey="saidas" name="Saídas" fill="#f97316" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card hover>
            <SectionTitle sub="Entradas x saídas por mês (R$)">Últimos meses</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={meses} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
                <Bar dataKey="entradas" name="Entradas" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                <Bar dataKey="saidas" name="Saídas" fill="#f43f5e" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
    </div>
  );
}

export function Dre({ d }: P) {
  const receitas = receitasDoMes(d.financeiro);
  const despesas = despesasDoMes(d.financeiro);
  const receita = receitas.reduce((a, f) => a + f.valor, 0);
  const porCategoria = useMemo(() => {
    const m = new Map<string, number>();
    despesas.forEach((f) => m.set(f.categoria ?? "Outras despesas", (m.get(f.categoria ?? "Outras despesas") ?? 0) + f.valor));
    return [...m.entries()].map(([label, valor]) => ({ label, valor })).sort((a, b) => b.valor - a.valor);
  }, [despesas]);
  const total = porCategoria.reduce((a, l) => a + l.valor, 0);
  const lucro = receita - total;
  return (
    <div className="space-y-4">
      <PageHeader titulo="DRE do Mês" sub="O resultado da loja no mês atual, montado a partir das receitas e despesas registradas no financeiro." cor="#6366f1" />
      {receitas.length === 0 && despesas.length === 0 ? (
        <EmptyState texto="Nenhum lançamento neste mês ainda. O DRE se monta sozinho conforme o Agente registra o financeiro." />
      ) : (
        <Card>
          <div className="flex items-center justify-between py-1.5">
            <span className="font-bold text-slate-800">Receita do mês</span>
            <span className="font-extrabold text-slate-800">{moeda(receita)}</span>
          </div>
          {porCategoria.map((l) => (
            <div key={l.label} className="flex items-center justify-between py-1.5 border-t border-slate-100">
              <span className="text-sm text-slate-600">(–) {l.label}</span>
              <span className="text-sm font-semibold text-red-500">{moeda(l.valor)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-3 mt-1 border-t-2 border-slate-200">
            <span className="font-extrabold text-slate-800">Resultado do mês</span>
            <span className={`text-xl font-extrabold ${lucro >= 0 ? "text-emerald-600" : "text-red-500"}`}>{moeda(lucro)}</span>
          </div>
        </Card>
      )}
    </div>
  );
}

export function Notas() {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Notas Fiscais" sub="As notas das vendas, emitidas e enviadas ao cliente junto com a confirmação do pedido." cor="#0d9488" />
      <Card className="text-center py-12">
        <span className="inline-flex w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 items-center justify-center mb-3"><ScrollText className="w-6 h-6" /></span>
        <p className="text-sm font-semibold text-slate-700">Nenhuma nota fiscal por aqui — e nenhuma foi emitida.</p>
        <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
          A emissão de notas ainda não está ligada ao sistema. Quando o emissor for conectado, as notas emitidas aparecem nesta tela, uma a uma.
        </p>
      </Card>
    </div>
  );
}

export function Agente({ d }: P) {
  const pendentes = avisosPendentes(d.avisos);
  return (
    <div className="space-y-5">
      <PageHeader titulo="Agente Ranzinza" sub="O funcionário virtual da loja: atende, vende, confirma Pix, gera etiqueta e registra tudo no sistema — 24 horas por dia. Aqui você vê os avisos que ele deixa pra você." cor="#8b5cf6" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<Bell className="w-5 h-5" />} label="Avisos aguardando você" value={pendentes.length} color="#ef4444" color2="#b91c1c" />
        <Kpi icon={<Send className="w-5 h-5" />} label="Pedidos registrados" value={d.pedidos.length} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Itens no catálogo" value={d.catalogo.length} color="#eab308" color2="#ca8a04" />
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Eventos do WhatsApp hoje" value={eventosDeHoje(d.eventos).length} color="#10b981" color2="#047857" />
      </div>
      <Card>
        <SectionTitle sub="Na ordem em que o Agente registrou — dúvidas, marcos e pedidos de decisão" right={<Badge tone="violet">{d.avisos.length} no total</Badge>}>Avisos do Agente</SectionTitle>
        {d.avisos.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">Nenhum aviso registrado ainda. Quando o Agente tiver uma dúvida ou um marco pra te contar, ele aparece aqui.</p>
        ) : (
          <div className="space-y-2">
            {d.avisos.map((a) => (
              <div key={a.id} className="flex items-start gap-3 text-sm rounded-2xl bg-violet-50/60 px-3.5 py-3">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white flex items-center justify-center shrink-0"><Bell className="w-4 h-4" /></span>
                <div className="flex-1 leading-relaxed text-slate-700 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-slate-800 capitalize">{a.tipo}</strong>
                    <Badge tone={a.resolvido ? "green" : "amber"}>{a.resolvido ? "Resolvido" : "Pendente"}</Badge>
                  </div>
                  <p className="mt-0.5">{a.mensagem}</p>
                </div>
                <span className="text-xs font-bold text-slate-400 shrink-0">{dataHoraFmt(a.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
      <p className="text-xs text-slate-400">Os avisos somem daqui quando o Agente os marca como resolvidos no sistema. Última leitura: {dataFmt(new Date().toISOString())}.</p>
    </div>
  );
}
