// Hockey de burbuja en vivo (1 vs 1): la burbuja va y viene sobre la mesa. A quien le llega contesta el significado para devolverla;
// cada golpe la hace más rápida. Si llega a tu portería, gol del rival. Gana quien meta 5.
// Sin árbitro: el estado de la burbuja (ficha) solo lo cambia quien la va a recibir (h), así nunca hay dos versiones.
// Los dos ven la misma palabra, de las que ambos ya estudiaron (commonKicks en penalty.js).
export const GOALS = 5, QUESTIONS = 40;
const FIRST = 6000, FASTER = 0.8, MIN = 900; // ms para devolverla: la primera, por cada golpe, lo mínimo
export const SMASH = 0.4; // devolverla en el primer 40 % del camino, sin fallar = cañonazo (sale todavía más rápida)
const SMASH_X = 0.8, SLIP = 0.55; // al fallar una opción, la burbuja da un salto y queda este tanto del tiempo
export const GOAL_MS = 1800; // lo que se ve el gol antes de que salga otra

// k: paso · h: quién la recibe (0 = quien abrió la sala, 1 = el otro) · q: pregunta · n: golpes seguidos · p: por dónde va (0–1)
// l: ms que faltan desde p · x: opciones ya falladas · s: goles · b: cañonazos · ev: qué acaba de pasar
export const startPuck = (h) => ({ k: 0, h, q: 0, n: 0, p: 0, l: FIRST, x: [], s: [0, 0], b: [0, 0], ev: "start" });
export const isOver = (t) => t.s[0] >= GOALS || t.s[1] >= GOALS;
export const progress = (t, ms) => Math.min(1, t.p + (1 - t.p) * (ms / t.l));
const add = (l, i) => l.map((v, j) => (j === i ? v + 1 : v));

export function hitPuck(t, ms) {
  const smash = !t.x.length && progress(t, ms) <= SMASH, n = t.n + 1;
  return { ...t, k: t.k + 1, h: 1 - t.h, q: t.q + 1, n, p: 0, l: Math.max(MIN, Math.round(FIRST * FASTER ** n * (smash ? SMASH_X : 1))), x: [], b: smash ? add(t.b, t.h) : t.b, ev: smash ? "smash" : "hit" };
}
export function slipPuck(t, ms, i) {
  return { ...t, k: t.k + 1, p: 1 - (1 - progress(t, ms)) * SLIP, l: Math.max(1, Math.round((t.l - ms) * SLIP)), x: [...t.x, i], ev: "slip" };
}
// Gol: quien lo recibió saca, así que la siguiente va hacia quien anotó.
export const goalPuck = (t) => ({ ...t, k: t.k + 1, h: 1 - t.h, q: t.q + 1, n: 0, p: 0, l: FIRST, x: [], s: add(t.s, 1 - t.h), ev: "goal" });

// Burbu: cuánto tarda (ms) y qué tanto atina. Cuando la burbuja va más rápido que él, se le va.
export const BOT_PUCK = { easy: [1900, 5000, 0.78], normal: [1300, 3500, 0.88], hard: [850, 2350, 0.95] };
export function botPuck(level, rnd = Math.random) {
  const [min, max, acc] = BOT_PUCK[level];
  return { ms: Math.round(min + rnd() * (max - min)), ok: rnd() < acc };
}

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const two = (l, max) => Array.isArray(l) && l.length === 2 && l.every((v) => int(v, max));
export function cleanPuck(t) {
  if (!t || !int(t.k, 9999) || !int(t.h, 1) || !int(t.q, 9999) || !int(t.n, 999) || !(typeof t.p === "number" && t.p >= 0 && t.p <= 1) || !int(t.l, FIRST) || !t.l
    || !two(t.s, GOALS) || !two(t.b, 999) || !["start", "hit", "smash", "slip", "goal"].includes(t.ev)
    || !Array.isArray(t.x) || t.x.length > 3 || !t.x.every((v) => int(v, 3))) return null;
  return { k: t.k, h: t.h, q: t.q, n: t.n, p: t.p, l: t.l, x: [...t.x], s: [...t.s], b: [...t.b], ev: t.ev };
}
