import { useCallback, useEffect, useState } from "react";
import { tokenSessao, guardarToken, limparToken } from "./auth";

/*
 * Cliente da api-veio (banco real do Véio Ranzinza, no Supabase).
 * Toda chamada de dados manda o token de sessão (x-session-token);
 * a chave do Agente Bernardo (x-api-key) NUNCA entra no front.
 * Resposta 401 = sessão morta: limpa o token e avisa o App, que
 * volta pra tela de login.
 */
export const API_BASE = "https://asnbpdridhfkqvjxmatb.supabase.co/functions/v1/api-veio";

let aoPerderSessao: (() => void) | null = null;
export function registrarPerdaDeSessao(fn: () => void) {
  aoPerderSessao = fn;
}

export class ErroApi extends Error {
  status: number;
  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.status = status;
  }
}

async function chamar(caminho: string, opcoes: { metodo?: string; corpo?: unknown; comToken?: boolean } = {}) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (opcoes.comToken !== false) {
    const t = tokenSessao();
    if (t) headers["x-session-token"] = t;
  }
  let resp: Response;
  try {
    resp = await fetch(API_BASE + caminho, {
      method: opcoes.metodo ?? "GET",
      headers,
      body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    });
  } catch {
    throw new ErroApi("Não consegui falar com o servidor. Confira a conexão e tente de novo.", 0);
  }
  const dados = await resp.json().catch(() => ({}));
  if (resp.status === 401 && opcoes.comToken !== false) {
    limparToken();
    aoPerderSessao?.();
    throw new ErroApi("Sessão encerrada. Entre de novo.", 401);
  }
  if (!resp.ok) {
    throw new ErroApi(dados?.erro ?? `Erro ${resp.status} no servidor.`, resp.status);
  }
  return dados;
}

/* ---------------- Autenticação ---------------- */

/** Confere a senha no servidor; em caso de sucesso, guarda o token. */
export async function login(senha: string): Promise<void> {
  const dados = await chamar("/auth/login", { metodo: "POST", corpo: { senha }, comToken: false });
  if (!dados?.token) throw new ErroApi("Resposta inesperada do servidor.", 500);
  guardarToken(dados.token);
}

/** Encerra a sessão no servidor (best effort) e limpa o token local. */
export async function logout(): Promise<void> {
  try {
    await chamar("/auth/logout", { metodo: "POST", corpo: {} });
  } catch { /* a sessão local é encerrada de qualquer jeito */ }
  limparToken();
}

/** Troca a senha NO SERVIDOR: vale na hora, em todos os aparelhos. */
export async function trocarSenha(senhaAtual: string, senhaNova: string): Promise<void> {
  await chamar("/auth/trocar-senha", {
    metodo: "POST",
    corpo: { senha_atual: senhaAtual, senha_nova: senhaNova },
  });
}

/* ---------------- Tipos (espelho das tabelas) ---------------- */

export interface ItemCatalogo {
  id: string; nome: string; tipo: string; ano: number | null; raridade: string | null;
  foto_url: string | null; valor_referencia: number | null; localizacao: string | null;
  quantidade: number; status: string; created_at: string;
}
export interface Pedido {
  id: string; cliente_nome: string; cliente_whatsapp: string | null; item_descricao: string;
  catalogo_id: string | null; valor: number | null; pix_status: string; envio_status: string;
  codigo_rastreio: string | null; transportadora: string | null; created_at: string;
}
export interface Cliente {
  id: string; nome: string; whatsapp: string | null; observacoes: string | null; created_at: string;
}
export interface Fornecedor {
  id: string; nome: string; contato: string | null; observacoes: string | null; created_at: string;
}
export interface Lancamento {
  id: string; tipo: "receita" | "despesa"; descricao: string; valor: number;
  data: string; categoria: string | null; created_at: string;
}
export interface Aviso {
  id: string; tipo: string; mensagem: string; resolvido: boolean; created_at: string;
}
export interface Evento {
  id: string; tipo: string; chatid: string | null; remetente: string | null;
  texto: string | null; lido: boolean; created_at: string;
}
export interface Rifa {
  id: string; nome: string; descricao_premios: string | null; valor_numero: number;
  total_numeros: number; pix_chave: string | null; status: string; created_at: string;
}
export interface RifaNumeroLinha {
  id: string; numero: number; status: string; participante_nome: string | null;
  participante_whatsapp: string | null; comprovante: string | null; comprovante_url: string | null;
}
export interface RifaResumo {
  total: number; ocupados: number; livres: number; reservados: number;
  pagos: number; cancelados: number; arrecadado: number;
}
export interface RifaRankingItem {
  participante_nome: string | null; participante_whatsapp: string | null; numeros: number; pagos: number;
}
export interface RifaDetalhe {
  rifa: Rifa; numeros: RifaNumeroLinha[]; resumo: RifaResumo; ranking: RifaRankingItem[];
}

