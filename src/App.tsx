import { useEffect, useState } from "react";
import Cover from "./shell/Cover";
import LockScreen from "./shell/LockScreen";
import Desktop from "./shell/Desktop";
import Android from "./shell/Android";
import { EMPRESAS, type Empresa } from "./lib/data";
import { SESSAO_CHAVE } from "./lib/auth";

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
  /* Bloqueio por senha: desbloqueado vale só nesta aba (sessionStorage) —
     recarregar a página mantém, fechar a aba pede a senha de novo. */
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(SESSAO_CHAVE) === "1");
  const [entered, setEntered] = useState(false);
  const [empresa, setEmpresa] = useState<Empresa>(EMPRESAS[0]);
  const isMobile = useIsMobile();

  if (!unlocked) {
    return (
      <LockScreen
        onUnlock={() => {
          sessionStorage.setItem(SESSAO_CHAVE, "1");
          setUnlocked(true);
        }}
      />
    );
  }
  if (!entered) return <Cover onEnter={() => setEntered(true)} />;
  const lock = () => {
    sessionStorage.removeItem(SESSAO_CHAVE);
    setEntered(false);
    setUnlocked(false);
  };
  const props = { empresa, onEmpresa: setEmpresa, onExit: () => setEntered(false), onLock: lock };
  return isMobile ? <Android {...props} /> : <Desktop {...props} />;
}
