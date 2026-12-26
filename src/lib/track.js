// Medición anónima de uso: cuántas personas regresan, hasta dónde llegan y qué usan.
// Solo contadores por día con un número al azar de este celular: sin nombre, correo, cuenta ni lo que se escribe.
// Se guarda en el celular y se manda junto (supabase/009_medicion.sql). Sin internet o sin esa función, no pasa nada.
// Eventos nuevos: agregarlos también a la lista del 009.
import { cloudTrack } from "./cloud";
import { dayKey } from "./dates";
import { getSettings, onSettings } from "./sound";

const KEY = "vocaflow.stats.v1";
const MAX_DAYS = 7; // lo que no se pudo mandar en una semana se descarta
const SEND_MS = 5000;

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* nada */ } };
const newId = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

// Solo la app publicada: ni pruebas en la computadora ni robots. "mute" = celular del dueño.
const live = () => window.location.hostname.endsWith("github.io") && !navigator.webdriver;
const active = () => (live() || window.__vfTrack === true) && getSettings().stats !== false && !read().mute;

let timer = null;
export function track(event, detail = "") {
  if (!active()) return;
  const s = read();
  s.id ||= newId();
  s.days ||= {};
  const day = dayKey(), key = `${event}|${detail}`;
  s.days[day] ||= {};
  s.days[day][key] = (s.days[day][key] || 0) + 1;
  s.dirty = [...new Set([...(s.dirty || []), day])];
  write(s);
  clearTimeout(timer);
  timer = setTimeout(flush, SEND_MS);
}

// Manda los totales del día (no sumas): si un envío se repite, no se cuenta doble.
let sending = false;
export async function flush() {
  clearTimeout(timer);
  const s = read();
  if (sending || !active() || !s.dirty?.length) return;
  sending = true;
  try {
    const days = s.dirty.slice(-MAX_DAYS);
    const rows = days.flatMap((d) => Object.entries(s.days[d] || {}).map(([k, n]) => {
      const i = k.indexOf("|");
      return { d, e: k.slice(0, i), x: k.slice(i + 1), n };
    }));
    if ((await cloudTrack(s.id, rows)) !== true) return;
    const now = read(); // pudo cambiar mientras se mandaba
    const same = (d) => JSON.stringify(now.days?.[d]) === JSON.stringify(s.days[d]);
    now.dirty = (now.dirty || []).filter((d) => !days.includes(d) || !same(d));
    const today = dayKey();
    now.days = Object.fromEntries(Object.entries(now.days || {}).filter(([d]) => d === today || now.dirty.includes(d)));
    write(now);
  } finally { sending = false; }
}

export const statsId = () => read().id || null;
export const muteThisDevice = () => write({ id: read().id, mute: true });

// Al abrir la app: primera vez (persona nueva o que ya jugaba antes de medir), abrir y minutos de uso.
export function startTracking({ isNew, course }) {
  const open = () => { if (active() && !read().seen) { track(isNew ? "install" : "old"); write({ ...read(), seen: true }); } track("open", course); };
  open();
  let last = Date.now();
  const onVis = () => {
    if (document.visibilityState === "hidden") { last = Date.now(); flush(); } else if (Date.now() - last > 30 * 60000) open(); // volvió después de un rato
  };
  const tick = setInterval(() => { if (document.visibilityState === "visible") track("min"); }, 60000);
  const off = onSettings((x) => { if (x.stats === false) write({ id: read().id, seen: read().seen, mute: read().mute }); });
  document.addEventListener("visibilitychange", onVis);
  return () => { clearInterval(tick); off(); document.removeEventListener("visibilitychange", onVis); };
}
