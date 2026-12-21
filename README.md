# Véio Ranzinza — Sistema de Gestão (demonstração)

Sistema demonstrativo da loja **Véio Ranzinza Figurinhas** (compra e venda de figurinhas colecionáveis de futebol — Marcelo, Ribeirão Preto/SP), no mesmo padrão visual dos sistemas CNW (estilo Windows no computador e Android no celular).

- Tela inicial estilo Windows Spotlight, sem senha — um clique entra.
- Área de trabalho com pastas/janelas (desktop) e tela inicial com pastas/atalhos (Android).
- Dados 100% fictícios de demonstração, concentrados em `src/lib/data.ts` — nenhuma tela guarda dados próprios. Quando o banco real entrar, basta substituir esse arquivo.
- Módulos: Painel Geral, Agente Ranzinza, Catálogo de Figurinhas, Vendas e Pedidos, Atendimento WhatsApp, Logística e Envios, Fornecedores e Lotes, Financeiro (receber, pagar, fluxo, DRE, notas), Campanhas e Mídias Sociais, Relatórios e Configurações.

## Rodar local

```bash
npm install
npm run dev
```

## Publicação

- GitHub: `rafaelcnwnitro-cpu/veio-ranzinza` (commits como Rafael <rafaelcnwnitro@gmail.com>)
- Vercel: projeto **veio-ranzinza** → https://veio-ranzinza.vercel.app (push na `main` = deploy)
