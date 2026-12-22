import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  Trophy, ShoppingCart, MessageCircle, Truck, Bell, MapPin, Clock,
  Info, CheckCircle2, Sparkles, Search,
  Ticket, Crown, Paperclip, Users, ExternalLink,
} from "lucide-react";
import type { Empresa } from "../lib/data";
import { ETAPAS_PEDIDO } from "../lib/data";
import type { OnlineData, Pedido, RifaNumeroLinha } from "../lib/api";
import {
  pedidosDeHoje, vendasDeHoje, eventosDeHoje, avisosPendentes, enviosEmTransito,
  dataFmt, dataHoraFmt,
} from "../lib/api";
import { Card, SectionTitle, PageHeader, Kpi, Badge, FotoSlot, BarraProgresso, EmptyState, fmt, moeda, tooltipStyle } from "../lib/ui";

type P = { d: OnlineData; e: Empresa };

const rarTone = (r: string) => r === "Lendária" ? "amber" : r === "Muito rara" ? "violet" : r === "Rara" ? "blue" : "slate";
const tipoLabel: Record<string, string> = { album: "Álbum", pacote: "Pacote fechado", avulsa: "Avulsa", lote: "Lote" };
const statusItemTone = (s: string) => s === "disponivel" ? "green" : s === "reservado" ? "amber" : "slate";
const statusItemLabel: Record<string, string> = { disponivel: "Disponível", reservado: "Reservado", vendido: "Vendido" };
const envioLabel: Record<string, string> = { aguardando: "Aguardando", etiqueta_gerada: "Etiqueta gerada", enviado: "Em trânsito", entregue: "Entregue" };
const envioTone = (s: string) => s === "entregue" ? "green" : s === "enviado" ? "cyan" : s === "etiqueta_gerada" ? "amber" : "slate";

function etapaDe(p: Pedido): number {
  switch (p.envio_status) {
    case "entregue": return 4;
    case "enviado": return 3;
    case "etiqueta_gerada": return 2;
    default: return p.pix_status === "confirmado" ? 1 : 0;
  }
}

