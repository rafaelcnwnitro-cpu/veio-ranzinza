import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  PackageSearch, Truck, Megaphone, FileBarChart, Settings, Pin, User, CheckCircle2,
  KeyRound,
} from "lucide-react";
import type { Empresa } from "../lib/data";
import type { OnlineData } from "../lib/api";
import {
  pedidosDeHoje, vendasDeHoje, eventosDeHoje, avisosPendentes, enviosEmTransito,
  receitasDoMes, despesasDoMes, dataFmt, ErroApi, trocarSenha,
} from "../lib/api";
import { Card, SectionTitle, PageHeader, Kpi, Badge, EmptyState, fmt, moeda, tooltipStyle } from "../lib/ui";

type P = { d: OnlineData; e: Empresa };

export function Fornecedores({ d }: P) {
  return (
    <div className="space-y-5">
      <PageHeader titulo="Fornecedores e Lotes" sub="Quem vende pra loja: distribuidores, colecionadores parceiros e fábricas — o cadastro que o Agente usa pra acompanhar cada compra." cor="#a855f7" />
      {d.fornecedores.length === 0 ? (
        <EmptyState texto="Nenhum fornecedor cadastrado ainda. Quando o Agente cadastrar o primeiro, ele aparece aqui." />
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {d.fornecedores.map((f) => (
            <Card key={f.id} hover className="flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <span className="w-12 h-12 rounded-2xl tile-icon bg-gradient-to-br from-purple-500 to-violet-700 text-white flex items-center justify-center shrink-0"><PackageSearch className="w-6 h-6" /></span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 leading-snug">{f.nome}</div>
                  <div className="text-xs text-slate-500">{f.contato ?? "Contato não informado"} · desde {dataFmt(f.created_at)}</div>
                </div>
              </div>
              {f.observacoes && <div className="text-[13px] text-slate-600 bg-slate-50 rounded-xl px-3 py-2">{f.observacoes}</div>}
            </Card>
          ))}
        </div>
      )}
      <div className="space-y-3">
        <SectionTitle sub="Compras a caminho e recém-chegadas">Lotes em acompanhamento</SectionTitle>
        <Card className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0"><Truck className="w-5 h-5" /></span>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Nenhum lote registrado ainda.</strong> O acompanhamento de lotes de compra (rastreio, chegada e conferência) entra numa próxima fase do sistema — por enquanto, quem acompanha as compras é o Agente, e os itens conferidos entram direto no catálogo.
          </p>
        </Card>
      </div>
    </div>
  );
}

export function Campanhas() {
  return (
    <div className="space-y-5">
      <PageHeader titulo="Campanhas e Mídias Sociais" sub="Facebook, Instagram, TikTok, Google e o status do WhatsApp — onde a loja aparece pra vender." cor="#ec4899" />
      <Card className="text-center py-12">
        <span className="inline-flex w-12 h-12 rounded-2xl bg-pink-50 text-pink-600 items-center justify-center mb-3"><Megaphone className="w-6 h-6" /></span>
        <p className="text-sm font-semibold text-slate-700">Nenhuma campanha registrada ainda.</p>
        <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
          Esta área entra em breve: quando o Agente Ranzinza começar a publicar e anunciar, as campanhas, os posts e os resultados aparecem aqui.
        </p>
      </Card>
    </div>
  );
}

