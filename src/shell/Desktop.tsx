import { useEffect, useRef, useState } from "react";
import {
  Minus, Square, X, ChevronLeft, ChevronRight, LayoutGrid, Power, Lock, Building2, Search,
} from "lucide-react";
import {
  EMPRESAS, NAV_TREE, findNode, type Empresa, type NavNode, type ViewId,
} from "../lib/data";
import { useDadosOnline, pedidosDeHoje, avisosPendentes } from "../lib/api";
import { VIEWS } from "../apps/views";
import { tileBg, LogoPlaque, LOGO_PRINCIPAL } from "../lib/ui";

interface Win {
  uid: string;
  kind: "explorer" | "app";
  node: NavNode;          // pasta (explorer) ou item (app)
  folderId?: string;      // explorer: pasta atual
  history?: string[];     // explorer: pilha de navegação
  view?: ViewId;
  x: number; y: number; w: number; h: number; z: number;
  min: boolean; max: boolean;
}

let seq = 0;

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  return (
    <div className="text-right leading-tight text-white">
      <div className="text-xs font-medium">{now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</div>
      <div className="text-[11px] text-white/75">{now.toLocaleDateString("pt-BR")}</div>
    </div>
  );
}

function NodeTile({ node, onOpen, large }: { node: NavNode; onOpen: (n: NavNode) => void; large?: boolean }) {
  const Icon = node.icon;
  const isFolder = !!node.children;
  return (
    <button onClick={() => onOpen(node)} className="group flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-sky-100/80 transition text-center">
      <span className={`relative ${large ? "w-14 h-14" : "w-12 h-12"} rounded-2xl tile-icon flex items-center justify-center text-white`} style={{ background: tileBg(node.color, node.color2) }}>
        <Icon className={large ? "w-7 h-7" : "w-6 h-6"} />
        {isFolder && (
          <span className="absolute -bottom-1 -right-1 flex gap-0.5">
            {node.children!.slice(0, 3).map((c) => {
              const C = c.icon;
              return <span key={c.id} className="w-4 h-4 rounded-md shadow flex items-center justify-center text-white" style={{ background: tileBg(c.color, c.color2) }}><C className="w-3 h-3" /></span>;
            })}
          </span>
        )}
      </span>
      <span className="text-xs text-slate-700 font-medium leading-tight max-w-[92px]">{node.label}</span>
      {isFolder && <span className="text-[10px] text-slate-400 -mt-1">Pasta</span>}
    </button>
  );
}

