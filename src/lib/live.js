// Conexión en vivo entre celulares (Supabase Realtime, sin librerías): canales de mensajes, nada se guarda en el servidor.
// joinChannel(nombre, alRecibir) → { send, leave }. Una sola conexión para toda la app; se abre con el primer canal
// y se cierra con el último. Si se cae (en iPhone, al cambiar de app) se vuelve a conectar sola.
// Los mensajes se pueden perder: quien use esto manda su estado completo cada tanto, no cambios sueltos.
import { CLOUD_URL, CLOUD_KEY } from "./cloud";

const URL_WS = () => `${CLOUD_URL.replace("https", "wss")}/realtime/v1/websocket?vsn=1.0.0&apikey=${CLOUD_KEY}`;
const URL_SEND = () => `${CLOUD_URL}/realtime/v1/api/broadcast`;
const BEAT_MS = 20000;
const channels = new Map(); // nombre → { fn, on, ref }
const watchers = new Set();
let ws = null, ref = 0, beat = null, retry = null, tries = 0, unanswered = 0;

const push = (topic, event, payload, join) => {
  if (ws?.readyState !== 1) return false;
  ref += 1;
  ws.send(JSON.stringify({ topic, event, payload, ref: String(ref), ...(join ? { join_ref: join } : {}) }));
  return true;
};
export const isLive = (name) => !!channels.get(name)?.on;
const changed = () => watchers.forEach((f) => f());
export const onLive = (f) => { watchers.add(f); return () => watchers.delete(f); };

function joinNow(name) {
  const ch = channels.get(name);
  if (!ch || ws?.readyState !== 1) return;
  ch.ref = String(ref + 1);
  push(`realtime:${name}`, "phx_join", { config: { broadcast: { self: false, ack: false }, presence: { key: "" } } }, ch.ref);
}
function drop() {
  const old = ws;
  ws = null;
  clearInterval(beat);
  if (old) { old.onclose = old.onmessage = old.onopen = old.onerror = null; try { old.close(); } catch (e) { /* ya cerrada */ } }
  channels.forEach((ch) => { ch.on = false; });
  changed();
}
function lost() {
  drop();
  clearTimeout(retry);
  if (!channels.size) return;
  tries += 1;
  retry = setTimeout(connect, Math.min(8000, 400 * 2 ** Math.min(tries, 5)));
}
function connect() {
  clearTimeout(retry);
  if (ws || !channels.size) return;
  try { ws = new WebSocket(URL_WS()); } catch (e) { lost(); return; }
  const opening = setTimeout(() => ws?.readyState === 0 && lost(), 8000);
  ws.onopen = () => {
    clearTimeout(opening);
    unanswered = 0;
    channels.forEach((_, name) => joinNow(name));
    beat = setInterval(() => {
      if (unanswered >= 2) { lost(); return; } // la conexión quedó muerta sin avisar
      unanswered += 1;
      push("phoenix", "heartbeat", {});
    }, BEAT_MS);
  };
  ws.onclose = ws.onerror = () => { clearTimeout(opening); lost(); };
  ws.onmessage = (m) => {
    let d;
    try { d = JSON.parse(m.data); } catch (e) { return; }
    unanswered = 0;
    const name = String(d.topic || "").replace(/^realtime:/, "");
    const ch = channels.get(name);
    if (!ch) return;
    if (d.event === "phx_reply" && d.ref === ch.ref) {
      if (d.payload?.status === "ok") { tries = 0; ch.on = true; changed(); } else setTimeout(() => joinNow(name), 3000);
    } else if (d.event === "phx_close" || d.event === "phx_error") {
      if (ch.on) { ch.on = false; changed(); setTimeout(() => joinNow(name), 1000); }
    } else if (d.event === "broadcast" && d.payload?.payload && typeof d.payload.payload === "object") ch.fn(d.payload.event, d.payload.payload);
  };
}

export function joinChannel(name, fn) {
  channels.set(name, { fn, on: false });
  if (ws?.readyState === 1) joinNow(name); else { tries = 0; connect(); }
  return {
    send: (event, payload) => isLive(name) && push(`realtime:${name}`, "broadcast", { type: "broadcast", event, payload }, channels.get(name).ref),
    leave: () => {
      if (channels.get(name)?.fn !== fn) return;
      push(`realtime:${name}`, "phx_leave", {});
      channels.delete(name);
      if (!channels.size) { clearTimeout(retry); setTimeout(() => !channels.size && drop(), 300); }
    },
  };
}
// Al volver a la app no se espera el siguiente intento.
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && channels.size && ws?.readyState !== 1) { drop(); tries = 0; connect(); }
});

// Mandar mensajes a canales ajenos sin entrar en ellos (avisar a un amigo).
export function sendTo(messages) {
  return fetch(URL_SEND(), {
    method: "POST", headers: { apikey: CLOUD_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.map(([topic, event, payload]) => ({ topic, event, payload })) }),
  }).then((r) => r.ok, () => false);
}
