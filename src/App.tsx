import { useEffect, useState } from "react";
import Cover from "./shell/Cover";
import Desktop from "./shell/Desktop";
import Android from "./shell/Android";
import { EMPRESAS, type Empresa } from "./lib/data";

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
  const [entered, setEntered] = useState(false);
  const [empresa, setEmpresa] = useState<Empresa>(EMPRESAS[0]);
  const isMobile = useIsMobile();

  if (!entered) return <Cover onEnter={() => setEntered(true)} />;
  const props = { empresa, onEmpresa: setEmpresa, onExit: () => setEntered(false) };
  return isMobile ? <Android {...props} /> : <Desktop {...props} />;
}
