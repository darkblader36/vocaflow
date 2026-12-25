// Persistencia local del progreso (localStorage). La clave lleva versión para poder migrar.
// Cada curso guarda lo suyo: el de inglés usa la clave original y el de español, otra.
import { teaches } from "./i18n";
const KEYS = { en: "vocaflow.progress.v1", es: "vocaflow.progress.es.v1" };
const KEY = KEYS[teaches()];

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

// La copia en la cuenta lleva los dos cursos: el actual arriba y el otro en "other".
const otherKey = teaches() === "en" ? KEYS.es : KEYS.en;
export function packSnapshot(data) {
  let other = null;
  try { other = JSON.parse(localStorage.getItem(otherKey) || "null"); } catch (e) { /* nada */ }
  if (other?.cards) other = { ...other, cards: Object.fromEntries(Object.entries(other.cards).filter(([, c]) => c.stage && c.stage !== "new")) };
  return { ...data, course: teaches(), ...(other ? { other } : {}) };
}
// Al revés: devuelve el curso actual (o null) y guarda el otro si este teléfono no lo tiene.
export function unpackSnapshot(data) {
  if (!data) return data;
  const { other, course = "en", ...main } = data;
  const [mine, rest] = course === teaches() ? [main, other] : [other, main];
  try { if (rest?.cards && !localStorage.getItem(otherKey)) localStorage.setItem(otherKey, JSON.stringify(rest)); } catch (e) { /* nada */ }
  return mine || null;
}

export function clearProgress() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
}
