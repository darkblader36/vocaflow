// Idiomas de la app. El español es el idioma base: cada texto se escribe en español en el código, dentro de
// $t("texto", ...datos), y cada paquete de src/locales/<código>/ trae su traducción. {0}, {1}… son los datos.
// Si a un paquete le falta un texto, se ve en español (npm run i18n avisa cuáles faltan).
//
// El paquete se carga ANTES que la app (src/main.jsx), así que $t también sirve en constantes de módulo.
// Cambiar de idioma recarga la página. Cada entrada de LANGS es un CURSO (idioma que se sabe → idioma que se aprende, "teaches")
// y guarda su progreso aparte (lib/storage.js). La clave es el idioma del usuario; si ese idioma ya tiene un curso, lleva
// también el que se aprende ("en" = inglés → español, "en-fr" = inglés → francés). speak / learn / course = textos del
// selector en ese idioma: "Hablo Español → Aprendo Inglés" (course = nombre del idioma que se aprende).
const KEY = "vocaflow.lang.v1";

export const LANGS = {
  es: { name: "Español", flag: "🇲🇽", locale: "es-MX", teaches: "en", speak: "Hablo", learn: "Aprendo", course: "Inglés", load: null },
  "es-fr": { name: "Español", flag: "🇲🇽", locale: "es-MX", teaches: "fr", speak: "Hablo", learn: "Aprendo", course: "Francés", load: () => import("../locales/es-fr/index.js") },
  pt: { name: "Português", flag: "🇧🇷", locale: "pt-BR", teaches: "en", speak: "Eu falo", learn: "Aprendo", course: "Inglês", load: () => import("../locales/pt/index.js") },
  "pt-es": { name: "Português", flag: "🇧🇷", locale: "pt-BR", teaches: "es", speak: "Eu falo", learn: "Aprendo", course: "Espanhol", load: () => import("../locales/pt-es/index.js") },
  en: { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "es", speak: "I speak", learn: "I'm learning", course: "Spanish", load: () => import("../locales/en/index.js") },
  "en-fr": { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "fr", speak: "I speak", learn: "I'm learning", course: "French", load: () => import("../locales/en-fr/index.js") },
  "en-de": { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "de", speak: "I speak", learn: "I'm learning", course: "German", load: () => import("../locales/en-de/index.js") },
  "en-ja": { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "ja", speak: "I speak", learn: "I'm learning", course: "Japanese", load: () => import("../locales/en-ja/index.js") },
  "en-it": { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "it", speak: "I speak", learn: "I'm learning", course: "Italian", load: () => import("../locales/en-it/index.js") },
  "en-ko": { name: "English", flag: "🇺🇸", locale: "en-US", teaches: "ko", speak: "I speak", learn: "I'm learning", course: "Korean", load: () => import("../locales/en-ko/index.js") },
  ja: { name: "日本語", flag: "🇯🇵", locale: "ja-JP", teaches: "en", speak: "話せる言語", learn: "学ぶ言語", course: "英語", load: () => import("../locales/ja/index.js") },
  "ja-ko": { name: "日本語", flag: "🇯🇵", locale: "ja-JP", teaches: "ko", speak: "話せる言語", learn: "学ぶ言語", course: "韓国語", load: () => import("../locales/ja-ko/index.js") },
  zh: { name: "中文", flag: "🇨🇳", locale: "zh-CN", teaches: "en", speak: "我会说", learn: "我要学", course: "英语", load: () => import("../locales/zh/index.js") },
  ko: { name: "한국어", flag: "🇰🇷", locale: "ko-KR", teaches: "en", speak: "사용 언어", learn: "배울 언어", course: "영어", load: () => import("../locales/ko/index.js") },
  de: { name: "Deutsch", flag: "🇩🇪", locale: "de-DE", teaches: "en", speak: "Ich spreche", learn: "Ich lerne", course: "Englisch", load: () => import("../locales/de/index.js") },
  fr: { name: "Français", flag: "🇫🇷", locale: "fr-FR", teaches: "en", speak: "Je parle", learn: "J’apprends", course: "Anglais", load: () => import("../locales/fr/index.js") },
  "fr-es": { name: "Français", flag: "🇫🇷", locale: "fr-FR", teaches: "es", speak: "Je parle", learn: "J’apprends", course: "Espagnol", load: () => import("../locales/fr-es/index.js") },
  it: { name: "Italiano", flag: "🇮🇹", locale: "it-IT", teaches: "en", speak: "Parlo", learn: "Imparo", course: "Inglese", load: () => import("../locales/it/index.js") },
  hi: { name: "हिन्दी", flag: "🇮🇳", locale: "hi-IN", teaches: "en", speak: "मेरी भाषा", learn: "सीख रहे हैं", course: "अंग्रेज़ी", load: () => import("../locales/hi/index.js") },
  id: { name: "Bahasa Indonesia", flag: "🇮🇩", locale: "id-ID", teaches: "en", speak: "Saya bisa", learn: "Saya belajar", course: "Bahasa Inggris", load: () => import("../locales/id/index.js") },
  vi: { name: "Tiếng Việt", flag: "🇻🇳", locale: "vi-VN", teaches: "en", speak: "Mình biết", learn: "Mình học", course: "Tiếng Anh", load: () => import("../locales/vi/index.js") },
};