/* ================= Painel Geral ================= */
export function Dashboard({ d, e }: P) {
  const hoje = pedidosDeHoje(d.pedidos);
  const pendentes = avisosPendentes(d.avisos);
  const unidades = d.catalogo.reduce((a, i) => a + i.quantidade, 0);
  const semana = useMemo(() => {
    const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const out: { dia: string; vendas: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const vendas = d.pedidos
        .filter((p) => {
          const c = new Date(p.created_at);
          return c.getFullYear() === dt.getFullYear() && c.getMonth() === dt.getMonth() && c.getDate() === dt.getDate();
        })
        .reduce((a, p) => a + (p.valor ?? 0), 0);
      out.push({ dia: dias[dt.getDay()], vendas });
    }
    return out;
  }, [d.pedidos]);
  const ultimos = d.pedidos.slice(0, 5);
  return (
    <div className="space-y-5">
      <PageHeader titulo="Bom dia, Marcelo" sub={`${e.nome} · ${e.cidade} — a loja inteira numa tela só: vendas, estoque, envios e o Agente trabalhando. Dados reais do sistema, atualizados a cada abertura.`} cor="#22c55e" />
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3.5">
        <Kpi icon={<Trophy className="w-5 h-5" />} label="Itens no catálogo" value={fmt(d.catalogo.length)} hint={`${fmt(unidades)} unidades em estoque`} color="#eab308" color2="#ca8a04" />
        <Kpi icon={<ShoppingCart className="w-5 h-5" />} label="Pedidos hoje" value={hoje.length} hint={`${fmt(d.pedidos.length)} no total`} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Vendas de hoje" value={moeda(vendasDeHoje(d.pedidos))} color="#0ea5e9" color2="#0369a1" />
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Eventos do WhatsApp hoje" value={eventosDeHoje(d.eventos).length} hint="mensagens que chegaram na linha" color="#10b981" color2="#047857" />
        <Kpi icon={<Truck className="w-5 h-5" />} label="Envios em trânsito" value={enviosEmTransito(d.pedidos).length} color="#f97316" color2="#c2410c" />
        <Kpi icon={<Bell className="w-5 h-5" />} label="Avisos do Agente" value={pendentes.length} hint="aguardando você" color="#ef4444" color2="#b91c1c" />
      </div>
      <div className="grid lg:grid-cols-2 gap-3.5">
        <Card hover>
          <SectionTitle sub="Valor vendido por dia (R$), últimos 7 dias">Vendas da semana</SectionTitle>
          {d.pedidos.length ? (
            <ResponsiveContainer width="100%" height={215}>
              <BarChart data={semana} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
                <XAxis dataKey="dia" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
                <Bar dataKey="vendas" name="Vendas (R$)" fill="#22c55e" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">Nenhum pedido registrado ainda — as vendas aparecem aqui assim que o Agente fechar a primeira.</p>
          )}
        </Card>
        <Card hover>
          <SectionTitle sub="Os pedidos mais recentes da loja">Últimos pedidos</SectionTitle>
          {ultimos.length ? (
            <div className="space-y-3">
              {ultimos.map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center shrink-0"><ShoppingCart className="w-3.5 h-3.5" /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-slate-700 truncate">{p.item_descricao}</span>
                    <span className="block text-xs text-slate-400">{p.cliente_nome} · {dataFmt(p.created_at)}</span>
                  </span>
                  <span className="text-sm font-bold text-slate-700">{p.valor != null ? moeda(p.valor) : "—"}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">Nenhum pedido registrado ainda.</p>
          )}
        </Card>
      </div>
      <Card>
        <SectionTitle right={<Badge tone="red">{pendentes.length} pendentes</Badge>}>Avisos do Agente pra você</SectionTitle>
        {pendentes.length ? (
          <div className="space-y-2">
            {pendentes.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-start gap-3 text-sm rounded-2xl px-3.5 py-3 bg-sky-50/70 text-sky-900">
                <Info className="w-4.5 h-4.5 text-sky-500 mt-0.5 shrink-0" />
                <span className="leading-relaxed flex-1">{a.mensagem}</span>
                <span className="text-xs font-semibold text-slate-400 shrink-0">{dataFmt(a.created_at)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Nenhum aviso pendente — o Agente está com tudo em dia.</p>
        )}
      </Card>
    </div>
  );
}

/* ================= Catálogo ================= */
export function Catalogo({ d }: P) {
  const [busca, setBusca] = useState("");
  const itens = d.catalogo.filter((f) => {
    const q = busca.trim().toLowerCase();
    if (!q) return true;
    return f.nome.toLowerCase().includes(q) || String(f.ano ?? "").includes(q) || (f.localizacao ?? "").toLowerCase().includes(q);
  });
  return (
    <div className="space-y-4">
      <PageHeader titulo="Catálogo de Figurinhas" sub="Cada item com foto, valor e localização exata (lote e prateleira) — o Agente consulta este catálogo para responder e vender em todos os canais." cor="#eab308" />
      <div className="flex items-center gap-2 bg-white ring-1 ring-slate-200 rounded-2xl px-3.5 py-2.5 text-slate-400 text-sm max-w-md focus-within:ring-emerald-300">
        <Search className="w-4 h-4 shrink-0" />
        <input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar por jogador, álbum, ano…" className="flex-1 bg-transparent outline-none text-slate-700 placeholder:text-slate-400" />
      </div>
      {d.catalogo.length === 0 ? (
        <EmptyState texto="Nenhum item cadastrado no catálogo ainda. Quando o Agente catalogar o primeiro lote, os itens aparecem aqui." />
      ) : itens.length === 0 ? (
        <EmptyState texto={`Nenhum item encontrado para “${busca}”.`} />
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {itens.map((f) => (
            <Card key={f.id} hover className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-16 shrink-0">
                  {f.foto_url
                    ? <img src={f.foto_url} alt={f.nome} className="h-16 w-16 rounded-2xl object-cover" />
                    : <FotoSlot ok={false} label="Foto" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 leading-snug">{f.nome}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{tipoLabel[f.tipo] ?? f.tipo}{f.ano ? ` · ${f.ano}` : ""}</div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {f.raridade && <Badge tone={rarTone(f.raridade) as never}>{f.raridade}</Badge>}
                  <Badge tone={statusItemTone(f.status) as never}>{statusItemLabel[f.status] ?? f.status}</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold tracking-tight text-slate-800">{f.valor_referencia != null ? moeda(f.valor_referencia) : "Preço sob consulta"}</span>
                <span className={`text-xs font-semibold ${f.quantidade <= 3 ? "text-red-500" : "text-slate-500"}`}>{f.quantidade} em estoque</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <MapPin className="w-3.5 h-3.5" /> {f.localizacao ?? "Localização a definir"}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Vendas e Pedidos ================= */
export function Vendas({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Vendas e Pedidos" sub="Do primeiro contato à entrega: o Agente confirma o Pix, gera a etiqueta, posta e acompanha — você só acompanha por aqui." cor="#22c55e" />
      {d.pedidos.length === 0 ? (
        <EmptyState texto="Nenhum pedido registrado ainda. Quando o Agente fechar a primeira venda, ela aparece aqui com todas as etapas." />
      ) : (
        <div className="space-y-3">
          {d.pedidos.map((p) => {
            const etapa = etapaDe(p);
            return (
              <Card key={p.id} hover>
                <div className="flex flex-wrap items-start gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-800">{p.cliente_nome}</span>
                      <Badge tone={p.pix_status === "confirmado" ? "green" : "amber"}>{p.pix_status === "confirmado" ? "Pix confirmado" : "Pix aguardando"}</Badge>
                      <Badge tone={envioTone(p.envio_status) as never}>{envioLabel[p.envio_status] ?? p.envio_status}</Badge>
                    </div>
                    <div className="text-sm font-semibold text-slate-700 mt-1">{p.item_descricao}</div>
                    <div className="text-xs text-slate-500">{dataHoraFmt(p.created_at)}{p.cliente_whatsapp ? ` · ${p.cliente_whatsapp}` : ""}</div>
                  </div>
                  <div className="text-lg font-extrabold tracking-tight text-slate-800">{p.valor != null ? moeda(p.valor) : "—"}</div>
                </div>
                <div className="flex items-center gap-1 mt-4">
                  {ETAPAS_PEDIDO.map((et, i) => (
                    <div key={et} className="flex-1 flex flex-col items-center gap-1.5">
                      <div className={`w-full h-2 rounded-full ${i <= etapa ? "bg-gradient-to-r from-emerald-500 to-green-400" : "bg-slate-100"}`} />
                      <span className={`text-[10px] font-semibold text-center leading-tight ${i <= etapa ? "text-emerald-700" : "text-slate-400"}`}>
                        {i < etapa ? "✓ " : ""}{et}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ================= Atendimento (fila de eventos do WhatsApp) ================= */
export function Atendimento({ d }: P) {
  const eventos = [...d.eventos].reverse().slice(0, 60);
  const naoLidos = d.eventos.filter((ev) => !ev.lido).length;
  return (
    <div className="space-y-4">
      <PageHeader titulo="Atendimento — WhatsApp" sub="Tudo que chega na linha da loja cai nesta fila na hora, pelo webhook. O Agente Ranzinza lê, responde dentro das regras e registra no sistema — nada se perde." cor="#10b981" />
      <div className="grid grid-cols-3 gap-3.5">
        <Kpi icon={<MessageCircle className="w-5 h-5" />} label="Eventos hoje" value={eventosDeHoje(d.eventos).length} color="#10b981" color2="#047857" />
        <Kpi icon={<Clock className="w-5 h-5" />} label="Aguardando leitura" value={naoLidos} color="#f59e0b" color2="#d97706" />
        <Kpi icon={<CheckCircle2 className="w-5 h-5" />} label="Eventos na fila (total)" value={fmt(d.eventos.length)} color="#0ea5e9" color2="#0369a1" />
      </div>
      {eventos.length === 0 ? (
        <EmptyState texto="Nenhuma mensagem na fila ainda. Assim que alguém chamar na linha da loja, o evento aparece aqui." />
      ) : (
        <div className="space-y-3">
          {eventos.map((ev) => (
            <Card key={ev.id} hover className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-green-700 text-white flex items-center justify-center font-extrabold shrink-0">{(ev.remetente ?? "W").slice(0, 1)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-800">{ev.remetente ?? "Contato do WhatsApp"}</span>
                  <Badge tone={ev.lido ? "slate" : "amber"}>{ev.lido ? "Lido pelo Agente" : "Novo"}</Badge>
                </div>
                <p className="text-[13px] text-slate-600 leading-relaxed mt-1">{ev.texto ?? "(mensagem de mídia — o Agente baixa o arquivo pela linha para conferir)"}</p>
                {ev.chatid && <div className="text-[11px] font-semibold text-slate-400 mt-0.5">{ev.chatid}</div>}
              </div>
              <span className="text-xs font-semibold text-slate-400 shrink-0">{dataHoraFmt(ev.created_at)}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Logística e Envios ================= */
export function Logistica({ d }: P) {
  const envios = d.pedidos.filter((p) => p.envio_status !== "aguardando" || p.codigo_rastreio);
  return (
    <div className="space-y-4">
      <PageHeader titulo="Logística e Envios" sub="Etiqueta gerada na confirmação do Pix, postagem acompanhada e cliente avisado a cada etapa — inclusive quando ele pergunta “minha figurinha não chegou?”." cor="#f97316" />
      {envios.length === 0 ? (
        <EmptyState texto="Nenhum envio em andamento ainda. Quando um pedido tiver a etiqueta gerada, ele aparece aqui com o rastreio." />
      ) : (
        <>
          <div className="space-y-3">
            {envios.map((p) => (
              <Card key={p.id} hover className="flex flex-wrap items-center gap-3.5">
                <span className="w-12 h-12 rounded-2xl tile-icon bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shrink-0"><Truck className="w-6 h-6" /></span>
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-800">{p.cliente_nome}</span>
                    <Badge tone={envioTone(p.envio_status) as never}>{envioLabel[p.envio_status] ?? p.envio_status}</Badge>
                  </div>
                  <div className="text-[13px] text-slate-600 mt-0.5">{p.item_descricao} · {p.transportadora ?? "Transportadora a definir"}</div>
                  <div className="text-[11px] font-semibold text-slate-400 mt-0.5">Rastreio {p.codigo_rastreio ?? "pendente"}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold tracking-wide text-slate-400">PEDIDO EM</div>
                  <div className="text-sm font-bold text-slate-700">{dataFmt(p.created_at)}</div>
                </div>
              </Card>
            ))}
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> {enviosEmTransito(d.pedidos).length} envios em trânsito neste momento, acompanhados pelo Agente.</p>
        </>
      )}
    </div>
  );
}

/* ================= Clientes ================= */
export function Clientes({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Clientes" sub="Quem já comprou, quem está na rifa e quem conversa com a loja — a base que o Agente usa no pós-venda e no remarketing." cor="#0ea5e9" />
      <div className="grid grid-cols-2 gap-3.5 max-w-md">
        <Kpi icon={<Users className="w-5 h-5" />} label="Clientes cadastrados" value={fmt(d.clientes.length)} color="#0ea5e9" color2="#0369a1" />
      </div>
      {d.clientes.length === 0 ? (
        <EmptyState texto="Nenhum cliente cadastrado ainda. Os cadastros que o Agente fizer aparecem aqui." />
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {d.clientes.map((c) => (
            <Card key={c.id} hover className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center font-extrabold shrink-0">{c.nome.slice(0, 1)}</span>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-800 leading-snug">{c.nome}</div>
                <div className="text-xs text-slate-500">{c.whatsapp ?? "Sem WhatsApp cadastrado"} · cliente desde {dataFmt(c.created_at)}</div>
                {c.observacoes && <p className="text-[13px] text-slate-600 leading-relaxed mt-1.5">{c.observacoes}</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Rifas ================= */
export function Rifas({ d }: P) {
  const det = d.rifa;
  const porNumero = useMemo(() => {
    const m = new Map<number, RifaNumeroLinha>();
    det?.numeros.forEach((n) => m.set(n.numero, n));
    return m;
  }, [det]);
  const [selNum, setSelNum] = useState<number | null>(null);
  if (!det) {
    return (
      <div className="space-y-4">
        <PageHeader titulo="Rifas" sub="As rifas da loja, com a grade de números ligada ao banco de dados." cor="#f43f5e" />
        <EmptyState texto="Nenhuma rifa cadastrada ainda. Quando o Agente abrir a primeira, a grade aparece aqui." />
      </div>
    );
  }
  const r = det.rifa;
  const resumo = det.resumo;
  const sel = selNum != null ? porNumero.get(selNum) : undefined;
  const selStatus = !sel || sel.status === "cancelado" ? "livre" : sel.status;
  const premios = (r.descricao_premios ?? "").split("·").map((s) => s.trim()).filter(Boolean);
  const celula = (s: string, selecionado: boolean) =>
    s === "pago"
      ? `bg-gradient-to-br from-emerald-500 to-green-600 text-white ${selecionado ? "ring-2 ring-emerald-800 ring-offset-1" : ""}`
      : s === "reservado"
        ? `bg-amber-300 text-amber-900 ${selecionado ? "ring-2 ring-amber-600 ring-offset-1" : ""}`
        : `bg-slate-100 text-slate-400 hover:bg-slate-200 ${selecionado ? "ring-2 ring-slate-500 ring-offset-1" : ""}`;
  const statusDaCelula = (n: number) => {
    const l = porNumero.get(n);
    return !l || l.status === "cancelado" ? "livre" : l.status;
  };
  return (
    <div className="space-y-4">
      <PageHeader titulo="Rifas" sub={`${r.nome} · ${moeda(r.valor_numero)} por número${r.pix_chave ? ` · Pix ${r.pix_chave}` : ""} — o Agente cadastra o participante, reserva o número, confere o comprovante e marca o ✅. Grade real, direto do banco de dados.`} cor="#f43f5e" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<CheckCircle2 className="w-5 h-5" />} label="Números pagos" value={resumo.pagos} color="#22c55e" color2="#15803d" />
        <Kpi icon={<Clock className="w-5 h-5" />} label="Reservados" value={resumo.reservados} color="#f59e0b" color2="#d97706" />
        <Kpi icon={<Ticket className="w-5 h-5" />} label="Livres" value={resumo.livres} color="#64748b" color2="#334155" />
        <Kpi icon={<Sparkles className="w-5 h-5" />} label="Arrecadado" value={moeda(resumo.arrecadado)} color="#f43f5e" color2="#be123c" hint={`de ${moeda(r.total_numeros * r.valor_numero)} possíveis`} />
      </div>
      <div className="grid lg:grid-cols-3 gap-3.5 items-start">
        <Card className="lg:col-span-2">
          <SectionTitle sub="Toque num número pra ver o participante e o comprovante" right={<Badge tone="pink">{r.status === "ativa" ? "Ativa — vendendo" : r.status}</Badge>}>Grade de números — {r.total_numeros}</SectionTitle>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-3 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gradient-to-br from-emerald-500 to-green-600" /> Pago (✅)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-300" /> Reservado</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-200" /> Livre</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: r.total_numeros }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => setSelNum(n)} title={porNumero.get(n)?.participante_nome ?? "Livre"}
                className={`w-8 h-8 rounded-lg text-[11px] font-bold flex items-center justify-center transition ${celula(statusDaCelula(n), selNum === n)}`}>
                {n}
              </button>
            ))}
          </div>
          <div className="mt-3"><BarraProgresso pct={(resumo.ocupados / r.total_numeros) * 100} de="#f43f5e" para="#22c55e" /></div>
          <p className="text-xs text-slate-400 mt-2">{resumo.ocupados} de {r.total_numeros} números ocupados — o sorteio acontece assim que fechar todos.</p>
        </Card>
        <div className="space-y-3.5">
          <Card>
            <SectionTitle sub={selNum != null ? `Número ${selNum}` : "Toque num número da grade"}>Detalhe do número</SectionTitle>
            {selNum == null ? (
              <p className="text-sm text-slate-500">Escolha um número na grade pra ver quem reservou, se já pagou e o comprovante.</p>
            ) : selStatus !== "livre" && sel ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-800">{sel.participante_nome ?? "Participante"}</span>
                  <Badge tone={selStatus === "pago" ? "green" : "amber"}>{selStatus === "pago" ? "Pago ✅" : "Reservado"}</Badge>
                </div>
                <div className="text-xs text-slate-500">{sel.participante_whatsapp ? `WhatsApp ${sel.participante_whatsapp}` : "WhatsApp não informado"}</div>
                {sel.comprovante_url
                  ? <a href={sel.comprovante_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2 hover:bg-emerald-100 transition"><Paperclip className="w-3.5 h-3.5" /> Abrir o comprovante anexado <ExternalLink className="w-3 h-3" /></a>
                  : sel.comprovante
                    ? <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2"><Paperclip className="w-3.5 h-3.5" /> {sel.comprovante}</div>
                    : <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl px-3 py-2"><Clock className="w-3.5 h-3.5" /> Aguardando o comprovante do Pix</div>}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Número <strong className="text-slate-700">{selNum}</strong> livre — é só o participante chamar no grupo, pagar o Pix e o Agente marca aqui.</p>
            )}
          </Card>
          <Card>
            <SectionTitle sub="Quem mais comprou números nesta rifa">Maiores compradores</SectionTitle>
            {det.ranking.length ? (
              <div className="space-y-2.5">
                {det.ranking.slice(0, 8).map((p, i) => (
                  <div key={(p.participante_nome ?? "") + i} className="flex items-center gap-2.5">
                    <span className={`w-6 h-6 rounded-lg text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 ${i === 0 ? "bg-gradient-to-br from-amber-400 to-yellow-600" : "bg-slate-300"}`}>
                      {i === 0 ? <Crown className="w-3.5 h-3.5" /> : i + 1}
                    </span>
                    <span className="flex-1 text-sm font-medium text-slate-700 truncate">{p.participante_nome ?? "Participante"}</span>
                    <span className="text-xs font-bold text-slate-500">{p.numeros} números</span>
                    <Badge tone="green">{p.pagos} pagos</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Nenhum número vendido ainda.</p>
            )}
          </Card>
          {premios.length > 0 && (
            <Card>
              <SectionTitle>Prêmios</SectionTitle>
              <ul className="space-y-1.5">
                {premios.map((p) => (
                  <li key={p} className="text-[13px] text-slate-600 flex gap-2"><Trophy className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> {p}</li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-400 flex items-center gap-1.5"><Info className="w-3.5 h-3.5" /> Quem cadastra e atualiza é o Agente, direto no banco de dados — esta grade mostra o estado real da rifa.</p>
    </div>
  );
}
