import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// base relativa: funciona en la raíz (Vercel/Netlify) y en subruta (GitHub Pages)
export default defineConfig({ base: "./", plugins: [react()] });
