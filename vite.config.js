import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// base relativa: funciona en la raíz (Vercel/Netlify) y en subruta (GitHub Pages)
export default defineConfig({ base: "./", plugins: [react({ jsxImportSource: "vf-jsx" })],
  // JSX propio: cambia los emojis por los iconos de la app (src/lib/vf-jsx)
  resolve: { alias: { "vf-jsx": new URL("./src/lib/vf-jsx", import.meta.url).pathname } } });
