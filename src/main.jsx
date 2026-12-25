import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { loadLang } from "./lib/i18n";

// Primero el idioma y luego la app: así los textos de todos los módulos ya salen traducidos.
loadLang()
  .then(() => import("./App.jsx"))
  .then(({ default: App }) => createRoot(document.getElementById("root")).render(<App />));
