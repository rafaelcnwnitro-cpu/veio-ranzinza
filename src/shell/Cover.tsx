import { useEffect, useState } from "react";
import { MousePointerClick, ChevronRight } from "lucide-react";
import { LogoPlaque, LOGO_PRINCIPAL } from "../lib/ui";

/*
 * Tela inicial estilo "Windows Spotlight": slideshow de fotos do universo
 * do futebol e das figurinhas (crossfade + zoom lento), a foto do Marcelo
 * como logomarca em placa branca, relógio grande e cartão do usuário em
 * vidro. Um clique entra (a senha é pedida antes, na tela de login).
 */
const B = import.meta.env.BASE_URL;
const SLIDES = [
  { img: `${B}slide-estadio.webp`, legenda: "Futebol de verdade", detalhe: "As figurinhas que marcaram gerações, num catálogo só" },
  { img: `${B}slide-album.webp`, legenda: "Álbuns e kits sem colar", detalhe: "Mundial de 1990, Brasileirão de 1962, Copa América de 1995…" },
  { img: `${B}slide-raras.webp`, legenda: "Raridades de colecionador", detalhe: "Peças únicas com foto, valor e localização exata no estoque" },
  { img: `${B}slide-loja.webp`, legenda: "A loja do Véio Ranzinza", detalhe: "Compra e venda de figurinhas colecionáveis — distribuidor exclusivo" },
  { img: `${B}wallpaper-desktop.webp`, legenda: "Véio Ranzinza", detalhe: "Atendimento, vendas, envios e financeiro rodando sozinhos" },
];

export default function Cover({ onEnter }: { onEnter: () => void }) {
  const [now, setNow] = useState(new Date());
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);

  const hora = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const data = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const slide = SLIDES[idx];

  return (
    <div className="fixed inset-0 bg-[#02170d] text-white overflow-hidden select-none cursor-pointer" onClick={onEnter}>
      {/* Slideshow */}
      {SLIDES.map((s, i) => (
        <div key={s.img} className={`slide-layer ${i === idx ? "ativo" : ""}`} style={{ backgroundImage: `url(${s.img})` }} />
      ))}
      {/* Véus de leitura */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#01130a]/92 via-transparent to-[#01130a]/45 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#01130a]/45 via-transparent to-transparent pointer-events-none" />

      {/* Logomarca (foto do Marcelo) — topo esquerdo, em placa branca sobre o slideshow */}
      <div className="absolute top-5 left-5 sm:top-7 sm:left-8 rise-in">
        <LogoPlaque src={LOGO_PRINCIPAL} alt="Véio Ranzinza Figurinhas" imgClass="h-11 sm:h-14" />
        <div className="text-[10px] font-bold tracking-[0.3em] text-white/80 mt-2.5 ml-1 [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">FIGURINHAS COLECIONÁVEIS</div>
      </div>

      {/* Relógio — topo direito */}
      <div className="absolute top-5 right-5 sm:top-7 sm:right-8 text-right rise-in">
        <div className="text-xl font-bold drop-shadow">{hora}</div>
        <div className="text-xs text-white/75 capitalize">{data}</div>
      </div>

      {/* Relógio grande + legenda do slide — canto inferior esquerdo */}
      <div className="absolute left-5 sm:left-8 bottom-40 sm:bottom-36 max-w-[520px] rise-in" key={idx}>
        <div className="hidden sm:block text-[92px] leading-none font-extralight tracking-tight drop-shadow-2xl">{hora}</div>
        <div className="hidden sm:block text-lg text-white/85 capitalize mt-1 drop-shadow">{data}</div>
        <div className="mt-4 sm:mt-6 fade-in" key={`leg-${idx}`}>
          <div className="text-[11px] font-bold tracking-[0.28em] text-emerald-300 uppercase">{slide.legenda}</div>
          <div className="text-base sm:text-lg font-semibold text-white/95 mt-1 drop-shadow leading-snug">{slide.detalhe}</div>
        </div>
      </div>

      {/* Cartão do usuário — inferior direito */}
      <div className="absolute right-5 sm:right-8 bottom-24 sm:bottom-28 flex flex-col items-center rise-in" style={{ animationDelay: "120ms" }}>
        <div className="glass-dark ring-1 ring-white/25 rounded-[28px] px-6 py-5 flex flex-col items-center shadow-2xl">
          <img src={LOGO_PRINCIPAL} alt="Marcelo — Véio Ranzinza" draggable={false} className="w-[74px] h-[74px] rounded-full object-cover ring-[3px] ring-white/50 shadow-xl" />
          <div className="mt-3 text-[22px] font-bold leading-none">Marcelo</div>
          <div className="text-xs text-white/70 mt-1.5">Véio Ranzinza Figurinhas · Ribeirão Preto/SP</div>
          <button
            onClick={(e) => { e.stopPropagation(); onEnter(); }}
            className="mt-4.5 mt-5 flex items-center gap-2 bg-white text-[#052e16] font-bold px-7 py-3 rounded-full shadow-xl hover:scale-[1.04] active:scale-95 transition"
          >
            <MousePointerClick className="w-5 h-5" /> Entrar no sistema
          </button>
          <div className="mt-2.5 text-[11px] text-white/55">Sistema online — dados reais da loja</div>
        </div>
      </div>

      {/* Indicadores do slideshow */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        {SLIDES.map((s, i) => (
          <button key={s.img} onClick={() => setIdx(i)} aria-label={s.legenda}
            className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? "w-9 bg-white" : "w-3.5 bg-white/40 hover:bg-white/65"}`} />
        ))}
      </div>

      {/* Rodapé */}
      <div className="absolute bottom-5 left-5 sm:left-8 text-[11px] text-white/50 flex items-center gap-1.5">
        Sistema de gestão Véio Ranzinza <ChevronRight className="w-3 h-3" /> Desenvolvido pela Agência CNW
      </div>
      <div className="absolute bottom-5 right-5 sm:right-8 text-[11px] text-white/50 hidden sm:block">
        {idx + 1} / {SLIDES.length} · {slide.legenda}
      </div>
    </div>
  );
}
