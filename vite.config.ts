import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  // O sistema roda sob /sistema (unido ao site: veioranzinza.com.br/sistema).
  // Todos os assets são gerados com esse prefixo; no domínio próprio, um
  // rewrite no vercel.json mapeia /sistema/* de volta para a raiz.
  base: "/sistema/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  server: { host: true, port: 5173 },
});
