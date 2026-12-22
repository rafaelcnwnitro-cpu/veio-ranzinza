import type { ComponentType } from "react";
import type { Empresa, ViewId } from "../lib/data";
import type { OnlineData } from "../lib/api";
import { Dashboard, Catalogo, Vendas, Atendimento, Logistica, Rifas, Clientes } from "./views-operacao";
import { Receber, Pagar, Fluxo, Dre, Notas, Agente } from "./views-admin";
import { Fornecedores, Campanhas, Relatorios, Config } from "./views-gestao";

export type ViewProps = { d: OnlineData; e: Empresa };

export const VIEWS: Record<ViewId, ComponentType<ViewProps>> = {
  dashboard: Dashboard,
  agente: Agente,
  catalogo: Catalogo,
  vendas: Vendas,
  atendimento: Atendimento,
  rifas: Rifas,
  clientes: Clientes,
  logistica: Logistica,
  fornecedores: Fornecedores,
  receber: Receber,
  pagar: Pagar,
  fluxo: Fluxo,
  dre: Dre,
  notas: Notas,
  campanhas: Campanhas,
  relatorios: Relatorios,
  config: Config,
};
