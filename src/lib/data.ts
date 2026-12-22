/*
 * ============================================================
 *  ESTRUTURA DO SISTEMA — Véio Ranzinza Figurinhas
 * ============================================================
 *  Este arquivo guarda SÓ a estrutura visual: a empresa, a
 *  árvore de navegação (pastas/telas) e constantes de exibição.
 *  Os DADOS DE NEGÓCIO (catálogo, pedidos, clientes, rifas…)
 *  vivem no banco real e chegam pela API — ver src/lib/api.ts.
 * ============================================================
 */
import {
  LayoutDashboard, Bot, Layers, ShoppingCart, MessageCircle, Truck, PackageSearch,
  Wallet, HandCoins, Receipt, ArrowLeftRight, PieChart, ScrollText, Megaphone,
  FileBarChart, Settings, Trophy, Ticket, Users, type LucideIcon,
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
  { id: "loja", nome: "Véio Ranzinza Figurinhas", curta: "Loja", cnpj: "Marcelo Coimbra", cidade: "Ribeirão Preto/SP", status: "ativa" },
];

/* ============ Árvore de navegação (pastas e subpastas) ============ */
export type ViewId =
  | "dashboard" | "agente" | "catalogo" | "vendas" | "atendimento" | "rifas" | "clientes"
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
      { id: "clientes", label: "Clientes", icon: Users, color: "#0ea5e9", color2: "#0369a1", view: "clientes" },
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

/* Etapas exibidas no acompanhamento de um pedido. */
export const ETAPAS_PEDIDO = ["Pedido recebido", "Pix confirmado", "Etiqueta gerada", "Postado", "Entregue"];
