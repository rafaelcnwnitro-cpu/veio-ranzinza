import { useState } from "react";
import { Lock, ArrowRight } from "lucide-react";
import { LOGO_PRINCIPAL } from "../lib/ui";
import { login, ErroApi } from "../lib/api";

/*
 * Tela de entrada estilo "login do Windows": papel de parede desfocado,
 * avatar redondo com a foto do Véio Ranzinza, nome e campo de senha.
 * A senha é conferida NO SERVIDOR (POST /auth/login da api-veio);
 * em caso de sucesso, o token de sessão fica no sessionStorage.
 */
const B = import.meta.env.BASE_URL;

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  async function tentar(e: React.FormEvent) {
    e.preventDefault();
    if (entrando) return;
    setEntrando(true);
    setErro("");
    try {
      await login(senha);
      onUnlock();
    } catch (err) {
      if (err instanceof ErroApi && err.status === 401) {
        setErro("Senha incorreta");
      } else if (err instanceof ErroApi) {
        setErro(err.message);
      } else {
        setErro("Erro ao entrar. Tente de novo.");
      }
      setSenha("");
      setEntrando(false);
    }
  }

  return (
    <div className="fixed inset-0 overflow-hidden select-none bg-[#02170d] text-white">
      {/* Papel de parede com desfoque, como na tela de login do Windows */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-110 blur-[6px] brightness-[0.55]"
        style={{ backgroundImage: `url(${B}wallpaper-desktop.webp)` }}
      />
      <div className="absolute inset-0 bg-[#01130a]/35" />

      {/* Cartão do usuário */}
      <form onSubmit={tentar} className="relative z-10 h-full flex flex-col items-center justify-center px-6 rise-in">
        <img
          src={LOGO_PRINCIPAL}
          alt="Véio Ranzinza"
          draggable={false}
          className="w-[110px] h-[110px] sm:w-[128px] sm:h-[128px] rounded-full object-cover ring-[3px] ring-white/60 shadow-2xl"
        />
        <div className="mt-5 text-3xl sm:text-4xl font-light tracking-tight drop-shadow">Véio Ranzinza</div>
        <div className="mt-1.5 text-sm text-white/70">Sistema de gestão · Figurinhas Colecionáveis</div>

        <div className="mt-8 w-full max-w-[320px]">
          <div className={`flex items-center bg-white/95 rounded-full shadow-xl overflow-hidden ring-2 transition ${erro ? "ring-red-400" : "ring-transparent focus-within:ring-emerald-300"}`}>
            <Lock className="w-5 h-5 ml-4 text-slate-400 shrink-0" />
            <input
              type="password"
              value={senha}
              autoFocus
              disabled={entrando}
              onChange={(e) => { setSenha(e.target.value); setErro(""); }}
              placeholder="Senha"
              aria-label="Senha"
              className="flex-1 min-w-0 px-3 py-3 text-[15px] text-slate-800 placeholder:text-slate-400 bg-transparent outline-none"
            />
            <button
              type="submit"
              aria-label="Entrar"
              disabled={entrando}
              className="m-1 w-9 h-9 shrink-0 rounded-full bg-[#052e16] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition disabled:opacity-60"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          {erro
            ? <div className="mt-3 text-center text-sm font-medium text-red-300 drop-shadow">{erro}</div>
            : <div className="mt-3 text-center text-xs text-white/55">{entrando ? "Conferindo a senha…" : "Digite a senha para entrar no sistema"}</div>}
        </div>
      </form>

      {/* Rodapé */}
      <div className="absolute bottom-5 inset-x-0 text-center text-[11px] text-white/45 z-10">
        Sistema de gestão Véio Ranzinza · Desenvolvido pela Agência CNW
      </div>
    </div>
  );
}
