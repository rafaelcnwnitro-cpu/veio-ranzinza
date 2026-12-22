import { useEffect, useState } from "react";
import Cover from "./shell/Cover";
import LockScreen from "./shell/LockScreen";
import Desktop from "./shell/Desktop";
import Android from "./shell/Android";
import { EMPRESAS, type Empresa } from "./lib/data";
import { tokenSessao, purgarSenhaAntiga } from "./lib/auth";
import { logout, registrarPerdaDeSessao } from "./lib/api";

function useIsMobile() {
  const [m, setM] = useState(() => window.matchMedia("(max-width: 820px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    const fn = () => setM(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return m;
}

export default function App() {
  /* Login de verdade (servidor): desbloqueado = existe token de sessão.
     A sessão vive no sessionStorage (fechar a aba encerra) e o servidor
     a apaga no logout / quando expira (7 dias). */
  const [unlocked, setUnlocked] = useState(() => !!tokenSessao());
  const [entered, setEntered] = useState(false);
  const [empresa, setEmpresa] = useState<Empresa>(EMPRESAS[0]);
  const isMobile = useIsMobile();

  useEffect(() => {
    /* Some com o resto da senha antiga (override local da fase demo). */
    purgarSenhaAntiga();
    /* Se o servidor recusar a sessão (401), volta pra tela de entrada. */
    registrarPerdaDeSessao(() => {
      setEntered(false);
      setUnlocked(false);
    });
  }, []);

  if (!unlocked) {
    return <LockScreen onUnlock={() => setUnlocked(true)} />;
  }
  if (!entered) return <Cover onEnter={() => setEntered(true)} />;
  const lock = () => {
    void logout();
    setEntered(false);
    setUnlocked(false);
  };
  const props = { empresa, onEmpresa: setEmpresa, onExit: () => setEntered(false), onLock: lock };
  return isMobile ? <Android {...props} /> : <Desktop {...props} />;
}