export function Relatorios({ d }: P) {
  const receitaMes = receitasDoMes(d.financeiro).reduce((a, f) => a + f.valor, 0);
  const resultadoMes = receitaMes - despesasDoMes(d.financeiro).reduce((a, f) => a + f.valor, 0);
  const meses = useMemo(() => {
    const nomes = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const hoje = new Date();
    const out: { mes: string; entradas: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const chave = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      out.push({
        mes: nomes[dt.getMonth()],
        entradas: d.financeiro.filter((f) => f.tipo === "receita" && f.data.startsWith(chave)).reduce((a, f) => a + f.valor, 0),
      });
    }
    return out;
  }, [d.financeiro]);
  const hojePedidos = pedidosDeHoje(d.pedidos);
  const pendentes = avisosPendentes(d.avisos);
  return (
    <div className="space-y-5">
      <PageHeader titulo="Relatórios" sub="Os números da loja montados a partir dos registros reais do sistema — sem você montar nada na mão." cor="#3b82f6" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Receita do mês" value={moeda(receitaMes)} color="#22c55e" color2="#15803d" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Resultado do mês" value={moeda(resultadoMes)} color="#6366f1" color2="#4338ca" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Pedidos registrados" value={fmt(d.pedidos.length)} color="#0ea5e9" color2="#0369a1" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Itens no catálogo" value={fmt(d.catalogo.length)} color="#eab308" color2="#ca8a04" />
      </div>
      <Card hover>
        <SectionTitle sub="Entradas dos últimos meses (R$)">Evolução da loja</SectionTitle>
        {d.financeiro.some((f) => f.tipo === "receita") ? (
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={meses} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
              <XAxis dataKey="mes" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
              <Bar dataKey="entradas" name="Entradas" fill="#3b82f6" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-500 py-8 text-center">Nenhuma receita registrada ainda — o gráfico nasce com o primeiro lançamento do financeiro.</p>
        )}
      </Card>
      <Card>
        <SectionTitle>Relatório de fim de dia — hoje</SectionTitle>
        <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
          <p>🏆 <strong className="text-slate-800">{hojePedidos.length} pedidos</strong> e <strong className="text-slate-800">{moeda(vendasDeHoje(d.pedidos))}</strong> em vendas hoje.</p>
          <p>💬 <strong className="text-slate-800">{eventosDeHoje(d.eventos).length} eventos</strong> chegaram na linha do WhatsApp hoje.</p>
          <p>🚚 <strong className="text-slate-800">{enviosEmTransito(d.pedidos).length} envios</strong> em trânsito neste momento.</p>
          <p>🔔 <strong className="text-slate-800">{pendentes.length} avisos</strong> do Agente aguardando você.</p>
          <p>🎟️ Rifa: <strong className="text-slate-800">{d.rifa ? `${d.rifa.resumo.ocupados} de ${d.rifa.resumo.total} números ocupados` : "nenhuma rifa aberta"}</strong>{d.rifa ? `, ${moeda(d.rifa.resumo.arrecadado)} arrecadados` : ""}.</p>
        </div>
      </Card>
      <Card>
        <SectionTitle>Avisos da loja</SectionTitle>
        {d.avisos.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum aviso registrado ainda.</p>
        ) : (
          <div className="space-y-3">
            {d.avisos.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <Pin className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-800 capitalize">{a.tipo}</div>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{a.mensagem}</p>
                  <div className="text-[11px] text-slate-400 mt-0.5">Agente Ranzinza · {dataFmt(a.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100";

/** Troca da senha de acesso — agora NO SERVIDOR: vale em todos os aparelhos. */
function SegurancaSenha() {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function trocar(e: React.FormEvent) {
    e.preventDefault();
    setOk(false);
    setErro("");
    if (nova.length < 6) { setErro("A nova senha precisa de pelo menos 6 caracteres."); return; }
    if (nova !== confirma) { setErro("A confirmação não bate com a nova senha."); return; }
    setEnviando(true);
    try {
      await trocarSenha(atual, nova);
      setAtual(""); setNova(""); setConfirma("");
      setOk(true);
    } catch (err) {
      setErro(err instanceof ErroApi ? err.message : "Erro ao trocar a senha. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Card>
      <SectionTitle>Segurança — Senha de acesso</SectionTitle>
      <form onSubmit={trocar} className="space-y-3 max-w-md">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5" htmlFor="senha-atual">Senha atual</label>
          <input id="senha-atual" type="password" value={atual} onChange={(e) => { setAtual(e.target.value); setErro(""); setOk(false); }} className={inputCls} autoComplete="current-password" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5" htmlFor="senha-nova">Nova senha</label>
          <input id="senha-nova" type="password" value={nova} onChange={(e) => { setNova(e.target.value); setErro(""); setOk(false); }} className={inputCls} autoComplete="new-password" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5" htmlFor="senha-confirma">Confirmar nova senha</label>
          <input id="senha-confirma" type="password" value={confirma} onChange={(e) => { setConfirma(e.target.value); setErro(""); setOk(false); }} className={inputCls} autoComplete="new-password" />
        </div>
        {erro && <p className="text-[13px] font-semibold text-red-600">{erro}</p>}
        {ok && (
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Senha trocada com sucesso — já vale em todos os aparelhos no próximo login.
          </p>
        )}
        <button type="submit" disabled={enviando} className="inline-flex items-center gap-2 rounded-xl bg-[#052e16] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-125 active:scale-[0.98] disabled:opacity-60">
          <KeyRound className="w-4 h-4" /> {enviando ? "Trocando…" : "Trocar senha"}
        </button>
      </form>
      <p className="mt-4 text-xs leading-relaxed text-slate-400 max-w-md">
        A senha fica guardada no servidor do sistema: trocou aqui, já vale em qualquer aparelho — celular, computador, onde entrar.
      </p>
    </Card>
  );
}

const USUARIOS = [
  { nome: "Marcelo", cargo: "Dono / Administrador", acesso: "Total", status: "Ativo" },
  { nome: "Agente Ranzinza", cargo: "Assistente virtual (IA)", acesso: "Operação automática", status: "Ativo" },
];

export function Config() {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Configurações" sub="Quem acessa o quê — e o Agente Ranzinza como membro da equipe, com as automações ligadas." cor="#64748b" />
      <div className="space-y-3">
        {USUARIOS.map((u) => (
          <Card key={u.nome} hover className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-white flex items-center justify-center shrink-0"><User className="w-5 h-5" /></span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800">{u.nome}</div>
              <div className="text-xs text-slate-500">{u.cargo} · acesso {u.acesso}</div>
            </div>
            <Badge tone="green">{u.status}</Badge>
          </Card>
        ))}
      </div>
      <Card>
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"><Settings className="w-5 h-5" /></span>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Sistema online:</strong> todas as telas leem do banco de dados em tempo real — o que o Agente registra na operação aparece aqui. Automações ativas: atendimento no WhatsApp, confirmação de Pix com comprovante, cadastro de clientes e da rifa, e os avisos nesta tela.
          </p>
        </div>
      </Card>
      <SegurancaSenha />
    </div>
  );
}
