import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line,
} from "recharts";
import {
  Trophy, ShoppingCart, MessageCircle, Truck, Bell, MapPin, Check, Clock,
  AlertTriangle, Info, CheckCircle2, Sparkles, Search, PackageCheck, Camera,
  Ticket, Crown, Paperclip,
} from "lucide-react";
import type { Empresa, EmpresaData } from "../lib/data";
import { ETAPAS_PEDIDO } from "../lib/data";
import { Card, SectionTitle, PageHeader, Kpi, Badge, FotoSlot, BarraProgresso, fmt, moeda, tooltipStyle } from "../lib/ui";

type P = { d: EmpresaData; e: Empresa };

const rarTone = (r: string) => r === "Lendária" ? "amber" : r === "Muito rara" ? "violet" : r === "Rara" ? "blue" : "slate";
const statusEnvioTone = (s: string) => s === "Entregue" ? "green" : s === "Saiu para entrega" ? "cyan" : s === "Etiqueta gerada" ? "amber" : "blue";

export function Dashboard({ d, e }: P) {
  const k = d.kpis;
  return (
    <div className="space-y-5">
      <PageHeader titulo="Bom dia, Marcelo" sub={`${e.nome} · ${e.cidade} — a loja inteira numa tela só: vendas, estoque, envios e o Agente trabalhando (demonstração).`} cor="#22c55e" />
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3.5">
        <Kpi icon={<Trophy className="w-5 h-5" />} label="Itens no catálogo" value={fmt(k.itensCatalogo)} color="#eab308" color2="#ca8a04" delta={{ valor: "+38 essa semana", positivo: true }} />
        <Kpi icon={<ShoppingCart className="w-5 h-5" />} label="Pedidos hoje" value={k.pedidosHoje} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Vendas de hoje" value={moeda(k.vendasHoje)} color="#0ea5e9" color2="#0369a1" delta={{ valor: "+12%", positivo: true }} />
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Mensagens respondidas" value={k.mensagensHoje} hint="pelo Agente Ranzinza" color="#10b981" color2="#047857" />
        <Kpi icon={<Truck className="w-5 h-5" />} label="Envios em trânsito" value={k.enviosTransito} color="#f97316" color2="#c2410c" />
        <Kpi icon={<Bell className="w-5 h-5" />} label="Alertas de hoje" value={k.alertas} color="#ef4444" color2="#b91c1c" />
      </div>
      <div className="grid lg:grid-cols-2 gap-3.5">
        <Card hover>
          <SectionTitle sub="Valor vendido por dia (R$)">Vendas da semana</SectionTitle>
          <ResponsiveContainer width="100%" height={215}>
            <BarChart data={d.vendasSemana} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
              <XAxis dataKey="dia" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
              <Bar dataKey="vendas" name="Vendas (R$)" fill="#22c55e" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card hover>
          <SectionTitle sub="Pedidos por canal nos últimos 7 dias">De onde vem a venda</SectionTitle>
          <ResponsiveContainer width="100%" height={215}>
            <LineChart data={d.canaisSemana}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
              <XAxis dataKey="canal" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="pedidos" name="Pedidos" stroke="#eab308" strokeWidth={3} dot={{ r: 3.5, fill: "#eab308", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card>
        <SectionTitle right={<Badge tone="amber">{d.maisProcuradas.length} itens</Badge>}>Mais procuradas da semana</SectionTitle>
        <div className="space-y-3">
          {d.maisProcuradas.map((m, i) => (
            <div key={m.nome} className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-yellow-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">{i + 1}</span>
              <span className="flex-1 text-sm font-medium text-slate-700 truncate">{m.nome}</span>
              <span className="text-xs font-bold text-slate-500 w-20 text-right">{m.buscas} buscas</span>
              <div className="w-32 hidden sm:block"><BarraProgresso pct={(m.buscas / d.maisProcuradas[0].buscas) * 100} de="#eab308" para="#22c55e" /></div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle right={<Badge tone="red">{d.alertas.length} itens</Badge>}>Alertas e avisos</SectionTitle>
        <div className="space-y-2">
          {d.alertas.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 text-sm rounded-2xl px-3.5 py-3 ${a.tipo === "alerta" ? "bg-red-50/70 text-red-900" : a.tipo === "ok" ? "bg-emerald-50/70 text-emerald-900" : "bg-sky-50/70 text-sky-900"}`}>
              {a.tipo === "alerta" ? <AlertTriangle className="w-4.5 h-4.5 text-red-500 mt-0.5 shrink-0" />
                : a.tipo === "ok" ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 mt-0.5 shrink-0" />
                : <Info className="w-4.5 h-4.5 text-sky-500 mt-0.5 shrink-0" />}
              <span className="leading-relaxed">{a.texto}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function Catalogo({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Catálogo de Figurinhas" sub="Cada item com foto, valor e localização exata (lote e prateleira) — o Agente consulta este catálogo para responder e vender em todos os canais." cor="#eab308" />
      <div className="flex items-center gap-2 bg-white ring-1 ring-slate-200 rounded-2xl px-3.5 py-2.5 text-slate-400 text-sm max-w-md">
        <Search className="w-4 h-4" /> Buscar por jogador, álbum, ano…
      </div>
      <div className="grid md:grid-cols-2 gap-3.5">
        {d.catalogo.map((f) => (
          <Card key={f.nome} hover className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-16 shrink-0"><FotoSlot ok={f.foto} label="Foto" /></div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-800 leading-snug">{f.nome}</div>
                <div className="text-xs text-slate-500 mt-0.5">{f.album} · {f.ano} · {f.tipo}</div>
              </div>
              <Badge tone={rarTone(f.raridade) as never}>{f.raridade}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold tracking-tight text-slate-800">{moeda(f.valor)}</span>
              <span className={`text-xs font-semibold ${f.qtd <= 3 ? "text-red-500" : "text-slate-500"}`}>{f.qtd} em estoque</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <MapPin className="w-3.5 h-3.5" /> {f.local}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Vendas({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Vendas e Pedidos" sub="Do primeiro contato à entrega: o Agente confirma o Pix, gera a etiqueta, posta e acompanha — você só acompanha por aqui." cor="#22c55e" />
      <div className="space-y-3">
        {d.pedidos.map((p) => (
          <Card key={p.numero} hover>
            <div className="flex flex-wrap items-start gap-3">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-800">{p.numero}</span>
                  <Badge tone="slate">{p.canal}</Badge>
                  <Badge tone={p.pix === "Confirmado" ? "green" : p.pix === "Aguardando" ? "amber" : "blue"}>{p.pix === "Cartão" ? "Cartão" : `Pix ${p.pix.toLowerCase()}`}</Badge>
                </div>
                <div className="text-sm font-semibold text-slate-700 mt-1">{p.item}</div>
                <div className="text-xs text-slate-500">{p.cliente} · {p.data}</div>
              </div>
              <div className="text-lg font-extrabold tracking-tight text-slate-800">{moeda(p.valor)}</div>
            </div>
            <div className="flex items-center gap-1 mt-4">
              {ETAPAS_PEDIDO.map((et, i) => (
                <div key={et} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className={`w-full h-2 rounded-full ${i <= p.etapa ? "bg-gradient-to-r from-emerald-500 to-green-400" : "bg-slate-150 bg-slate-100"}`} />
                  <span className={`text-[10px] font-semibold text-center leading-tight ${i <= p.etapa ? "text-emerald-700" : "text-slate-400"}`}>
                    {i < p.etapa ? "✓ " : ""}{et}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Atendimento({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Atendimento — todos os canais" sub="WhatsApp, Instagram, Facebook e TikTok numa fila só. O Agente Ranzinza responde na hora, consulta o catálogo e o rastreio, e só chama você quando é negociação de verdade." cor="#10b981" />
      <div className="grid grid-cols-3 gap-3.5">
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Mensagens hoje" value={d.kpis.mensagensHoje} color="#10b981" color2="#047857" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Respondidas pelo Agente" value={`${Math.round((d.conversas.filter((c) => c.peloAgente).length / d.conversas.length) * 100)}%`} hint="das conversas recentes" color="#8b5cf6" color2="#6d28d9" />
        <Kpi icon={<Clock className="w-5 h-5" />} label="Tempo de resposta" value="< 1 min" color="#0ea5e9" color2="#0369a1" />
      </div>
      <div className="space-y-3">
        {d.conversas.map((c) => (
          <Card key={c.nome + c.hora} hover className="flex items-start gap-3.5">
            <span className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-green-700 text-white flex items-center justify-center font-extrabold shrink-0">{c.nome.slice(0, 1)}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-800">{c.nome}</span>
                <Badge tone="slate">{c.canal}</Badge>
                <Badge tone={c.status === "Respondida" ? "green" : c.status === "Com o Marcelo" ? "amber" : "blue"}>{c.status}</Badge>
                {c.peloAgente && <Badge tone="violet">Agente Ranzinza</Badge>}
              </div>
              <p className="text-[13px] text-slate-600 leading-relaxed mt-1">{c.assunto}</p>
            </div>
            <span className="text-xs font-semibold text-slate-400 shrink-0">{c.hora}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Logistica({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Logística e Envios" sub="Etiqueta gerada na confirmação do Pix, postagem acompanhada e cliente avisado a cada etapa — inclusive quando ele pergunta “minha figurinha não chegou?”." cor="#f97316" />
      <div className="space-y-3">
        {d.envios.map((en) => (
          <Card key={en.codigo} hover className="flex flex-wrap items-center gap-3.5">
            <span className="w-12 h-12 rounded-2xl tile-icon bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shrink-0"><Truck className="w-6 h-6" /></span>
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-slate-800">{en.codigo}</span>
                <Badge tone={statusEnvioTone(en.status) as never}>{en.status}</Badge>
              </div>
              <div className="text-[13px] text-slate-600 mt-0.5">{en.cliente} · {en.destino} · {en.transportadora}</div>
              <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Rastreio {en.rastreio}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold tracking-wide text-slate-400">PREVISÃO</div>
              <div className="text-sm font-bold text-slate-700">{en.previsao}</div>
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><PackageCheck className="w-5 h-5" /></span>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Suporte de entrega automático:</strong> quando um cliente pergunta pela entrega, o Agente consulta o rastreio na hora, manda a posição e a previsão — sem você parar o que está fazendo. Hoje já foram <strong className="text-slate-800">{fmt(d.kpis.enviosTransito)} envios</strong> acompanhados em tempo real.
          </p>
        </div>
      </Card>
      <p className="text-xs text-slate-400 flex items-center gap-1.5"><Camera className="w-3.5 h-3.5" /> Fotos de conferência da embalagem ficam anexadas a cada envio (demonstração).</p>
      <p className="text-xs text-slate-400 flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> Etiquetas geradas hoje: {d.agente.numeros.etiquetas}.</p>
    </div>
  );
}

export function Rifas({ d }: P) {
  const r = d.rifa;
  const pagos = r.numeros.filter((n) => n.status === "pago");
  const reservados = r.numeros.filter((n) => n.status === "reservado");
  const livres = r.totalNumeros - pagos.length - reservados.length;
  const arrecadado = pagos.length * r.valorNumero;
  const [sel, setSel] = useState(() => r.numeros.find((n) => n.status === "pago") ?? r.numeros[0]);
  const porPessoa = new Map<string, { nome: string; numeros: number; pagos: number }>();
  for (const n of r.numeros) {
    if (n.status === "livre" || !n.participante) continue;
    const atual = porPessoa.get(n.participante) ?? { nome: n.participante, numeros: 0, pagos: 0 };
    atual.numeros += 1;
    if (n.status === "pago") atual.pagos += 1;
    porPessoa.set(n.participante, atual);
  }
  const ranking = [...porPessoa.values()].sort((a, b) => b.numeros - a.numeros || b.pagos - a.pagos).slice(0, 8);
  const celula = (s: string, selecionado: boolean) =>
    s === "pago"
      ? `bg-gradient-to-br from-emerald-500 to-green-600 text-white ${selecionado ? "ring-2 ring-emerald-800 ring-offset-1" : ""}`
      : s === "reservado"
        ? `bg-amber-300 text-amber-900 ${selecionado ? "ring-2 ring-amber-600 ring-offset-1" : ""}`
        : `bg-slate-100 text-slate-400 hover:bg-slate-200 ${selecionado ? "ring-2 ring-slate-500 ring-offset-1" : ""}`;
  return (
    <div className="space-y-4">
      <PageHeader titulo="Rifas" sub={`${r.nome} · ${moeda(r.valorNumero)} por número · Pix ${r.pix} — o Agente cadastra o participante, reserva o número, confere o comprovante e marca o ✅ (grade de demonstração).`} cor="#f43f5e" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<CheckCircle2 className="w-5 h-5" />} label="Números pagos" value={pagos.length} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Clock className="w-5 h-5" />} label="Reservados" value={reservados.length} color="#f59e0b" color2="#d97706" />
        <Kpi icon={<Ticket className="w-5 h-5" />} label="Livres" value={livres} color="#64748b" color2="#334155" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Arrecadado" value={moeda(arrecadado)} color="#f43f5e" color2="#be123c" hint={`de ${moeda(r.totalNumeros * r.valorNumero)} possíveis`} />
      </div>
      <div className="grid lg:grid-cols-3 gap-3.5 items-start">
        <Card className="lg:col-span-2">
          <SectionTitle sub="Toque num número pra ver o participante e o comprovante" right={<Badge tone="pink">{r.status}</Badge>}>Grade de números — {r.totalNumeros}</SectionTitle>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-3 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gradient-to-br from-emerald-500 to-green-600" /> Pago (✅)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-300" /> Reservado</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-200" /> Livre</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {r.numeros.map((n) => (
              <button key={n.numero} onClick={() => setSel(n)} title={n.participante ?? "Livre"}
                className={`w-8 h-8 rounded-lg text-[11px] font-bold flex items-center justify-center transition ${celula(n.status, sel?.numero === n.numero)}`}>
                {n.numero}
              </button>
            ))}
          </div>
          <div className="mt-3"><BarraProgresso pct={((pagos.length + reservados.length) / r.totalNumeros) * 100} de="#f43f5e" para="#22c55e" /></div>
          <p className="text-xs text-slate-400 mt-2">{pagos.length + reservados.length} de {r.totalNumeros} números ocupados — o sorteio acontece assim que fechar todos.</p>
        </Card>
        <div className="space-y-3.5">
          <Card>
            <SectionTitle sub={sel ? `Número ${sel.numero}` : undefined}>Detalhe do número</SectionTitle>
            {sel && sel.status !== "livre" ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-800">{sel.participante}</span>
                  <Badge tone={sel.status === "pago" ? "green" : "amber"}>{sel.status === "pago" ? "Pago ✅" : "Reservado"}</Badge>
                </div>
                <div className="text-xs text-slate-500">WhatsApp {sel.whatsapp}</div>
                {sel.comprovante
                  ? <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2"><Paperclip className="w-3.5 h-3.5" /> {sel.comprovante}</div>
                  : <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl px-3 py-2"><Clock className="w-3.5 h-3.5" /> Aguardando o comprovante do Pix</div>}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Número <strong className="text-slate-700">{sel?.numero}</strong> livre — é só o participante chamar no grupo, pagar o Pix e o Agente marca aqui.</p>
            )}
          </Card>
          <Card>
            <SectionTitle sub="Quem mais comprou números nesta rifa">Maiores compradores</SectionTitle>
            <div className="space-y-2.5">
              {ranking.map((p, i) => (
                <div key={p.nome} className="flex items-center gap-2.5">
                  <span className={`w-6 h-6 rounded-lg text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 ${i === 0 ? "bg-gradient-to-br from-amber-400 to-yellow-600" : "bg-slate-300"}`}>
                    {i === 0 ? <Crown className="w-3.5 h-3.5" /> : i + 1}
                  </span>
                  <span className="flex-1 text-sm font-medium text-slate-700 truncate">{p.nome}</span>
                  <span className="text-xs font-bold text-slate-500">{p.numeros} números</span>
                  <Badge tone="green">{p.pagos} pagos</Badge>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionTitle>Prêmios</SectionTitle>
            <ul className="space-y-1.5">
              {r.premios.map((p) => (
                <li key={p} className="text-[13px] text-slate-600 flex gap-2"><Trophy className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> {p}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 mt-3">Envio dos prêmios em até 7 dias após o sorteio.</p>
          </Card>
        </div>
      </div>
      <p className="text-xs text-slate-400 flex items-center gap-1.5"><Info className="w-3.5 h-3.5" /> Participantes e números acima são de demonstração. Na operação real, quem cadastra e atualiza é o Agente, direto no banco de dados.</p>
    </div>
  );
}