export interface OnlineData {
  catalogo: ItemCatalogo[];
  pedidos: Pedido[];
  clientes: Cliente[];
  fornecedores: Fornecedor[];
  financeiro: Lancamento[];
  avisos: Aviso[];
  eventos: Evento[];
  rifa: RifaDetalhe | null;
}

export async function carregarDados(): Promise<OnlineData> {
  const [cat, ped, cli, forn, fin, av, ev, rf] = await Promise.all([
    chamar("/catalogo"),
    chamar("/pedidos"),
    chamar("/clientes"),
    chamar("/fornecedores"),
    chamar("/financeiro"),
    chamar("/avisos"),
    chamar("/eventos?limite=500"),
    chamar("/rifas"),
  ]);
  let rifa: RifaDetalhe | null = null;
  const rifas: Rifa[] = rf?.rifas ?? [];
  const escolhida = rifas.find((r) => r.status === "ativa") ?? rifas[0];
  if (escolhida) {
    const det = await chamar(`/rifas/${escolhida.id}/numeros`);
    rifa = { rifa: escolhida, numeros: det.numeros ?? [], resumo: det.resumo, ranking: det.ranking ?? [] };
  }
  return {
    catalogo: cat?.catalogo ?? [],
    pedidos: ped?.pedidos ?? [],
    clientes: cli?.clientes ?? [],
    fornecedores: forn?.fornecedores ?? [],
    financeiro: fin?.financeiro ?? [],
    avisos: av?.avisos ?? [],
    eventos: ev?.eventos ?? [],
    rifa,
  };
}

/** Carrega os dados reais uma vez (e de novo quando pedirem). */
export function useDadosOnline() {
  const [dados, setDados] = useState<OnlineData | null>(null);
  const [erro, setErro] = useState("");
  const recarregar = useCallback(() => {
    carregarDados()
      .then((d) => { setDados(d); setErro(""); })
      .catch((e) => { if (!(e instanceof ErroApi && e.status === 401)) setErro(e?.message ?? "Erro ao carregar os dados."); });
  }, []);
  useEffect(() => { recarregar(); }, [recarregar]);
  return { dados, erro, recarregar };
}

/* ---------------- Agregados (usados nas telas e nos shells) ---------------- */

const hojeStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const ehHoje = (iso: string) => {
  const d = new Date(iso);
  const h = new Date();
  return d.getFullYear() === h.getFullYear() && d.getMonth() === h.getMonth() && d.getDate() === h.getDate();
};

export const pedidosDeHoje = (ps: Pedido[]) => ps.filter((p) => ehHoje(p.created_at));
export const vendasDeHoje = (ps: Pedido[]) => pedidosDeHoje(ps).reduce((a, p) => a + (p.valor ?? 0), 0);
export const eventosDeHoje = (es: Evento[]) => es.filter((e) => ehHoje(e.created_at));
export const avisosPendentes = (as: Aviso[]) => as.filter((a) => !a.resolvido);
export const enviosEmTransito = (ps: Pedido[]) => ps.filter((p) => p.envio_status === "etiqueta_gerada" || p.envio_status === "enviado");
export const mesAtual = () => hojeStr().slice(0, 7);
export const receitasDoMes = (fs: Lancamento[]) => fs.filter((f) => f.tipo === "receita" && f.data.startsWith(mesAtual()));
export const despesasDoMes = (fs: Lancamento[]) => fs.filter((f) => f.tipo === "despesa" && f.data.startsWith(mesAtual()));

/* ---------------- Formatação ---------------- */

export const dataFmt = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");
export const dataHoraFmt = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR") + " · " +
  new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
export const dataSimplesFmt = (yyyyMmDd: string) => {
  const [a, m, d] = yyyyMmDd.split("-");
  return `${d}/${m}/${a}`;
};
