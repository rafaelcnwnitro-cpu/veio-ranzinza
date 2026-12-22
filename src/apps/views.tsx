import type { ComponentType } from "react";
import type { Empresa, EmpresaData, ViewId } from "../lib/data";
import { Dashboard, Catalogo, Vendas, Atendimento, Logistica, Rifas } from "./views-operacao";
import { Receber, Pagar, Fluxo, Dre, Notas, Agente } from "./views-admin";
import { Fornecedores, Campanhas, Relatorios, Config } from "./views-gestao";

export type ViewProps = { d: EmpresaData; e: Empresa };

export const VIEWS: Record<ViewId, ComponentType<ViewProps>> = {
  dashboard: Dashboard,
  agente: Agente,
  catalogo: Catalogo,
  vendas: Vendas,
  atendimento: Atendimento,
  rifas: Rifas,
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
