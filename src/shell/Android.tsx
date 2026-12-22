import { useEffect, useState } from "react";
import {
  ArrowLeft, Circle, Square, Signal, Wifi, BatteryFull, X, Building2, Power, Lock,
} from "lucide-react";
import {
  EMPRESAS, NAV_TREE, type Empresa, type NavNode, type ViewId,
} from "../lib/data";
import { useDadosOnline, pedidosDeHoje, avisosPendentes, enviosEmTransito } from "../lib/api";
import { VIEWS } from "../apps/views";
import { tileBg, LogoPlaque, LOGO_PRINCIPAL } from "../lib/ui";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  return now;
}

function AppIcon({ node, onOpen }: { node: NavNode; onOpen: (n: NavNode) => void }) {
  const Icon = node.icon;
  const isFolder = !!node.children;
  return (
    <button onClick={() => onOpen(node)} className="flex flex-col items-center gap-1 active:scale-95 transition">
      {isFolder ? (
        <span className="w-14 h-14 rounded-[18px] bg-white/25 backdrop-blur-md ring-1 ring-white/40 p-1.5 grid grid-cols-2 gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_22px_rgba(2,12,24,0.35)]">
          {node.children!.slice(0, 4).map((c) => {
            const C = c.icon;
            return <span key={c.id} className="rounded-[7px] flex items-center justify-center text-white" style={{ background: tileBg(c.color, c.color2) }}><C className="w-3.5 h-3.5" /></span>;
          })}
        </span>
      ) : (
        <span className="w-14 h-14 rounded-[18px] tile-icon flex items-center justify-center text-white" style={{ background: tileBg(node.color, node.color2) }}>
          <Icon className="w-7 h-7" />
        </span>
      )}
      <span className="text-[11px] text-center leading-tight text-white font-medium drop-shadow-md max-w-[76px]">{node.label}</span>
    </button>
  );
}

