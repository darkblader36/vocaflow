// Número de jugador: "4358-k3x9q0zp". Los 4 dígitos se ven junto al nombre (Axozer#4358) y el código completo
// identifica al jugador en los retos: aunque cambie de nombre, sus amigos conservan el historial con él.
// Es uno por persona (igual en todos los cursos), nunca cambia y viaja con la copia de su cuenta.
const KEY = "vocaflow.player.v1";
const FULL = /^\d{4}-[a-z0-9]{8}$/;
let id = null;

function create() {
  const a = crypto.getRandomValues(new Uint32Array(9));
  return `${String(a[0] % 10000).padStart(4, "0")}-${Array.from(a.slice(1), (n) => (n % 36).toString(36)).join("")}`;
}
export function playerId() {
  if (id) return id;
  try { id = localStorage.getItem(KEY); } catch (e) { /* sin almacenamiento */ }
  if (!FULL.test(id || "")) { id = create(); try { localStorage.setItem(KEY, id); } catch (e) { /* nada */ } }
  return id;
}
// Al entrar a una cuenta guardada, este celular usa el número de esa cuenta.
export function adoptPlayerId(next) {
  if (!FULL.test(next || "")) return;
  id = next;
  try { localStorage.setItem(KEY, next); } catch (e) { /* nada */ }
}
// Lo que se acepta de un enlace o del servidor: el código completo, o solo los 4 dígitos (tabla del día).
export const cleanId = (u) => (typeof u === "string" && (FULL.test(u) || /^\d{4}$/.test(u)) ? u : null);
export const tagOf = (u) => (u ? `#${u.slice(0, 4)}` : "");
export const myTag = () => tagOf(playerId());
export const cleanAxoName = (n) => String(n || "").replace(/[#<>\u0000-\u001f]/g, "").trim().slice(0, 14);

// ----- Historial por amigo -----
// Clave de un rival en "rivals": su código o, en los de antes (sin código), su nombre en minúsculas.
const byName = (p) => String(p?.n || "").trim().toLowerCase();
export function rivalKey(rivals, p) {
  const u = p?.u && FULL.test(p.u) ? `#${p.u}` : null;
  const name = byName(p);
  if (u) return rivals[u] || !rivals[name] || rivals[name].u ? u : name;
  if (rivals[name]) return name;
  // Resultado viejo sin código: si solo hay un amigo con ese nombre, es él.
  const same = Object.keys(rivals).filter((k) => rivals[k].name?.trim().toLowerCase() === name);
  return same.length === 1 ? same[0] : name;
}
export const findRival = (rivals, p) => rivals[rivalKey(rivals, p)];
// Guarda el historial con un amigo. Si cambió de nombre, se actualiza y se recuerda el anterior (was).
export function putRival(rivals, p, extra) {
  const key = rivalKey(rivals, p), old = rivals[key] || {};
  const u = p.u && FULL.test(p.u) ? p.u : old.u;
  const out = { ...rivals };
  delete out[key];
  const renamed = old.name && old.name !== p.n;
  out[u ? `#${u}` : key] = { ...old, ...extra, name: p.n, m: p.m, a: p.a, ...(u ? { u } : {}), ...(renamed ? { was: old.name } : {}), at: Date.now() };
  return out;
}
