import { ReactNode } from "react";
import { Camera, Check, TrendingUp, TrendingDown } from "lucide-react";

/** Fundo em gradiente vibrante de um tile de ícone (estilo Agenda 1000). */
export const tileBg = (color: string, color2?: string) =>
  `linear-gradient(135deg, ${color} 0%, ${color2 || color} 100%)`;

/** Logomarca do Véio Ranzinza: a foto de perfil do Marcelo. */
export const LOGO_PRINCIPAL = `${import.meta.env.BASE_URL}logo-veio.jpg`;

/**
 * Placa branca arredondada para exibir a logomarca real sem o "retângulo
 * branco chapado": respiro interno, sombra suave e anel discreto.
 */
export function LogoPlaque({ src, alt, imgClass = "h-10", suave = false, className = "" }: {
  src: string; alt: string; imgClass?: string; suave?: boolean; className?: string;
}) {
  return (
    <span className={`inline-flex items-center justify-center bg-white px-3 py-2 ${suave ? "rounded-xl shadow-md ring-1 ring-black/10" : "rounded-2xl shadow-[0_12px_32px_rgba(2,12,24,0.38)] ring-1 ring-black/5"} ${className}`}>
      <img src={src} alt={alt} draggable={false} className={`${imgClass} w-auto max-w-none object-contain`} />
    </span>
  );
}

export function Card({ children, className = "", hover = false }: { children: ReactNode; className?: string; hover?: boolean }) {
  return (
    <div className={`bg-white rounded-3xl ring-1 ring-slate-900/[0.06] card-soft ${hover ? "hoverable" : ""} p-5 ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ titulo, sub, cor = "#17507f" }: { titulo: string; sub?: string; cor?: string }) {
  return (
    <div className="flex items-start gap-3.5 mb-1">
      <span className="w-1.5 self-stretch rounded-full shrink-0" style={{ background: `linear-gradient(180deg, ${cor}, transparent)` }} />
      <div>
        <h2 className="text-[22px] leading-tight font-extrabold tracking-tight text-slate-800">{titulo}</h2>
        {sub && <p className="text-[13px] text-slate-500 mt-1 max-w-2xl leading-relaxed">{sub}</p>}
      </div>
    </div>
  );
}

export function SectionTitle({ children, sub, right }: { children: ReactNode; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-3.5 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-[15px] font-bold tracking-tight text-slate-800">{children}</h3>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Kpi({ icon, label, value, hint, delta, color, color2 }: {
  icon: ReactNode; label: string; value: string | number; hint?: string;
  delta?: { valor: string; positivo: boolean }; color: string; color2?: string;
}) {
  return (
    <Card hover className="flex items-center gap-3.5 !p-4.5" >
      <span className="w-12 h-12 rounded-2xl tile-icon flex items-center justify-center text-white shrink-0" style={{ background: tileBg(color, color2) }}>{icon}</span>
      <span className="min-w-0">
        <span className="flex items-baseline gap-2">
          <span className="text-[22px] font-extrabold tracking-tight text-slate-800 leading-none">{value}</span>
          {delta && (
            <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${delta.positivo ? "text-emerald-600" : "text-red-500"}`}>
              {delta.positivo ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}{delta.valor}
            </span>
          )}
        </span>
        <span className="block text-xs text-slate-500 mt-1.5 truncate font-medium">{label}</span>
        {hint && <span className="block text-[11px] text-emerald-600 font-semibold">{hint}</span>}
      </span>
    </Card>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "red" | "blue" | "violet" | "cyan" | "pink" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-sky-100 text-sky-700",
    violet: "bg-violet-100 text-violet-700",
    cyan: "bg-cyan-100 text-cyan-700",
    pink: "bg-pink-100 text-pink-700",
  };
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

export function FotoSlot({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={`relative h-16 rounded-2xl flex flex-col items-center justify-center gap-1 text-[10px] font-semibold overflow-hidden ${
      ok ? "bg-gradient-to-br from-emerald-100 via-teal-50 to-sky-100 text-emerald-700" : "bg-slate-50 text-slate-400 border border-dashed border-slate-300"
    }`}>
      {ok ? <Check className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
      {label}
    </div>
  );
}

export function BarraProgresso({ pct, de = "#0ea5e9", para = "#22c55e", altura = "h-2.5" }: { pct: number; de?: string; para?: string; altura?: string }) {
  return (
    <div className={`${altura} bg-slate-100 rounded-full overflow-hidden`}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: `linear-gradient(90deg, ${de}, ${para})` }} />
    </div>
  );
}

export function EmptyState({ texto }: { texto: string }) {
  return (
    <Card className="text-center py-12">
      <p className="text-sm text-slate-500">{texto}</p>
    </Card>
  );
}

export const fmt = (n: number) => n.toLocaleString("pt-BR");
export const moeda = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: n % 1 === 0 ? 0 : 2 });

/** Tooltip padrão dos gráficos (fundo navy, texto branco). */
export const tooltipStyle = {
  contentStyle: { background: "#052e16", border: "none", borderRadius: 14, color: "#fff", fontSize: 12.5, boxShadow: "0 12px 32px rgba(3,32,18,.35)", padding: "10px 14px" },
  labelStyle: { color: "#a7d7b8", fontWeight: 700, marginBottom: 2 },
  itemStyle: { color: "#fff" },
};
