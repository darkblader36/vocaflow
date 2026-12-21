// Persistencia local del progreso (localStorage). La clave lleva versión para poder migrar.
const KEY = "vocaflow.progress.v1";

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

export function clearProgress() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
}
