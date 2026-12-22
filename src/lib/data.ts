/*
 * ============================================================
 *  DADOS DE DEMONSTRAÇÃO (SEED) — Véio Ranzinza Figurinhas
 * ============================================================
 *  TODO o conteúdo fictício do sistema vive NESTE arquivo:
 *  catálogo, pedidos, conversas, envios, financeiro, lotes,
 *  campanhas, agente…
 *
 *  Quando o banco de dados real (Supabase) entrar, basta
 *  apagar/substituir este arquivo: nenhuma tela guarda dados
 *  próprios, todas leem daqui (objeto DADOS, por empresa).
 * ============================================================
 */
import {
  LayoutDashboard, Bot, Layers, ShoppingCart, MessageCircle, Truck, PackageSearch,
  Wallet, HandCoins, Receipt, ArrowLeftRight, PieChart, ScrollText, Megaphone,
  FileBarChart, Settings, Trophy, Ticket, type LucideIcon,
} from "lucide-react";

/* ================= Empresa ================= */
export interface Empresa {
  id: string;
  nome: string;
  curta: string;
  cnpj: string;
  cidade: string;
  status: "ativa" | "implantacao";
}

export const EMPRESAS: Empresa[] = [
  { id: "loja", nome: "Véio Ranzinza Figurinhas", curta: "Loja", cnpj: "45.678.901/0001-23 (demo)", cidade: "Ribeirão Preto/SP", status: "ativa" },
];

/* ============ Árvore de navegação (pastas e subpastas) ============ */
export type ViewId =
  | "dashboard" | "agente" | "catalogo" | "vendas" | "atendimento" | "rifas"
  | "logistica" | "fornecedores"
  | "receber" | "pagar" | "fluxo" | "dre" | "notas"
  | "campanhas" | "relatorios" | "config";

export interface NavNode {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;   // cor principal do tile
  color2?: string; // segunda cor do gradiente do tile
  view?: ViewId;
  children?: NavNode[];
}

export const NAV_TREE: NavNode[] = [
  { id: "painel", label: "Painel Geral", icon: LayoutDashboard, color: "#22c55e", color2: "#15803d", view: "dashboard" },
  { id: "agente", label: "Agente Ranzinza", icon: Bot, color: "#8b5cf6", color2: "#db2777", view: "agente" },
  {
    id: "catalogo-pasta", label: "Catálogo e Estoque", icon: Layers, color: "#f59e0b", color2: "#d97706",
    children: [
      { id: "catalogo", label: "Figurinhas e Álbuns", icon: Trophy, color: "#eab308", color2: "#ca8a04", view: "catalogo" },
    ],
  },
  {
    id: "vendas-pasta", label: "Vendas e Atendimento", icon: ShoppingCart, color: "#0ea5e9", color2: "#0369a1",
    children: [
      { id: "vendas", label: "Vendas e Pedidos", icon: ShoppingCart, color: "#22c55e", color2: "#16a34a", view: "vendas" },
      { id: "atendimento", label: "Atendimento WhatsApp", icon: MessageCircle, color: "#10b981", color2: "#047857", view: "atendimento" },
      { id: "rifas", label: "Rifas", icon: Ticket, color: "#f43f5e", color2: "#be123c", view: "rifas" },
    ],
  },
  {
    id: "logistica-pasta", label: "Logística e Compras", icon: Truck, color: "#f97316", color2: "#ea580c",
    children: [
      { id: "logistica", label: "Envios e Rastreio", icon: Truck, color: "#f97316", color2: "#c2410c", view: "logistica" },
      { id: "fornecedores", label: "Fornecedores e Lotes", icon: PackageSearch, color: "#a855f7", color2: "#7e22ce", view: "fornecedores" },
    ],
  },
  {
    id: "financeiro-pasta", label: "Financeiro", icon: Wallet, color: "#059669", color2: "#065f46",
    children: [
      { id: "receber", label: "Contas a Receber", icon: HandCoins, color: "#10b981", color2: "#047857", view: "receber" },
      { id: "pagar", label: "Contas a Pagar", icon: Receipt, color: "#ef4444", color2: "#b91c1c", view: "pagar" },
      { id: "fluxo", label: "Fluxo de Caixa", icon: ArrowLeftRight, color: "#0ea5e9", color2: "#0369a1", view: "fluxo" },
      { id: "dre", label: "DRE do Mês", icon: PieChart, color: "#6366f1", color2: "#4338ca", view: "dre" },
      { id: "notas", label: "Notas Fiscais", icon: ScrollText, color: "#0d9488", color2: "#115e59", view: "notas" },
    ],
  },
  { id: "campanhas", label: "Campanhas e Mídias", icon: Megaphone, color: "#ec4899", color2: "#be185d", view: "campanhas" },
  {
    id: "gestao-pasta", label: "Gestão", icon: FileBarChart, color: "#2563eb", color2: "#1e3a8a",
    children: [
      { id: "relatorios", label: "Relatórios", icon: FileBarChart, color: "#3b82f6", color2: "#1d4ed8", view: "relatorios" },
      { id: "config", label: "Configurações", icon: Settings, color: "#64748b", color2: "#334155", view: "config" },
    ],
  },
];