export let pickedLang = false; // ¿el curso se eligió a mano (y no por el idioma del teléfono)?

function detect() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS[saved]) { pickedLang = true; return saved; }
  } catch (e) { /* sin almacenamiento */ }
  const base = detectPhone();
  const fromLink = linkCourse(base);
  if (!fromLink) return base;
  try { localStorage.setItem(KEY, fromLink); } catch (e) { /* sin almacenamiento */ }
  pickedLang = true;
  return fromLink;
}

// Alguien nuevo que abre el reto de un amigo empieza en el curso que enseña el mismo idioma (si existe para el suyo):
// quien aprende francés reta en francés. Quien ya usa la app se queda en su curso.
function linkCourse(base) {
  try {
    const code = new URLSearchParams(window.location.search).get("reto");
    if (!code) return null;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith("vocaflow.progress") && JSON.parse(localStorage.getItem(k) || "null")?.onboarded) return null;
    }
    const { l } = JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/")))));
    if (typeof l !== "string" || !Object.hasOwn(LANGS, l) || LANGS[l].teaches === LANGS[base].teaches) return null;
    return Object.keys(LANGS).find((k) => LANGS[k].name === LANGS[base].name && LANGS[k].teaches === LANGS[l].teaches) || null;
  } catch (e) { return null; }
}

function detectPhone() {
  const prefs = typeof navigator === "undefined" ? [] : navigator.languages || [navigator.language || ""];
  for (const p of prefs) {
    const l = p.toLowerCase().split("-")[0].replace(/^in$/, "id"); // "in" = código antiguo del indonesio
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
  document.documentElement.dataset.teaches = LANGS[lang].teaches; // letra japonesa en el curso de japonés (index.css)
}

export function setLang(next) {
  if (!LANGS[next] || next === lang) return;
  try { localStorage.setItem(KEY, next); } catch (e) { /* nada */ }
  window.location.reload();
}

// Idioma que se aprende en este curso ("en", "es", "fr"…).
export const teaches = () => LANGS[lang].teaches;
// Atributos de los textos coreanos en el curso para japoneses: que el renglón se corte entre palabras y no a media palabra.
export const target = () => (lang === "ja-ko" ? { lang: "ko" } : {});
export const locale = () => LANGS[lang].locale;
// Nombre de un idioma en el idioma del usuario ("japonés", "Japanese").
export function languageName(code) {
  try { return new Intl.DisplayNames([locale()], { type: "language" }).of(code); } catch (e) { return code.toUpperCase(); }
}

export function $t(key, ...args) {
  const s = pack?.ui[key] ?? key;
  return args.length ? s.replace(/\{(\d)\}/g, (_, i) => { const v = args[i]; return v === null || v === undefined || v === false ? "" : v; }) : s;
}

// Título con letras separadas ("P R U E B A"). En devanagari los signos van pegados
// a su consonante: separarlos rompe la palabra, así que se deja igual.
export const spaced = (text) => (/[\u0900-\u097F]/.test(text) ? text : text.split("").join(" "));

// Palabras por su inglés: { hello: [significado, pronunciación, traducción de la frase] }. null = español.
// En los cursos que no enseñan inglés: { hello: [palabra que se aprende, pronunciación, artículo, significado si no es la clave, frase propia, en inglés] }.
export const wordPack = () => pack?.words || null;
// Trucos de Axo en el idioma que se aprende: { wave: [verbo, lo que dice] } (solo si no es inglés).
export const tricksPack = () => pack?.tricks || null;
export const tipsPack = () => pack?.tips || null;
// Gramática propia de cada idioma (artículos y contracciones).
export const grammar = () => pack?.grammar || null;
