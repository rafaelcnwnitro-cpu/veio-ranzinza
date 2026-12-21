import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  HandCoins, Receipt, Wallet, ScrollText, Bot, Send, Sparkles, MessageCircle, Truck, Megaphone,
} from "lucide-react";
import type { Empresa, EmpresaData } from "../lib/data";
import { Card, SectionTitle, PageHeader, Kpi, Badge, moeda, fmt, tooltipStyle } from "../lib/ui";

type P = { d: EmpresaData; e: Empresa };

const recTone = (s: string) => s === "Recebido" ? "green" : s === "Vencido" ? "red" : "amber";
const pagTone = (s: string) => s === "Pago" ? "green" : s === "Vencido" ? "red" : "amber";
const nfTone = (s: string) => s === "Emitida" ? "green" : s === "Enviada ao cliente" ? "blue" : "amber";

export function Receber({ d }: P) {
  const total = d.receber.reduce((a, c) => a + c.valor, 0);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Contas a Receber" sub="Pix de venda cai aqui automaticamente: o Agente confere o comprovante, baixa a conta e libera a etiqueta do envio." cor="#10b981" />
      <div className="grid md:grid-cols-2 gap-3.5">
        {d.receber.map((c) => (
          <Card key={c.cliente + c.descricao} hover className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl tile-icon bg-gradient-to-br from-emerald-500 to-green-700 text-white flex items-center justify-center shrink-0"><HandCoins className="w-5 h-5" /></span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 leading-snug">{c.cliente}</div>
              <div className="text-xs text-slate-500">{c.descricao} · vence {c.vencimento}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-extrabold text-slate-800">{moeda(c.valor)}</div>
              <Badge tone={recTone(c.status) as never}>{c.status}</Badge>
            </div>
          </Card>
        ))}
      </div>
      <Card className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">Total em aberto/recebido no período</span>
        <span className="text-xl font-extrabold text-slate-800">{moeda(total)}</span>
      </Card>
    </div>
  );
}

export function Pagar({ d }: P) {
  const total = d.pagar.reduce((a, c) => a + c.valor, 0);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Contas a Pagar" sub="Lotes de fornecedores, fretes, anúncios e estrutura — tudo com vencimento à vista para nada atrasar." cor="#ef4444" />
      <div className="grid md:grid-cols-2 gap-3.5">
        {d.pagar.map((c) => (
          <Card key={c.descricao} hover className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl tile-icon bg-gradient-to-br from-red-500 to-rose-700 text-white flex items-center justify-center shrink-0"><Receipt className="w-5 h-5" /></span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 leading-snug">{c.descricao}</div>
              <div className="text-xs text-slate-500">{c.categoria} · vence {c.vencimento}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-extrabold text-slate-800">{moeda(c.valor)}</div>
              <Badge tone={pagTone(c.status) as never}>{c.status}</Badge>
            </div>
          </Card>
        ))}
      </div>
      <Card className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">Total de contas do período</span>
        <span className="text-xl font-extrabold text-slate-800">{moeda(total)}</span>
      </Card>
    </div>
  );
}