export function findTrail(nodes: NavNode[], view: ViewId, trail: NavNode[] = []): NavNode[] | null {
  for (const n of nodes) {
    if (n.view === view) return [...trail, n];
    if (n.children) {
      const r = findTrail(n.children, view, [...trail, n]);
      if (r) return r;
    }
  }
  return null;
}
export function findNode(nodes: NavNode[], id: string): NavNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) { const r = findNode(n.children, id); if (r) return r; }
  }
  return null;
}
export function findByView(nodes: NavNode[], view: ViewId): NavNode | null {
  for (const n of nodes) {
    if (n.view === view) return n;
    if (n.children) { const r = findByView(n.children, view); if (r) return r; }
  }
  return null;
}

/* ================= Tipos dos dados de demonstração ================= */
export interface Figurinha {
  nome: string; album: string; ano: string;
  tipo: "Avulsa" | "Pacote fechado" | "Kit sem colar" | "Álbum completo";
  valor: number; qtd: number; local: string;
  raridade: "Comum" | "Rara" | "Muito rara" | "Lendária";
  foto: boolean;
}
export interface PedidoVenda {
  numero: string; cliente: string; item: string; valor: number;
  canal: "WhatsApp" | "Instagram" | "Facebook" | "TikTok" | "Presencial";
  pix: "Confirmado" | "Aguardando" | "Cartão";
  etapa: 0 | 1 | 2 | 3 | 4; data: string;
}
export interface RifaNumero {
  numero: number;
  status: "livre" | "reservado" | "pago";
  participante?: string;
  whatsapp?: string;
  comprovante?: string;
}
export interface Rifa {
  nome: string;
  valorNumero: number;
  totalNumeros: number;
  pix: string;
  status: string;
  premios: string[];
  numeros: RifaNumero[];
}
/* Gera a grade de exemplo da rifa (demonstração): ~150 números ocupados,
   nomes fictícios — a rifa de verdade vive no banco, via API do Agente. */
