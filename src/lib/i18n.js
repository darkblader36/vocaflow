// Idiomas de la app. El español es el idioma base: cada texto se escribe en español en el código, dentro de
// $t("texto", ...datos), y cada paquete de src/locales/<código>/ trae su traducción. {0}, {1}… son los datos.
// Si a un paquete le falta un texto, se ve en español (npm run i18n avisa cuáles faltan).
//
// El paquete se carga ANTES que la app (src/main.jsx), así que $t también sirve en constantes de módulo.
// Cambiar de idioma recarga la página. Cada idioma del usuario lleva su curso: "teaches" es el idioma que se aprende
// (inglés para todos, menos para quien habla inglés, que aprende español). speak / learn / course = textos del
// selector en ese idioma: "Hablo Español → Aprendo Inglés" (course = nombre del idioma que se aprende).
const KEY = "vocaflow.lang.v1";

export const LANGS = {
  es: { name: "Español", flag: "🇲🇽", locale: "es-MX", teaches: "en", speak: "Hablo", learn: "Aprendo", course: "Inglés", load: null },
  pt: { name: "Português", flag: "🇧🇷", locale: "pt-BR", teaches: "en", speak: "Eu falo", learn: "Aprendo", course: "Inglês", load: () => import("../locales/pt/index.js") },
  en: { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "es", speak: "I speak", learn: "I'm learning", course: "Spanish", load: () => import("../locales/en/index.js") },
  ja: { name: "日本語", flag: "🇯🇵", locale: "ja-JP", teaches: "en", speak: "話せる言語", learn: "学ぶ言語", course: "英語", load: () => import("../locales/ja/index.js") },
  ko: { name: "한국어", flag: "🇰🇷", locale: "ko-KR", teaches: "en", speak: "사용 언어", learn: "배울 언어", course: "영어", load: () => import("../locales/ko/index.js") },
  de: { name: "Deutsch", flag: "🇩🇪", locale: "de-DE", teaches: "en", speak: "Ich spreche", learn: "Ich lerne", course: "Englisch", load: () => import("../locales/de/index.js") },
  fr: { name: "Français", flag: "🇫🇷", locale: "fr-FR", teaches: "en", speak: "Je parle", learn: "J’apprends", course: "Anglais", load: () => import("../locales/fr/index.js") },
  it: { name: "Italiano", flag: "🇮🇹", locale: "it-IT", teaches: "en", speak: "Parlo", learn: "Imparo", course: "Inglese", load: () => import("../locales/it/index.js") },
  hi: { name: "हिन्दी", flag: "🇮🇳", locale: "hi-IN", teaches: "en", speak: "मेरी भाषा", learn: "सीख रहे हैं", course: "अंग्रेज़ी", load: () => import("../locales/hi/index.js") },
};

function detect() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS[saved]) return saved;
  } catch (e) { /* sin almacenamiento */ }
  const prefs = typeof navigator === "undefined" ? [] : navigator.languages || [navigator.language || ""];
  for (const p of prefs) {
    const l = p.toLowerCase().split("-")[0];
    // Quien ya aprendía inglés con el teléfono en inglés sigue en su curso (puede cambiarlo en Perfil).
    if (LANGS[l] && !(LANGS[l].teaches !== "en" && hasEnglishCourse())) return l;
  }
  return "es";
}

function hasEnglishCourse() {
  try { return !!JSON.parse(localStorage.getItem("vocaflow.progress.v1") || "null")?.onboarded; } catch (e) { return false; }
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

// Idioma que se aprende en este curso ("en" o "es").
export const teaches = () => LANGS[lang].teaches;
export const locale = () => LANGS[lang].locale;

export function $t(key, ...args) {
  const s = pack?.ui[key] ?? key;
  return args.length ? s.replace(/\{(\d)\}/g, (_, i) => { const v = args[i]; return v === null || v === undefined || v === false ? "" : v; }) : s;
}

// Palabras por su inglés: { hello: [significado, pronunciación, traducción de la frase] }. null = español.
// En el curso que enseña español: { hello: [palabra en español, pronunciación, artículo, significado si no es la clave, frase propia en español, en inglés] }.
// Título con letras separadas ("P R U E B A"). En devanagari los signos van pegados
// a su consonante: separarlos rompe la palabra, así que se deja igual.
export const spaced = (text) => (/[\u0900-\u097F]/.test(text) ? text : text.split("").join(" "));

export const wordPack = () => pack?.words || null;
// Trucos de Axo en el idioma que se aprende: { wave: [verbo, lo que dice] } (solo si no es inglés).
export const tricksPack = () => pack?.tricks || null;
export const tipsPack = () => pack?.tips || null;
// Gramática propia de cada idioma (artículos y contracciones).
export const grammar = () => pack?.grammar || null;