export default function Android({ empresa, onEmpresa, onExit, onLock }: {
  empresa: Empresa; onEmpresa: (e: Empresa) => void; onExit: () => void; onLock: () => void;
}) {
  const now = useClock();
  const { dados } = useDadosOnline();
  const [folderStack, setFolderStack] = useState<NavNode[]>([]);
  const [app, setApp] = useState<NavNode | null>(null);
  const [opened, setOpened] = useState<NavNode[]>([]);
  const [recents, setRecents] = useState(false);

  const folder = folderStack[folderStack.length - 1] || null;

  const openNode = (node: NavNode) => {
    if (node.children) { setFolderStack((s) => [...s, node]); return; }
    setFolderStack([]);
    setApp(node);
    setOpened((o) => [node, ...o.filter((x) => x.view !== node.view)]);
  };
  const goHome = () => { setApp(null); setFolderStack([]); setRecents(false); };
  const goBack = () => {
    if (recents) return setRecents(false);
    if (folderStack.length) return setFolderStack((s) => s.slice(0, -1));
    if (app) return setApp(null);
  };
  const closeApp = (view: ViewId) => {
    setOpened((o) => o.filter((x) => x.view !== view));
    if (app?.view === view) setApp(null);
  };

  const View = app?.view ? VIEWS[app.view] : null;
  const AppIconC = app?.icon;

  return (
    <div className="fixed inset-0 wallpaper-android text-white flex flex-col select-none overflow-hidden">
      {/* Barra de status */}
      <div className="h-7 px-4 flex items-center justify-between text-xs bg-black/25 backdrop-blur-sm shrink-0 z-30">
        <span className="font-semibold">{now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
        <span className="flex items-center gap-1.5"><Signal className="w-3.5 h-3.5" /><Wifi className="w-3.5 h-3.5" /><BatteryFull className="w-4 h-4" /></span>
      </div>

      <div className="flex-1 relative min-h-0">
        {/* Apps abertos (ficam montados, só o ativo aparece) */}
        {opened.map((o) => {
          const V = o.view ? VIEWS[o.view] : null;
          const ativo = app?.view === o.view && !recents;
          return V ? (
            <div key={o.view} className={`absolute inset-0 bg-slate-100 flex-col ${ativo ? "flex app-in" : "hidden"}`}>
              <div className="bg-[#052e16] text-white flex items-center gap-2 px-3 h-14 shrink-0 shadow">
                <button onClick={() => setApp(null)} className="p-1.5 -ml-1 rounded-full hover:bg-white/15"><ArrowLeft className="w-5 h-5" /></button>
                {(() => { const I = o.icon; return <span className="w-8 h-8 rounded-lg tile-icon flex items-center justify-center" style={{ background: tileBg(o.color, o.color2) }}><I className="w-4.5 h-4.5" /></span>; })()}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{o.label}</div>
                  <div className="text-[11px] text-white/65 truncate">{empresa.nome}</div>
                </div>
                {o.view === "catalogo" && (
                  <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-8" suave className="shrink-0" />
                )}
              </div>
              <div className="flex-1 overflow-auto p-3.5">{dados
                ? <div key={String(o.view) + empresa.id} className="view-in"><V d={dados} e={empresa} /></div>
                : <div className="h-full flex items-center justify-center text-sm font-medium text-slate-400 py-16">Carregando os dados do sistema…</div>}</div>
            </div>
          ) : null;
        })}

        {/* Tela inicial */}
        {!app && !recents && (
          <div className="absolute inset-0 overflow-auto">
            <div className="text-center mt-7 mb-2">
              <button onClick={goHome} className="block mx-auto active:scale-95 transition">
                <span className="block text-6xl font-extralight drop-shadow-lg">{now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="block text-sm text-white/85 capitalize mt-1">{now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</span>
              </button>
              <div className="flex justify-center mt-3.5">
                <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-12" />
              </div>
              <div className="text-xs text-white/60 mt-2.5">Ribeirão Preto/SP</div>
            </div>

            {/* Widget da empresa */}
            <div className="px-4 mt-5">
              <div className="glass-dark ring-1 ring-white/25 rounded-[26px] p-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-white/60">VÉIO RANZINZA · HOJE</span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-300"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" /> AGENTE ATIVO</span>
                </div>
                <div className="flex gap-2 mt-3 text-center">
                  <div className="flex-1 bg-white/10 rounded-2xl py-2.5"><div className="text-lg font-extrabold leading-none">{dados ? dados.catalogo.length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">ITENS</div></div>
                  <div className="flex-1 bg-white/10 rounded-2xl py-2.5"><div className="text-lg font-extrabold leading-none">{dados ? pedidosDeHoje(dados.pedidos).length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">PEDIDOS</div></div>
                  <div className="flex-1 bg-white/10 rounded-2xl py-2.5"><div className="text-lg font-extrabold leading-none">{dados ? enviosEmTransito(dados.pedidos).length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">ENVIOS</div></div>
                  <div className="flex-1 bg-white/10 rounded-2xl py-2.5"><div className="text-lg font-extrabold leading-none text-amber-300">{dados ? avisosPendentes(dados.avisos).length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">ALERTAS</div></div>
                </div>
                <div className="text-[11px] text-white/75 leading-relaxed mt-3 border-t border-white/10 pt-2.5">
                  <strong className="text-white">Agente Ranzinza:</strong> {dados?.avisos[0]?.mensagem ?? "acompanhando a operação."}
                </div>
              </div>
            </div>

            {/* Seletor de empresa */}
            <div className="px-4 mt-4">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/70 uppercase tracking-wide mb-1.5"><Building2 className="w-3.5 h-3.5" /> Empresa</div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {EMPRESAS.map((e) => (
                  <button key={e.id} onClick={() => onEmpresa(e)}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition ${e.id === empresa.id ? "bg-white text-[#052e16]" : "bg-white/15 text-white ring-1 ring-white/25"}`}>
                    {e.curta}{e.status === "implantacao" ? " · jan/27" : ""}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade de pastas e apps */}
            <div className="grid grid-cols-4 gap-y-5 gap-x-2 px-4 mt-6 content-start">
              {NAV_TREE.map((node) => <AppIcon key={node.id} node={node} onOpen={openNode} />)}
              <button onClick={onLock} className="flex flex-col items-center gap-1 active:scale-95 transition">
                <span className="w-14 h-14 rounded-[18px] bg-slate-600/85 flex items-center justify-center text-white shadow-lg"><Lock className="w-7 h-7" /></span>
                <span className="text-[11px] text-white font-medium drop-shadow-md">Bloquear</span>
              </button>
              <button onClick={onExit} className="flex flex-col items-center gap-1 active:scale-95 transition">
                <span className="w-14 h-14 rounded-[18px] bg-red-500/85 flex items-center justify-center text-white shadow-lg"><Power className="w-7 h-7" /></span>
                <span className="text-[11px] text-white font-medium drop-shadow-md">Sair</span>
              </button>
            </div>
            <p className="text-center text-[11px] text-white/50 mt-8 px-8">Toque numa pasta para ver as telas dentro dela.</p>
          </div>
        )}

        {/* Recentes */}
        {recents && (
          <div className="absolute inset-0 bg-black/55 backdrop-blur-md overflow-x-auto flex items-center gap-4 px-[14vw] z-20" onClick={() => setRecents(false)}>
            {opened.length === 0
              ? <div className="w-full text-center text-sm text-white/80">Nenhum app aberto</div>
              : opened.map((o) => {
                const I = o.icon;
                return (
                  <div key={o.view} className="shrink-0 w-[68vw] max-w-[280px]" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 mb-2 text-sm text-white">
                      <span className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: tileBg(o.color, o.color2) }}><I className="w-4 h-4" /></span>
                      <span className="flex-1 truncate">{o.label}</span>
                      <button onClick={() => closeApp(o.view!)} aria-label="Fechar"><X className="w-4 h-4" /></button>
                    </div>
                    <button onClick={() => { setApp(o); setRecents(false); }} className="w-full h-[46vh] rounded-3xl bg-white shadow-2xl flex flex-col items-center justify-center gap-3 active:scale-[0.97] transition">
                      <span className="w-16 h-16 rounded-[20px] tile-icon flex items-center justify-center text-white" style={{ background: tileBg(o.color, o.color2) }}><I className="w-8 h-8" /></span>
                      <span className="text-sm text-slate-700 font-medium">{o.label}</span>
                      <span className="text-[11px] text-slate-400">{empresa.curta}</span>
                    </button>
                  </div>
                );
              })}
          </div>
        )}

        {/* Pasta aberta (folha inferior estilo Android) */}
        {folder && !app && (
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] z-10 flex items-end sm:items-center justify-center p-4" onClick={() => setFolderStack([])}>
            <div className="bg-white text-slate-800 rounded-[28px] p-5 w-full max-w-sm shadow-2xl sheet-in" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2 mb-1">
                {folderStack.length > 1 && (
                  <button onClick={() => setFolderStack((s) => s.slice(0, -1))} className="p-1 rounded-full hover:bg-slate-100"><ArrowLeft className="w-5 h-5" /></button>
                )}
                <div className="flex-1 text-center font-bold">{folderStack.map((f) => f.label).join(" › ")}</div>
                <button onClick={() => setFolderStack([])} className="p-1 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              {folder.id === "catalogo-pasta" && (
                <div className="flex justify-center mt-2 mb-1">
                  <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-[74px]" suave />
                </div>
              )}
              <div className="grid grid-cols-3 gap-y-4 gap-x-2 mt-3">
                {(folder.children || []).map((child) => {
                  const C = child.icon;
                  const isFolder = !!child.children;
                  return (
                    <button key={child.id} onClick={() => openNode(child)} className="flex flex-col items-center gap-1 active:scale-95 transition">
                      {isFolder ? (
                        <span className="w-13 h-13 p-1 grid grid-cols-2 gap-0.5 rounded-[16px] bg-slate-200/80" style={{ width: 52, height: 52 }}>
                          {child.children!.slice(0, 4).map((c) => {
                            const CC = c.icon;
                            return <span key={c.id} className="rounded-[6px] flex items-center justify-center text-white" style={{ background: tileBg(c.color, c.color2) }}><CC className="w-3 h-3" /></span>;
                          })}
                        </span>
                      ) : (
                        <span className="rounded-[16px] tile-icon flex items-center justify-center text-white" style={{ background: tileBg(child.color, child.color2), width: 52, height: 52 }}><C className="w-6 h-6" /></span>
                      )}
                      <span className="text-[11px] text-center leading-tight font-medium max-w-[84px]">{child.label}</span>
                      {isFolder && <span className="text-[9px] text-slate-400 -mt-0.5">pasta</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Barra de navegação do Android */}
      <div className="h-12 bg-black/85 flex items-center justify-around shrink-0 z-30">
        <button onClick={goBack} aria-label="Voltar" className="p-2.5 active:scale-90 transition"><ArrowLeft className="w-5 h-5" /></button>
        <button onClick={goHome} aria-label="Tela inicial" className="p-2.5 active:scale-90 transition"><Circle className="w-5 h-5" /></button>
        <button onClick={() => setRecents((r) => !r)} aria-label="Apps recentes" className="p-2.5 active:scale-90 transition"><Square className="w-[18px] h-[18px]" /></button>
      </div>
    </div>
  );
}