function gerarRifaExemplo(): Rifa {
  const nomes = [
    "MK", "Thiago Fernando", "Edylton", "Professor Fernando", "Tiago Lima", "Giliard",
    "Barteli", "Carrumba", "Adriano (21)", "Gustavo", "Diego", "Marsal",
    "Moises", "Fernando Souza", "Wilson", "Cassio", "Vitor G", "Marco Almeida",
    "Juliano", "Brenão", "Carlos Morais", "Alexandre Rocha", "Diogo Fonseca", "Rafael",
  ];
  const numeros: RifaNumero[] = [];
  let ocupados = 0;
  for (let n = 1; n <= 500; n++) {
    if ((n * 37) % 10 < 3 && ocupados < 152) {
      ocupados++;
      const nome = nomes[(n * 13 + ocupados) % nomes.length];
      const pago = n % 3 !== 0;
      numeros.push({
        numero: n,
        status: pago ? "pago" : "reservado",
        participante: nome,
        whatsapp: "+55 16 9••••-" + String(1000 + ((n * 29) % 9000)),
        comprovante: pago ? "Comprovante Pix · Mercado Pago (exemplo)" : undefined,
      });
    } else {
      numeros.push({ numero: n, status: "livre" });
    }
  }
  return {
    nome: "Rifa de Natal — Véio Ranzinza",
    valorNumero: 20,
    totalNumeros: 500,
    pix: "16716737863 (Marcelo Coimbra — Mercado Pago)",
    status: "Ativa — vendendo",
    premios: [
      "1º ao 10º: Pasta BRA 1040 bolsos (com zíper)",
      "11º ao 20º: 2 dispensers cada",
      "21º, 22º e 23º: Caixa lacrada Copa 2010",
      "Top compradores: 50 pacotes Copa 2010 · 3 dispensers · Pasta BRA + 20 pacotes 2018",
    ],
    numeros,
  };
}
export interface Conversa {
  nome: string; canal: "WhatsApp" | "Instagram" | "Facebook" | "TikTok";
  assunto: string; hora: string;
  status: "Respondida" | "Em atendimento" | "Com o Marcelo";
  peloAgente: boolean;
}
export interface Envio {
  codigo: string; cliente: string; destino: string;
  transportadora: "Correios" | "Jadlog" | "Transportadora";
  rastreio: string;
  status: "Etiqueta gerada" | "Postado" | "Em trânsito" | "Saiu para entrega" | "Entregue";
  previsao: string;
}
export interface Fornecedor { nome: string; cidade: string; especialidade: string; ultimoLote: string; lotes: number; }
export interface LoteCompra {
  codigo: string; fornecedor: string; descricao: string; valor: number;
  rastreio: string; etapa: "Comprado" | "Postado" | "Em trânsito" | "Chegou" | "Conferido e catalogado";
  previsao: string; alertaCidade?: string;
}
export interface Campanha {
  nome: string; canal: "Facebook" | "Instagram" | "TikTok" | "Google" | "WhatsApp";
  status: "No ar" | "Programada" | "Pausada";
  alcance: number; conversas: number; vendas: number;
}
export interface PostSocial {
  rede: "Facebook" | "Instagram" | "TikTok" | "Status WhatsApp";
  texto: string; quando: string;
  status: "Publicado" | "Agendado" | "Rascunho do Agente";
  engajamento: string;
}
export interface ContaReceber { cliente: string; descricao: string; vencimento: string; valor: number; status: "Recebido" | "A vencer" | "Vencido"; }
export interface ContaPagar { descricao: string; categoria: string; vencimento: string; valor: number; status: "Pago" | "A vencer" | "Vencido"; }
export interface NotaFiscal { numero: string; cliente: string; descricao: string; valor: number; status: "Emitida" | "Enviada ao cliente" | "Pendente"; }
export interface Aviso { titulo: string; texto: string; autor: string; data: string; fixado: boolean; }
export interface Usuario { nome: string; cargo: string; acesso: string; status: "Ativo" | "Convite pendente"; }
export interface AgenteData {
  numeros: { mensagens: number; pedidosFechados: number; etiquetas: number; posts: number };
  atividades: { hora: string; texto: string; area: "Atendimento" | "Vendas" | "Logística" | "Financeiro" | "Mídias" }[];
  notas: NotaFiscal[];
}