export default function Desktop({ empresa, onEmpresa, onExit, onLock }: {
  empresa: Empresa; onEmpresa: (e: Empresa) => void; onExit: () => void; onLock: () => void;
}) {
  const { dados } = useDadosOnline();
  const [wins, setWins] = useState<Win[]>([]);
  const [zTop, setZTop] = useState(10);
  const [start, setStart] = useState(false);
  const [drag, setDrag] = useState<{ uid: string; dx: number; dy: number } | null>(null);
  const [rs, setRs] = useState<{ uid: string; sx: number; sy: number; w: number; h: number } | null>(null);
  const deskRef = useRef<HTMLDivElement>(null);

  const upd = (uid: string, p: Partial<Win>) => setWins((w) => w.map((x) => (x.uid === uid ? { ...x, ...p } : x)));
  const focus = (uid: string) => { const z = zTop + 1; setZTop(z); upd(uid, { z, min: false }); };
  const close = (uid: string) => setWins((w) => w.filter((x) => x.uid !== uid));
  const topUid = [...wins].filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]?.uid;

  const openNode = (node: NavNode) => {
    setStart(false);
    const z = zTop + 1; setZTop(z);
    const n = wins.length % 5;
    if (node.children) {
      const ex = wins.find((w) => w.kind === "explorer" && w.folderId === node.id);
      if (ex) return focus(ex.uid);
      setWins((w) => [...w, {
        uid: `w${++seq}`, kind: "explorer", node, folderId: node.id, history: [],
        x: 150 + n * 34, y: 56 + n * 28, w: 780, h: 520, z, min: false, max: false,
      }]);
    } else if (node.view) {
      const ex = wins.find((w) => w.kind === "app" && w.view === node.view);
      if (ex) return focus(ex.uid);
      setWins((w) => [...w, {
        uid: `w${++seq}`, kind: "app", node, view: node.view,
        x: 110 + n * 34, y: 36 + n * 28, w: 1080, h: 660, z, min: false, max: false,
      }]);
    }
  };

  const explorerGo = (win: Win, node: NavNode) => {
    if (node.children) {
      upd(win.uid, { folderId: node.id, history: [...(win.history || []), win.folderId!] });
    } else {
      openNode(node);
    }
  };
  const explorerBack = (win: Win) => {
    const h = [...(win.history || [])];
    const prev = h.pop();
    if (prev) upd(win.uid, { folderId: prev, history: h });
  };
  const crumbs = (win: Win): NavNode[] => {
    const trail: NavNode[] = [];
    let list = NAV_TREE;
    const path = [...(win.history || []), win.folderId!];
    for (const id of path) {
      const n = list.find((x) => x.id === id);
      if (!n) break;
      trail.push(n);
      list = n.children || [];
    }
    return trail;
  };

  return (
    <div ref={deskRef} className="fixed inset-0 wallpaper overflow-hidden select-none"
      onMouseMove={(e) => {
        if (rs) { upd(rs.uid, { w: Math.max(420, rs.w + e.clientX - rs.sx), h: Math.max(300, rs.h + e.clientY - rs.sy) }); return; }
        if (drag) upd(drag.uid, { x: e.clientX - drag.dx, y: Math.max(0, e.clientY - drag.dy) });
      }}
      onMouseUp={() => { setDrag(null); setRs(null); }}
      onMouseLeave={() => { setDrag(null); setRs(null); }}>

      {/* Ícones da área de trabalho */}
      <div className="absolute top-4 left-4 flex flex-col flex-wrap gap-1 max-h-[calc(100%-90px)]">
        {NAV_TREE.map((node) => {
          const Icon = node.icon;
          return (
            <button key={node.id} onClick={() => openNode(node)}
              className="w-[104px] p-2 rounded-2xl hover:bg-white/15 transition flex flex-col items-center gap-1.5 text-white">
              <span className="relative w-14 h-14 rounded-2xl tile-icon flex items-center justify-center group-hover:scale-105 transition-transform" style={{ background: tileBg(node.color, node.color2) }}>
                <Icon className="w-7 h-7" />
                {node.children && <span className="absolute -bottom-1 -right-1 bg-white text-slate-600 rounded-md px-1 text-[9px] font-bold shadow">pasta</span>}
              </span>
              <span className="text-xs text-center leading-tight font-medium [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">{node.label}</span>
            </button>
          );
        })}
      </div>

      {/* Logomarca real no canto */}
      <div className="absolute bottom-20 right-6 text-right pointer-events-none">
        <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-11" />
        <div className="text-[11px] font-semibold tracking-[0.22em] text-white/60 mt-2 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">FIGURINHAS COLECIONÁVEIS</div>
      </div>

      {/* Widget da área de trabalho */}
      <div className="absolute top-4 right-4 w-[268px] glass-dark ring-1 ring-white/20 rounded-3xl p-4 text-white shadow-2xl hidden md:block rise-in">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-[0.22em] text-white/60">EMPRESA ATUAL</span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-300"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" /> AGENTE ATIVO</span>
        </div>
        <div className="font-extrabold text-[15px] leading-snug mt-1.5">{empresa.nome}</div>
        <div className="text-[11px] text-white/60">{empresa.cidade} · {empresa.cnpj}</div>
        <div className="grid grid-cols-3 gap-2 mt-3.5 text-center">
          <div className="bg-white/10 rounded-2xl py-2"><div className="text-base font-extrabold leading-none">{dados ? dados.catalogo.length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">ITENS</div></div>
          <div className="bg-white/10 rounded-2xl py-2"><div className="text-base font-extrabold leading-none">{dados ? pedidosDeHoje(dados.pedidos).length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">PEDIDOS HOJE</div></div>
          <div className="bg-white/10 rounded-2xl py-2"><div className="text-base font-extrabold leading-none text-amber-300">{dados ? avisosPendentes(dados.avisos).length : "–"}</div><div className="text-[9px] font-bold text-white/60 mt-1">ALERTAS</div></div>
        </div>
        <div className="text-[11px] text-white/70 leading-relaxed mt-3 border-t border-white/10 pt-2.5">
          <strong className="text-white">Agente Ranzinza:</strong> {dados?.avisos[0]?.mensagem ?? "acompanhando a operação."}
        </div>
      </div>

      {/* Janelas */}
      {wins.map((win) => {
        const Icon = win.node.icon;
        const View = win.view ? VIEWS[win.view] : null;
        const folder = win.kind === "explorer" ? findNode(NAV_TREE, win.folderId!) : null;
        return (
          <div key={win.uid} onMouseDown={() => win.uid !== topUid && focus(win.uid)}
            className="absolute bg-slate-50 shadow-2xl ring-1 ring-black/25 overflow-hidden flex flex-col win-in"
            style={{
              display: win.min ? "none" : "flex", zIndex: win.z,
              ...(win.max
                ? { left: 0, top: 0, right: 0, bottom: 52, borderRadius: 0 }
                : { left: win.x, top: win.y, width: win.w, height: win.h, borderRadius: 14 }),
            }}>
            {/* Barra de título */}
            <div className={`flex items-center h-11 pl-3 shrink-0 ${win.uid === topUid ? "bg-[#052e16] text-white" : "bg-slate-300 text-slate-600"}`}
              onMouseDown={(e) => { if (!win.max) setDrag({ uid: win.uid, dx: e.clientX - win.x, dy: e.clientY - win.y }); }}
              onDoubleClick={() => upd(win.uid, { max: !win.max })}>
              <span className="w-6 h-6 rounded-lg flex items-center justify-center text-white mr-2" style={{ background: tileBg(win.node.color, win.node.color2) }}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-sm font-medium flex-1 truncate">
                {win.kind === "explorer" ? `Explorador — ${folder?.label ?? ""}` : win.node.label}
                <span className="opacity-60 font-normal"> · {empresa.curta}</span>
              </span>
              <button onClick={() => upd(win.uid, { min: true })} className="px-3.5 h-11 hover:bg-white/15 transition"><Minus className="w-4 h-4" /></button>
              <button onClick={() => upd(win.uid, { max: !win.max })} className="px-3.5 h-11 hover:bg-white/15 transition"><Square className="w-3.5 h-3.5" /></button>
              <button onClick={() => close(win.uid)} className="px-3.5 h-11 hover:bg-red-600 hover:text-white transition"><X className="w-4 h-4" /></button>
            </div>

            {win.kind === "explorer" && folder ? (
              <div className="flex-1 flex flex-col min-h-0 bg-white">
                {/* Barra do explorador */}
                <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50">
                  <button disabled={!(win.history || []).length} onClick={() => explorerBack(win)}
                    className="w-8 h-8 rounded-full hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center transition"><ChevronLeft className="w-4 h-4" /></button>
                  <button disabled className="w-8 h-8 rounded-full opacity-30 flex items-center justify-center"><ChevronRight className="w-4 h-4" /></button>
                  <div className="flex items-center gap-1 text-sm bg-white ring-1 ring-slate-200 rounded-lg px-2.5 py-1.5 flex-1 min-w-0 overflow-hidden">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    {crumbs(win).map((c, i, arr) => (
                      <span key={c.id} className="flex items-center gap-1 whitespace-nowrap">
                        {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-300" />}
                        <button className="hover:text-[#17507f] font-medium text-slate-600"
                          onClick={() => {
                            const h = (win.history || []).slice(0, i);
                            upd(win.uid, { folderId: c.id, history: h });
                          }}>{c.label}</button>
                        {i === arr.length - 1 && <span className="text-slate-300">›</span>}
                      </span>
                    ))}
                  </div>
                  <div className="hidden md:flex items-center gap-2 bg-white ring-1 ring-slate-200 rounded-lg px-2.5 py-1.5 text-slate-400 text-sm w-44">
                    <Search className="w-4 h-4" /> Pesquisar…
                  </div>
                </div>
                {/* Conteúdo da pasta */}
                <div className="flex-1 overflow-auto p-4">
                  {folder.id === "catalogo-pasta" && (
                    <div className="flex justify-center mb-4">
                      <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-24" suave />
                    </div>
                  )}
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-1 content-start">
                    {(folder.children || []).map((child) => (
                      <NodeTile key={child.id} node={child} large onOpen={(n) => explorerGo(win, n)} />
                    ))}
                  </div>
                  {!!(folder.children || []).length && (folder.children || []).every((c) => !c.children) && (
                    <p className="text-xs text-slate-400 mt-4 px-1">Clique num item para abrir a tela.</p>
                  )}
                </div>
                <div className="px-3 py-1.5 border-t border-slate-200 text-[11px] text-slate-400 bg-slate-50">
                  {(folder.children || []).length} item(ns) · {empresa.nome} · {empresa.cnpj}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-auto p-4 md:p-5 bg-slate-100/60" style={{ pointerEvents: drag || rs ? "none" : "auto" }}>
                {View && (dados
                  ? <div key={win.view + empresa.id} className="view-in"><View d={dados} e={empresa} /></div>
                  : <div className="h-full flex items-center justify-center text-sm font-medium text-slate-400 py-16">Carregando os dados do sistema…</div>)}
              </div>
            )}

            {!win.max && (
              <div className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize z-10"
                onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); focus(win.uid); setRs({ uid: win.uid, sx: e.clientX, sy: e.clientY, w: win.w, h: win.h }); }} />
            )}
          </div>
        );
      })}

      {/* Menu Iniciar */}
      {start && <div className="absolute inset-0 z-[90]" onMouseDown={() => setStart(false)} />}
      {start && (
        <div className="absolute bottom-[60px] left-3 w-[560px] max-w-[94vw] max-h-[72vh] overflow-auto bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl ring-1 ring-black/10 p-5 z-[95] fade-in">
          <div className="flex items-center gap-3 mb-3">
            <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-8" suave />
            <div className="text-sm font-semibold text-slate-700">Todas as pastas e telas</div>
          </div>
          {NAV_TREE.map((g) => (
            <div key={g.id} className="mb-4">
              <button onClick={() => openNode(g)} className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wide hover:text-[#17507f] mb-1.5">
                <span className="w-5 h-5 rounded-md flex items-center justify-center text-white" style={{ background: tileBg(g.color, g.color2) }}><g.icon className="w-3.5 h-3.5" /></span>
                {g.label}{g.children ? " — abrir pasta" : ""}
              </button>
              {g.children && (
                <div className="grid grid-cols-3 gap-1">
                  {g.children.flatMap((c) => c.children ? c.children.map((cc) => ({ n: cc, via: c })) : [{ n: c, via: null as NavNode | null }]).map(({ n, via }) => {
                    const I = n.icon;
                    return (
                      <button key={n.id} onClick={() => openNode(n)} className="flex items-center gap-2 p-2 rounded-xl hover:bg-sky-100/80 transition text-left">
                        <span className="w-8 h-8 rounded-lg tile-icon flex items-center justify-center text-white shrink-0" style={{ background: tileBg(n.color, n.color2) }}><I className="w-4.5 h-4.5" /></span>
                        <span className="text-xs font-medium text-slate-700 leading-tight">{n.label}{via && <span className="block text-[10px] text-slate-400">{via.label}</span>}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-slate-200 pt-3 mt-1">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <span className="w-8 h-8 rounded-full bg-[#052e16] text-white flex items-center justify-center font-bold text-xs">M</span>
              Marcelo · Administrador
            </div>
            <div className="flex items-center gap-1">
              <button onClick={onLock} title="Bloquear" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition">
                <Lock className="w-4 h-4" /> Bloquear
              </button>
              <button onClick={onExit} className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
                <Power className="w-4 h-4" /> Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de tarefas */}
      <div className="absolute bottom-0 inset-x-0 h-[52px] bg-[#07182b]/85 backdrop-blur-xl flex items-center px-3 gap-2 z-[80] ring-1 ring-white/10">
        <button onClick={() => setStart((s) => !s)} title="Iniciar"
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white transition ${start ? "bg-white/25" : "hover:bg-white/15"}`}>
          <LayoutGrid className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
          {wins.map((w) => {
            const I = w.node.icon;
            return (
              <button key={w.uid} onClick={() => (w.min || w.uid !== topUid ? focus(w.uid) : upd(w.uid, { min: true }))}
                className={`flex items-center gap-2 px-3 h-10 rounded-xl text-white text-xs font-medium transition max-w-[190px] ${w.uid === topUid && !w.min ? "bg-white/25" : "bg-white/10 hover:bg-white/20"}`}>
                <span className="w-5 h-5 rounded-md flex items-center justify-center shrink-0" style={{ background: tileBg(w.node.color, w.node.color2) }}><I className="w-3.5 h-3.5" /></span>
                <span className="truncate">{w.kind === "explorer" ? findNode(NAV_TREE, w.folderId!)?.label : w.node.label}</span>
              </button>
            );
          })}
        </div>
        <label className="hidden sm:flex items-center gap-2 bg-white/10 hover:bg-white/15 transition rounded-xl px-2.5 h-10 cursor-pointer">
          <Building2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <select value={empresa.id} onChange={(e) => { const emp = EMPRESAS.find((x) => x.id === e.target.value); if (emp) onEmpresa(emp); }}
            className="bg-transparent text-white text-xs font-medium outline-none cursor-pointer max-w-[190px] [&>option]:text-slate-800">
            {EMPRESAS.map((e) => <option key={e.id} value={e.id}>{e.curta} — {e.nome}</option>)}
          </select>
        </label>
        <div className="pl-2 border-l border-white/15"><Clock /></div>
      </div>
    </div>
  );
}
