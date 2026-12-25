// Idiomas de la app. El español es el idioma base: cada texto se escribe en español en el código, dentro de
// $t("texto", ...datos), y cada paquete de src/locales/<código>/ trae su traducción. {0}, {1}… son los datos.
// Si a un paquete le falta un texto, se ve en español (npm run i18n avisa cuáles faltan).
//
// El paquete se carga ANTES que la app (src/main.jsx), así que $t también sirve en constantes de módulo.
// Cambiar de idioma recarga la página. El curso siempre enseña inglés; cambia el idioma del usuario.
const KEY = "vocaflow.lang.v1";

export const LANGS = {
  es: { name: "Español", flag: "🇲🇽", locale: "es-MX", load: null },
  pt: { name: "Português", flag: "🇧🇷", locale: "pt-BR", load: () => import("../locales/pt/index.js") },
};

function detect() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS[saved]) return saved;
  } catch (e) { /* sin almacenamiento */ }
  const prefs = typeof navigator === "undefined" ? [] : navigator.languages || [navigator.language || ""];
  for (const p of prefs) {
    const l = p.toLowerCase().split("-")[0];
    if (LANGS[l]) return l;
  }
  return "es";
}

export let lang = "es";
let pack = null;

export async function loadLang() {
  const wanted = detect();
  if (LANGS[wanted].load) {
    try {
      pack = (await LANGS[wanted].load()).default;
      lang = wanted;
    } catch (e) {
      console.warn("No se pudo cargar el idioma", wanted, e); // sin internet la primera vez: sigue en español
    }
  }
  document.documentElement.lang = LANGS[lang].locale;
}

export function setLang(next) {
  if (!LANGS[next] || next === lang) return;
  try { localStorage.setItem(KEY, next); } catch (e) { /* nada */ }
  window.location.reload();
}

export const locale = () => LANGS[lang].locale;

export function $t(key, ...args) {
  const s = pack?.ui[key] ?? key;
  return args.length ? s.replace(/\{(\d)\}/g, (_, i) => { const v = args[i]; return v === null || v === undefined || v === false ? "" : v; }) : s;
}

// Palabras por su inglés: { hello: [significado, pronunciación, traducción de la frase] }. null = español.
export const wordPack = () => pack?.words || null;
export const tipsPack = () => pack?.tips || null;
// Gramática propia de cada idioma (artículos y contracciones).
export const grammar = () => pack?.grammar || null;