export interface EmpresaData {
  kpis: { itensCatalogo: number; pedidosHoje: number; vendasHoje: number; mensagensHoje: number; enviosTransito: number; alertas: number };
  vendasSemana: { dia: string; vendas: number }[];
  canaisSemana: { canal: string; pedidos: number }[];
  maisProcuradas: { nome: string; buscas: number }[];
  catalogo: Figurinha[];
  pedidos: PedidoVenda[];
  rifa: Rifa;
  conversas: Conversa[];
  envios: Envio[];
  fornecedores: Fornecedor[];
  lotes: LoteCompra[];
  campanhas: Campanha[];
  posts: PostSocial[];
  receber: ContaReceber[];
  pagar: ContaPagar[];
  fluxoSemana: { dia: string; entradas: number; saidas: number }[];
  fluxoMeses: { mes: string; entradas: number; saidas: number }[];
  dre: { receita: number; linhas: { label: string; valor: number; tipo: "deducao" | "custo" | "despesa" }[] };
  saldo: number;
  notas: NotaFiscal[];
  alertas: { texto: string; tipo: "alerta" | "info" | "ok" }[];
  avisosMural: Aviso[];
  usuarios: Usuario[];
  agente: AgenteData;
}

export const ETAPAS_PEDIDO = ["Pedido recebido", "Pix confirmado", "Etiqueta gerada", "Postado", "Entregue"];