export function Fluxo({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Fluxo de Caixa" sub="Entradas e saídas da loja, dia a dia e mês a mês — sem planilha e sem acordar às 4h da manhã para conferir." cor="#0ea5e9" />
      <div className="grid grid-cols-2 gap-3.5">
        <Kpi icon={<Wallet className="w-5 h-5" />} label="Saldo atual" value={moeda(d.saldo)} color="#059669" color2="#065f46" />
        <Kpi icon={<HandCoins className="w-5 h-5" />} label="Receita do mês" value={moeda(d.dre.receita)} color="#22c55e" color2="#15803d" delta={{ valor: "+12% vs. mês anterior", positivo: true }} />
      </div>
      <div className="grid lg:grid-cols-2 gap-3.5">
        <Card hover>
          <SectionTitle sub="Entradas x saídas por dia (R$)">Semana</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={d.fluxoSemana} barCategoryGap="28%">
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
            <BarChart data={d.fluxoMeses} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
              <XAxis dataKey="mes" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
              <Bar dataKey="entradas" name="Entradas" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
              <Bar dataKey="saidas" name="Saídas" fill="#f43f5e" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

export function Dre({ d }: P) {
  const total = d.dre.linhas.reduce((a, l) => a + l.valor, 0);
  const lucro = d.dre.receita - total;
  return (
    <div className="space-y-4">
      <PageHeader titulo="DRE do Mês" sub="O resultado da loja montado sozinho a partir das vendas, dos lotes e das despesas." cor="#6366f1" />
      <Card>
        <div className="flex items-center justify-between py-1.5">
          <span className="font-bold text-slate-800">Receita de vendas</span>
          <span className="font-extrabold text-slate-800">{moeda(d.dre.receita)}</span>
        </div>
        {d.dre.linhas.map((l) => (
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
    </div>
  );
}

export function Notas({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Notas Fiscais" sub="Venda confirmada, nota emitida: o Agente emite e envia ao cliente junto com a confirmação do pedido." cor="#0d9488" />
      <div className="space-y-3">
        {d.notas.map((n) => (
          <Card key={n.numero} hover className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl tile-icon bg-gradient-to-br from-teal-500 to-emerald-700 text-white flex items-center justify-center shrink-0"><ScrollText className="w-5 h-5" /></span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800">{n.numero} · {n.cliente}</div>
              <div className="text-xs text-slate-500">{n.descricao}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-extrabold text-slate-800">{moeda(n.valor)}</div>
              <Badge tone={nfTone(n.status) as never}>{n.status}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Agente({ d }: P) {
  const a = d.agente;
  const areaIcon = (area: string) => area === "Logística" ? <Truck className="w-4 h-4" /> : area === "Financeiro" ? <Wallet className="w-4 h-4" /> : area === "Mídias" ? <Megaphone className="w-4 h-4" /> : area === "Vendas" ? <Send className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />;
  return (
    <div className="space-y-5">
      <PageHeader titulo="Agente Ranzinza" sub="O funcionário virtual da loja: atende, vende, confirma Pix, gera etiqueta, posta nas redes e faz o relatório — 24 horas por dia, sem você acordar às 4h da manhã." cor="#8b5cf6" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Mensagens respondidas hoje" value={fmt(a.numeros.mensagens)} color="#10b981" color2="#047857" />
        <Kpi icon={<Send className="w-5 h-5" />} label="Pedidos fechados hoje" value={a.numeros.pedidosFechados} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Truck className="w-5 h-5" />} label="Etiquetas geradas hoje" value={a.numeros.etiquetas} color="#f97316" color2="#c2410c" />
        <Kpi icon={<Megaphone className="w-5 h-5" />} label="Posts publicados hoje" value={a.numeros.posts} color="#ec4899" color2="#be185d" />
      </div>
      <Card>
        <SectionTitle sub="Tudo registrado, na ordem em que aconteceu" right={<Badge tone="violet"><Sparkles className="w-3 h-3" /> Trabalhando agora</Badge>}>Atividade do Agente — hoje</SectionTitle>
        <div className="space-y-2">
          {a.atividades.map((at, i) => (
            <div key={i} className="flex items-start gap-3 text-sm rounded-2xl bg-violet-50/60 px-3.5 py-3">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white flex items-center justify-center shrink-0">{areaIcon(at.area)}</span>
              <div className="flex-1 leading-relaxed text-slate-700">
                <strong className="text-slate-800">Agente Ranzinza</strong> {at.texto}
              </div>
              <span className="text-xs font-bold text-slate-400 shrink-0">{at.hora}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle sub="Emitidas automaticamente pelo Agente">Notas fiscais do Agente</SectionTitle>
        <div className="space-y-2.5">
          {a.notas.map((n) => (
            <div key={n.numero} className="flex items-center gap-3 text-sm">
              <Bot className="w-4 h-4 text-violet-500 shrink-0" />
              <span className="flex-1 text-slate-700"><strong className="text-slate-800">{n.numero}</strong> · {n.cliente} — {n.descricao}</span>
              <span className="font-bold text-slate-800">{moeda(n.valor)}</span>
              <Badge tone={nfTone(n.status) as never}>{n.status}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
