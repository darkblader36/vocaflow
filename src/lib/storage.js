// Persistencia local del progreso (localStorage). La clave lleva versión para poder migrar.
// Cada curso (idioma que se sabe → idioma que se aprende) guarda lo suyo y empieza de cero.
// Español → inglés e inglés → español conservan las claves que ya usaban.
import { LANGS, lang, pickedLang } from "./i18n";
const keyFor = (l) => ({ es: "vocaflow.progress.v1", en: "vocaflow.progress.es.v1" })[l] || `vocaflow.progress.${l}.v1`;
const KEY = keyFor(lang);

// Antes todos los cursos de inglés compartían la clave de español → inglés. Si la app siguió siempre el idioma del
// teléfono (nunca se cambió a mano), ese progreso es de este curso: se pasa a su clave una sola vez.
try {
  const OLD = keyFor("es");
  if (lang !== "es" && LANGS[lang].teaches === "en" && !pickedLang && !localStorage.getItem(KEY) && localStorage.getItem(OLD)) {
    localStorage.setItem(KEY, localStorage.getItem(OLD));
    localStorage.removeItem(OLD);
  }
} catch (e) { /* sin almacenamiento */ }

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn("No se pudo leer el progreso guardado", e);
    return null;
  }
}

export function saveProgress(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("No se pudo guardar el progreso", e);
  }
}

// La copia en la cuenta lleva todos los cursos: el actual arriba (course = su clave) y los demás en "others".
// Las copias viejas solo tenían dos: course "en"/"es" era el idioma que se aprende y el otro curso iba en "other".
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
export function packSnapshot(data) {
  const others = {};
  for (const l of Object.keys(LANGS)) {
    const p = l === lang ? null : read(keyFor(l));
    if (p?.cards) others[l] = { ...p, cards: Object.fromEntries(Object.entries(p.cards).filter(([, c]) => c.stage && c.stage !== "new")) };
  }
  return { ...data, v: 2, course: lang, others };
}
// Al revés: devuelve el curso actual (o null) y guarda los demás si este teléfono no los tiene.
export function unpackSnapshot(data) {
  if (!data) return data;
  const { other, others, course, ...main } = data;
  const all = data.v === 2
    ? { ...others, [course]: main }
    : course === "es" ? { en: main, es: other } : { es: main, en: other };
  for (const [l, p] of Object.entries(all)) {
    try { if (l !== lang && LANGS[l] && p?.cards && !localStorage.getItem(keyFor(l))) localStorage.setItem(keyFor(l), JSON.stringify(p)); } catch (e) { /* nada */ }
  }
  return all[lang] || null;
}

export function clearProgress() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
}
