import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { useState } from "react";
import {
  PackageSearch, Truck, Megaphone, FileBarChart, Settings, Pin, User, BellRing, CheckCircle2,
  KeyRound, RotateCcw,
} from "lucide-react";
import type { Empresa, EmpresaData } from "../lib/data";
import { senhaVigente, temSenhaOverride, definirSenhaOverride, limparSenhaOverride } from "../lib/auth";
import { Card, SectionTitle, PageHeader, Kpi, Badge, BarraProgresso, fmt, moeda, tooltipStyle } from "../lib/ui";

type P = { d: EmpresaData; e: Empresa };

const etapaTone = (s: string) => s === "Conferido e catalogado" ? "green" : s === "Chegou" ? "cyan" : s === "Em trânsito" ? "blue" : "amber";
const campTone = (s: string) => s === "No ar" ? "green" : s === "Programada" ? "blue" : "amber";
const postTone = (s: string) => s === "Publicado" ? "green" : s === "Agendado" ? "blue" : "violet";

export function Fornecedores({ d }: P) {
  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <PageHeader titulo="Fornecedores e Lotes" sub="Cada lote comprado é rastreado etapa por etapa. Quando ele chega na sua cidade, o Agente avisa — e a campanha de lançamento entra no ar." cor="#a855f7" />
        <div className="grid md:grid-cols-2 gap-3.5">
          {d.fornecedores.map((f) => (
            <Card key={f.nome} hover className="flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <span className="w-12 h-12 rounded-2xl tile-icon bg-gradient-to-br from-purple-500 to-violet-700 text-white flex items-center justify-center shrink-0"><PackageSearch className="w-6 h-6" /></span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 leading-snug">{f.nome}</div>
                  <div className="text-xs text-slate-500">{f.cidade} · {f.lotes} lotes comprados</div>
                </div>
              </div>
              <div className="text-[13px] text-slate-600 bg-slate-50 rounded-xl px-3 py-2">{f.especialidade}</div>
              <div className="text-xs font-semibold text-slate-500">Último lote: <span className="text-slate-700">{f.ultimoLote}</span></div>
            </Card>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <SectionTitle sub="Compras a caminho e recém-chegadas">Lotes em acompanhamento</SectionTitle>
        {d.lotes.map((l) => (
          <Card key={l.codigo} hover>
            <div className="flex flex-wrap items-start gap-3">
              <span className="w-11 h-11 rounded-2xl tile-icon bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shrink-0"><Truck className="w-5 h-5" /></span>
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-800">{l.codigo}</span>
                  <Badge tone={etapaTone(l.etapa) as never}>{l.etapa}</Badge>
                  {l.alertaCidade && <Badge tone="violet"><BellRing className="w-3 h-3" /> Alerta em {l.alertaCidade}</Badge>}
                </div>
                <div className="text-sm font-semibold text-slate-700 mt-1">{l.descricao}</div>
                <div className="text-xs text-slate-500">{l.fornecedor} · rastreio {l.rastreio} · {l.previsao}</div>
              </div>
              <div className="text-lg font-extrabold tracking-tight text-slate-800">{moeda(l.valor)}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Campanhas({ d }: P) {
  return (
    <div className="space-y-5">
      <PageHeader titulo="Campanhas e Mídias Sociais" sub="O Agente cria o conteúdo, posta no Facebook, Instagram, TikTok e no status do WhatsApp, roda as campanhas patrocinadas e cuida do Google Meu Negócio — lote que chega vira propaganda sozinho." cor="#ec4899" />
      <div className="space-y-3">
        <SectionTitle sub="Facebook, Instagram, TikTok, Google e WhatsApp">Campanhas patrocinadas</SectionTitle>
        {d.campanhas.map((c) => (
          <Card key={c.nome} hover className="flex flex-wrap items-center gap-3.5">
            <span className="w-12 h-12 rounded-2xl tile-icon bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center shrink-0"><Megaphone className="w-6 h-6" /></span>
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-800">{c.nome}</span>
                <Badge tone="slate">{c.canal}</Badge>
                <Badge tone={campTone(c.status) as never}>{c.status}</Badge>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Alcance {fmt(c.alcance)} · {c.conversas} conversas iniciadas · {c.vendas} vendas</div>
            </div>
            <div className="w-36 hidden md:block">
              <BarraProgresso pct={Math.min(100, c.conversas / 2)} de="#ec4899" para="#8b5cf6" />
              <div className="text-[10px] font-semibold text-slate-400 mt-1 text-right">conversas geradas</div>
            </div>
          </Card>
        ))}
      </div>
      <div className="space-y-3">
        <SectionTitle sub="Criados e publicados pelo Agente Ranzinza">Posts e conteúdo</SectionTitle>
        {d.posts.map((p) => (
          <Card key={p.texto} hover className="flex items-start gap-3.5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="pink">{p.rede}</Badge>
                <Badge tone={postTone(p.status) as never}>{p.status}</Badge>
                <span className="text-xs font-semibold text-slate-400">{p.quando}</span>
              </div>
              <p className="text-[13px] text-slate-600 leading-relaxed mt-1.5">{p.texto}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] font-bold tracking-wide text-slate-400">ALCANCE</div>
              <div className="text-xs font-bold text-slate-700">{p.engajamento}</div>
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5" /></span>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Google Meu Negócio:</strong> perfil da loja atualizado pelo Agente com fotos dos itens novos, horários e respostas às avaliações — quem busca "figurinhas" na região encontra o Véio Ranzinza primeiro.
          </p>
        </div>
      </Card>
    </div>
  );
}

export function Relatorios({ d }: P) {
  const lucro = d.dre.receita - d.dre.linhas.reduce((a, l) => a + l.valor, 0);
  return (
    <div className="space-y-5">
      <PageHeader titulo="Relatórios" sub="O relatório de fim de dia chega pronto: vendas, envios, conversas e o que o Agente fez — sem você montar nada na mão." cor="#3b82f6" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Receita do mês" value={moeda(d.dre.receita)} color="#22c55e" color2="#15803d" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Resultado do mês" value={moeda(lucro)} color="#6366f1" color2="#4338ca" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Pedidos hoje" value={d.kpis.pedidosHoje} color="#0ea5e9" color2="#0369a1" />
        <Kpi icon={<FileBarChart className="w-5 h-5" />} label="Itens no catálogo" value={fmt(d.kpis.itensCatalogo)} color="#eab308" color2="#ca8a04" />
      </div>
      <Card hover>
        <SectionTitle sub="Entradas dos últimos meses (R$)">Evolução da loja</SectionTitle>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={d.fluxoMeses} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8eef4" />
            <XAxis dataKey="mes" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip {...tooltipStyle} />
            <Bar dataKey="entradas" name="Entradas" fill="#3b82f6" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <SectionTitle>Relatório de fim de dia — hoje</SectionTitle>
        <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
          <p>🏆 <strong className="text-slate-800">{d.kpis.pedidosHoje} pedidos</strong> e <strong className="text-slate-800">{moeda(d.kpis.vendasHoje)}</strong> em vendas hoje.</p>
          <p>💬 <strong className="text-slate-800">{d.kpis.mensagensHoje} mensagens</strong> respondidas pelo Agente em WhatsApp, Instagram, Facebook e TikTok.</p>
          <p>🚚 <strong className="text-slate-800">{d.agente.numeros.etiquetas} etiquetas</strong> geradas e {d.kpis.enviosTransito} envios em trânsito acompanhados.</p>
          <p>📣 <strong className="text-slate-800">{d.agente.numeros.posts} posts</strong> publicados e campanhas rodando em todas as redes.</p>
        </div>
      </Card>
      <Card>
        <SectionTitle>Avisos da loja</SectionTitle>
        <div className="space-y-3">
          {d.avisosMural.map((a) => (
            <div key={a.titulo} className="flex items-start gap-3">
              {a.fixado ? <Pin className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" /> : <FileBarChart className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />}
              <div>
                <div className="text-sm font-bold text-slate-800">{a.titulo}</div>
                <p className="text-[13px] text-slate-600 leading-relaxed">{a.texto}</p>
                <div className="text-[11px] text-slate-400 mt-0.5">{a.autor} · {a.data}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100";

/** Troca da senha de acesso da tela de bloqueio — vale só neste aparelho. */
function SegurancaSenha() {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [comOverride, setComOverride] = useState(() => temSenhaOverride());
  const [atualRestauro, setAtualRestauro] = useState("");
  const [erroRestauro, setErroRestauro] = useState("");
  const [okRestauro, setOkRestauro] = useState(false);

  function trocar(e: React.FormEvent) {
    e.preventDefault();
    setOk(false);
    if (atual !== senhaVigente()) { setErro("Senha atual incorreta."); return; }
    if (nova.length < 6) { setErro("A nova senha precisa de pelo menos 6 caracteres."); return; }
    if (nova !== confirma) { setErro("A confirmação não bate com a nova senha."); return; }
    definirSenhaOverride(nova);
    setComOverride(true);
    setAtual(""); setNova(""); setConfirma("");
    setErro("");
    setOk(true);
  }

  function restaurar(e: React.FormEvent) {
    e.preventDefault();
    setOkRestauro(false);
    if (atualRestauro !== senhaVigente()) { setErroRestauro("Senha incorreta: confira a senha vigente."); return; }
    limparSenhaOverride();
    setComOverride(false);
    setAtualRestauro("");
    setErroRestauro("");
    setOkRestauro(true);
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
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Senha trocada com sucesso — já vale neste aparelho no próximo bloqueio.
          </p>
        )}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#052e16] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-125 active:scale-[0.98]">
          <KeyRound className="w-4 h-4" /> Trocar senha
        </button>
      </form>

      <p className="mt-4 text-xs leading-relaxed text-slate-400 max-w-md">
        A troca vale neste aparelho/navegador. Nos outros aparelhos, continua a senha padrão até a fase do login no servidor.
      </p>

      <div className="mt-5 border-t border-slate-100 pt-4 max-w-md">
        <div className="text-[13px] font-bold text-slate-700 mb-1">Restaurar senha padrão</div>
        {comOverride ? (
          <form onSubmit={restaurar} className="space-y-3">
            <p className="text-xs text-slate-500 leading-relaxed">Este aparelho está com uma senha própria. Para voltar à senha padrão, confirme a senha vigente:</p>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5" htmlFor="senha-restauro">Senha vigente</label>
              <input id="senha-restauro" type="password" value={atualRestauro} onChange={(e) => { setAtualRestauro(e.target.value); setErroRestauro(""); setOkRestauro(false); }} className={inputCls} autoComplete="current-password" />
            </div>
            {erroRestauro && <p className="text-[13px] font-semibold text-red-600">{erroRestauro}</p>}
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-200 active:scale-[0.98]">
              <RotateCcw className="w-4 h-4" /> Restaurar senha padrão
            </button>
          </form>
        ) : (
          <p className="text-xs text-slate-500 leading-relaxed">Este aparelho já usa a senha padrão do sistema.</p>
        )}
        {okRestauro && (
          <p className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Senha padrão restaurada neste aparelho.
          </p>
        )}
      </div>
    </Card>
  );
}

export function Config({ d }: P) {
  return (
    <div className="space-y-4">
      <PageHeader titulo="Configurações" sub="Quem acessa o quê — e o Agente Ranzinza como membro da equipe, com as automações ligadas." cor="#64748b" />
      <div className="space-y-3">
        {d.usuarios.map((u) => (
          <Card key={u.nome} hover className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-white flex items-center justify-center shrink-0"><User className="w-5 h-5" /></span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800">{u.nome}</div>
              <div className="text-xs text-slate-500">{u.cargo} · acesso {u.acesso}</div>
            </div>
            <Badge tone={u.status === "Ativo" ? "green" : "amber"}>{u.status}</Badge>
          </Card>
        ))}
      </div>
      <Card>
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"><Settings className="w-5 h-5" /></span>
          <p className="text-sm text-slate-600 leading-relaxed">
            Automações ativas: atendimento em todos os canais, confirmação de Pix, emissão de nota e etiqueta, rastreio de envios e de lotes, pós-venda, remarketing, posts e campanhas. Demonstração — nenhum dado real é processado.
          </p>
        </div>
      </Card>
      <SegurancaSenha />
    </div>
  );
}