export const DADOS: Record<string, EmpresaData> = {
  /* ================= LOJA ================= */
  loja: {
    kpis: { itensCatalogo: 1284, pedidosHoje: 17, vendasHoje: 3860, mensagensHoje: 214, enviosTransito: 9, alertas: 3 },
    vendasSemana: [
      { dia: "Seg", vendas: 2140 }, { dia: "Ter", vendas: 1875 }, { dia: "Qua", vendas: 2430 },
      { dia: "Qui", vendas: 2980 }, { dia: "Sex", vendas: 3540 }, { dia: "Sáb", vendas: 4210 }, { dia: "Dom", vendas: 3860 },
    ],
    canaisSemana: [
      { canal: "WhatsApp", pedidos: 46 }, { canal: "Instagram", pedidos: 28 },
      { canal: "TikTok", pedidos: 17 }, { canal: "Facebook", pedidos: 11 }, { canal: "Presencial", pedidos: 9 },
    ],
    maisProcuradas: [
      { nome: "Ronaldo Fenômeno — Copa 2002", buscas: 132 },
      { nome: "Kit sem colar — Mundial 1990", buscas: 118 },
      { nome: "Romário — Brasileirão 2000", buscas: 96 },
      { nome: "Álbum Copa América 1995 completo", buscas: 84 },
      { nome: "Pacote fechado — Copa 1994", buscas: 71 },
    ],
    catalogo: [
      { nome: "Ronaldo Fenômeno (avulsa)", album: "Copa do Mundo 2002", ano: "2002", tipo: "Avulsa", valor: 450, qtd: 3, local: "Lote A · Prateleira 2", raridade: "Lendária", foto: true },
      { nome: "Kit sem colar — Mundial 1990 (5 kits)", album: "Copa do Mundo 1990 — Itália", ano: "1990", tipo: "Kit sem colar", valor: 1250, qtd: 5, local: "Lote B · Cofre de raras", raridade: "Lendária", foto: true },
      { nome: "Romário (avulsa)", album: "Brasileirão 2000", ano: "2000", tipo: "Avulsa", valor: 450, qtd: 7, local: "Lote A · Prateleira 2", raridade: "Muito rara", foto: true },
      { nome: "Pacote fechado — Copa 2026 (dispenser)", album: "Copa do Mundo 2026", ano: "2026", tipo: "Pacote fechado", valor: 450, qtd: 120, local: "Lote C · Dispensers", raridade: "Comum", foto: true },
      { nome: "Álbum completo — Copa América 1995", album: "Copa América 1995", ano: "1995", tipo: "Álbum completo", valor: 890, qtd: 2, local: "Lote B · Vitrine", raridade: "Muito rara", foto: true },
      { nome: "Figurinha Fortaleza sem colar", album: "Campeonato Brasileiro 1978", ano: "1978", tipo: "Avulsa", valor: 620, qtd: 1, local: "Lote B · Cofre de raras", raridade: "Lendária", foto: true },
      { nome: "Kit sem colar — Brasileirão 1962", album: "Campeonato Brasileiro 1962", ano: "1962", tipo: "Kit sem colar", valor: 1980, qtd: 5, local: "Lote B · Cofre de raras", raridade: "Lendária", foto: true },
      { nome: "Pacote fechado — Copa 1994", album: "Copa do Mundo 1994 — EUA", ano: "1994", tipo: "Pacote fechado", valor: 380, qtd: 34, local: "Lote C · Prateleira 5", raridade: "Rara", foto: true },
      { nome: "Copos do Velho Ranzinza (oficial)", album: "Produto oficial Véio Ranzinza", ano: "2026", tipo: "Pacote fechado", valor: 59, qtd: 240, local: "Lote D · Estoque geral", raridade: "Comum", foto: true },
      { nome: "Álbum de época — 1935/36", album: "Campeonatos 1935 e 1936", ano: "1935", tipo: "Álbum completo", valor: 2400, qtd: 1, local: "Lote B · Cofre de raras", raridade: "Lendária", foto: false },
    ],
    pedidos: [
      { numero: "#1042", cliente: "Elmerson P.", item: "Figurinha avulsa — Brasileirão (sem colar)", valor: 500, canal: "WhatsApp", pix: "Confirmado", etapa: 4, data: "Hoje, 09:12" },
      { numero: "#1043", cliente: "Ricardo M.", item: "Kit sem colar — Mundial 1990", valor: 1250, canal: "Instagram", pix: "Confirmado", etapa: 2, data: "Hoje, 10:03" },
      { numero: "#1044", cliente: "Fernanda L.", item: "Pacote fechado — Copa 2026 (x10)", valor: 450, canal: "TikTok", pix: "Confirmado", etapa: 3, data: "Hoje, 10:41" },
      { numero: "#1045", cliente: "João Carlos T.", item: "Ronaldo Fenômeno — Copa 2002", valor: 450, canal: "WhatsApp", pix: "Aguardando", etapa: 0, data: "Hoje, 11:15" },
      { numero: "#1046", cliente: "Patrícia S.", item: "Álbum completo — Copa América 1995", valor: 890, canal: "Facebook", pix: "Confirmado", etapa: 1, data: "Hoje, 11:52" },
      { numero: "#1047", cliente: "André V.", item: "Copos do Velho Ranzinza (x4)", valor: 236, canal: "WhatsApp", pix: "Cartão", etapa: 2, data: "Hoje, 12:20" },
    ],
    rifa: gerarRifaExemplo(),
    conversas: [
      { nome: "João Carlos T.", canal: "WhatsApp", assunto: "Quer fechar a do Ronaldo 2002 — Agente enviou o Pix e aguarda o comprovante", hora: "11:15", status: "Em atendimento", peloAgente: true },
      { nome: "Camila R.", canal: "Instagram", assunto: "Perguntou se tem figurinha do Fortaleza antiga — Agente consultou o catálogo e respondeu", hora: "11:02", status: "Respondida", peloAgente: true },
      { nome: "Elmerson P.", canal: "WhatsApp", assunto: "Compra entregue — Agente fez o pós-venda e pediu avaliação", hora: "10:37", status: "Respondida", peloAgente: true },
      { nome: "Diego F.", canal: "TikTok", assunto: "Quer vender um lote de álbuns antigos pra loja — passou pro Marcelo avaliar", hora: "10:05", status: "Com o Marcelo", peloAgente: false },
      { nome: "Marcos A.", canal: "Facebook", assunto: "\"Minha figurinha não chegou\" — Agente consultou o rastreio e respondeu com a previsão", hora: "09:48", status: "Respondida", peloAgente: true },
      { nome: "Luciana M.", canal: "WhatsApp", assunto: "Remarketing: comprou em setembro e recebeu o aviso do kit de 1962 que chegou", hora: "09:10", status: "Respondida", peloAgente: true },
    ],
    envios: [
      { codigo: "ENV-881", cliente: "Fernanda L.", destino: "Curitiba/PR", transportadora: "Correios", rastreio: "QB4•••821BR", status: "Em trânsito", previsao: "23/12" },
      { codigo: "ENV-882", cliente: "Ricardo M.", destino: "Belo Horizonte/MG", transportadora: "Jadlog", rastreio: "JD••••4471", status: "Etiqueta gerada", previsao: "24/12" },
      { codigo: "ENV-879", cliente: "Elmerson P.", destino: "São Paulo/SP", transportadora: "Correios", rastreio: "QB4•••655BR", status: "Entregue", previsao: "Entregue 20/12" },
      { codigo: "ENV-883", cliente: "André V.", destino: "Ribeirão Preto/SP", transportadora: "Transportadora", rastreio: "TR••••2098", status: "Postado", previsao: "22/12" },
      { codigo: "ENV-877", cliente: "Marcos A.", destino: "Fortaleza/CE", transportadora: "Correios", rastreio: "QB4•••512BR", status: "Saiu para entrega", previsao: "Hoje" },
    ],
    fornecedores: [
      { nome: "Distribuidora Bra", cidade: "São Paulo/SP", especialidade: "Pacotes e dispensers oficiais (distribuição exclusiva)", ultimoLote: "Lote #312 — 2.000 pacotes Copa 2026", lotes: 14 },
      { nome: "Colecionador parceiro — Sr. Otávio", cidade: "Campinas/SP", especialidade: "Álbuns antigos e kits sem colar", ultimoLote: "Lote #311 — álbuns 1978/1990", lotes: 9 },
      { nome: "Fábrica dos copos (contrato oficial)", cidade: "Franca/SP", especialidade: "Copos do Velho Ranzinza — produto oficial exclusivo", ultimoLote: "Lote #310 — 500 copos", lotes: 6 },
      { nome: "Importador de raras — L. Prado", cidade: "Curitiba/PR", especialidade: "Figurinhas europeias e sul-americanas antigas", ultimoLote: "Lote #309 — avulsas 1935/36", lotes: 4 },
    ],
    lotes: [
      { codigo: "Lote #313", fornecedor: "Colecionador parceiro — Sr. Otávio", descricao: "Kit sem colar Brasileirão 1962 + avulsas de 1978", valor: 7400, rastreio: "QB7•••313BR", etapa: "Em trânsito", previsao: "Chega amanhã", alertaCidade: "Ribeirão Preto" },
      { codigo: "Lote #312", fornecedor: "Distribuidora Bra", descricao: "2.000 pacotes Copa 2026 + 4 caixas de dispenser", valor: 18900, rastreio: "JD••••8812", etapa: "Postado", previsao: "24/12" },
      { codigo: "Lote #311", fornecedor: "Colecionador parceiro — Sr. Otávio", descricao: "Álbuns antigos 1978/1990 e pacotes lacrados", valor: 5200, rastreio: "QB7•••204BR", etapa: "Conferido e catalogado", previsao: "Chegou 19/12" },
      { codigo: "Lote #310", fornecedor: "Fábrica dos copos (contrato oficial)", descricao: "500 copos do Velho Ranzinza", valor: 6800, rastreio: "TR••••7710", etapa: "Chegou", previsao: "Chegou 18/12" },
    ],
    campanhas: [
      { nome: "Kit 1962 — relíquia sem colar", canal: "Facebook", status: "No ar", alcance: 18400, conversas: 96, vendas: 7 },
      { nome: "Chegou lote novo — unboxing", canal: "TikTok", status: "No ar", alcance: 42300, conversas: 158, vendas: 12 },
      { nome: "Ronaldo 2002 — peça de colecionador", canal: "Instagram", status: "No ar", alcance: 12750, conversas: 74, vendas: 3 },
      { nome: "Pacotes Copa 2026 — esquenta", canal: "Google", status: "Programada", alcance: 0, conversas: 0, vendas: 0 },
      { nome: "Remarketing — base de colecionadores", canal: "WhatsApp", status: "No ar", alcance: 2140, conversas: 189, vendas: 21 },
    ],
    posts: [
      { rede: "TikTok", texto: "Unboxing do lote que acabou de chegar: kit sem colar de 1962 na mão!", quando: "Hoje, 08:30", status: "Publicado", engajamento: "12,4 mil visualizações" },
      { rede: "Instagram", texto: "Foto da figurinha do Fortaleza de 1978 — peça única, direto do cofre de raras", quando: "Hoje, 10:00", status: "Publicado", engajamento: "1.860 curtidas" },
      { rede: "Status WhatsApp", texto: "Promoção relâmpago: pacotes da Copa 2026 com copo oficial do Véio de brinde", quando: "Hoje, 12:00", status: "Publicado", engajamento: "640 visualizações" },
      { rede: "Facebook", texto: "Vídeo contando a história do álbum de 1935/36 — o mais antigo da loja", quando: "Amanhã, 09:00", status: "Agendado", engajamento: "—" },
      { rede: "Instagram", texto: "Reels: abrindo um pacote fechado de 1994 ao vivo", quando: "Amanhã, 18:00", status: "Rascunho do Agente", engajamento: "—" },
    ],
    receber: [
      { cliente: "Ricardo M.", descricao: "Kit sem colar — Mundial 1990", vencimento: "Hoje", valor: 1250, status: "Recebido" },
      { cliente: "Patrícia S.", descricao: "Álbum completo — Copa América 1995", vencimento: "Hoje", valor: 890, status: "Recebido" },
      { cliente: "João Carlos T.", descricao: "Ronaldo Fenômeno — Copa 2002 (Pix pendente)", vencimento: "Hoje", valor: 450, status: "A vencer" },
      { cliente: "Revendedor — Banca do Centro", descricao: "Pacotes Copa 2026 (lote de revenda)", vencimento: "28/12", valor: 3600, status: "A vencer" },
      { cliente: "Fernanda L.", descricao: "Pacotes fechados Copa 2026 (x10)", vencimento: "Ontem", valor: 450, status: "Recebido" },
    ],
    pagar: [
      { descricao: "Lote #312 — Distribuidora Bra", categoria: "Mercadoria", vencimento: "27/12", valor: 18900, status: "A vencer" },
      { descricao: "Fretes da semana — Correios/Jadlog", categoria: "Logística", vencimento: "Hoje", valor: 1240, status: "A vencer" },
      { descricao: "Anúncios — Facebook/TikTok Ads", categoria: "Marketing", vencimento: "Ontem", valor: 1500, status: "Pago" },
      { descricao: "Embalagens e caixas de envio", categoria: "Operação", vencimento: "23/12", valor: 680, status: "A vencer" },
      { descricao: "Aluguel do galpão/estoque", categoria: "Estrutura", vencimento: "05/01", valor: 2200, status: "A vencer" },
    ],
    fluxoSemana: [
      { dia: "Seg", entradas: 2140, saidas: 940 }, { dia: "Ter", entradas: 1875, saidas: 620 },
      { dia: "Qua", entradas: 2430, saidas: 1480 }, { dia: "Qui", entradas: 2980, saidas: 830 },
      { dia: "Sex", entradas: 3540, saidas: 2210 }, { dia: "Sáb", entradas: 4210, saidas: 1150 }, { dia: "Dom", entradas: 3860, saidas: 540 },
    ],
    fluxoMeses: [
      { mes: "Set", entradas: 38200, saidas: 27400 }, { mes: "Out", entradas: 44900, saidas: 31800 },
      { mes: "Nov", entradas: 52600, saidas: 36900 }, { mes: "Dez", entradas: 47300, saidas: 31200 },
    ],
    dre: {
      receita: 47300,
      linhas: [
        { label: "Taxas de meios de pagamento", valor: 1420, tipo: "deducao" },
        { label: "Custo das mercadorias (lotes)", valor: 21400, tipo: "custo" },
        { label: "Fretes e logística", valor: 3980, tipo: "despesa" },
        { label: "Anúncios e marketing", valor: 2950, tipo: "despesa" },
        { label: "Estrutura (galpão, embalagens)", valor: 3410, tipo: "despesa" },
      ],
    },
    saldo: 28450,
    notas: [
      { numero: "NF-e 000.482", cliente: "Ricardo M.", descricao: "Kit sem colar — Mundial 1990", valor: 1250, status: "Emitida" },
      { numero: "NF-e 000.483", cliente: "Patrícia S.", descricao: "Álbum completo — Copa América 1995", valor: 890, status: "Enviada ao cliente" },
      { numero: "NF-e 000.484", cliente: "Revendedor — Banca do Centro", descricao: "Pacotes Copa 2026 — revenda", valor: 3600, status: "Pendente" },
    ],
    alertas: [
      { texto: "Lote #313 chega amanhã em Ribeirão Preto — o Agente já preparou a campanha de lançamento do kit de 1962.", tipo: "info" },
      { texto: "Estoque baixo: Ronaldo Fenômeno 2002 tem só 3 unidades e é o item mais procurado da semana.", tipo: "alerta" },
      { texto: "Pix do pedido #1045 ainda não confirmado — o Agente enviou um lembrete gentil ao cliente.", tipo: "alerta" },
      { texto: "Envio ENV-877 saiu para entrega em Fortaleza — cliente avisado automaticamente.", tipo: "ok" },
    ],
    avisosMural: [
      { titulo: "Chegou lote novo!", texto: "O lote #311 já foi conferido e catalogado: álbuns de 1978/1990 e pacotes lacrados já estão no catálogo.", autor: "Agente Ranzinza", data: "19/12", fixado: true },
      { titulo: "Campanha do kit de 1962", texto: "Quando o lote #313 chegar, a campanha entra no ar sozinha no Facebook, Instagram e TikTok.", autor: "Agente Ranzinza", data: "Hoje", fixado: false },
    ],
    usuarios: [
      { nome: "Marcelo", cargo: "Dono / Administrador", acesso: "Total", status: "Ativo" },
      { nome: "Agente Ranzinza", cargo: "Assistente virtual (IA)", acesso: "Operação automática", status: "Ativo" },
    ],
    agente: {
      numeros: { mensagens: 214, pedidosFechados: 17, etiquetas: 14, posts: 5 },
      atividades: [
        { hora: "12:20", texto: "gerou a etiqueta do pedido #1047 e avisou a logística para separar os copos oficiais.", area: "Logística" },
        { hora: "11:52", texto: "confirmou o Pix do pedido #1046, emitiu a nota e avisou a cliente Patrícia.", area: "Financeiro" },
        { hora: "11:15", texto: "atendeu o João Carlos sobre a figurinha do Ronaldo 2002 e enviou os dados do Pix.", area: "Atendimento" },
        { hora: "10:37", texto: "fez o pós-venda do Elmerson: confirmou a entrega e pediu avaliação da compra.", area: "Vendas" },
        { hora: "09:48", texto: "respondeu o Marcos no Facebook com o rastreio e a previsão de entrega do envio dele.", area: "Atendimento" },
        { hora: "09:10", texto: "fez remarketing com a base: avisou 38 colecionadores sobre o kit de 1962 que está chegando.", area: "Mídias" },
        { hora: "08:30", texto: "publicou no TikTok o unboxing do lote novo e agendou o post do álbum de 1935/36.", area: "Mídias" },
      ],
      notas: [
        { numero: "NF-e 000.482", cliente: "Ricardo M.", descricao: "Kit sem colar — Mundial 1990", valor: 1250, status: "Emitida" },
        { numero: "NF-e 000.483", cliente: "Patrícia S.", descricao: "Álbum completo — Copa América 1995", valor: 890, status: "Enviada ao cliente" },
      ],
    },
  },
};
