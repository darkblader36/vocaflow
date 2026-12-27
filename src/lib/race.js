// Carrera en el lago (en vivo, 2 a 5 jugadores): cada quien contesta sus propias palabras; un acierto empuja su bote.
// 3 aciertos seguidos = turbo; un fallo = remolino (el bote gira y se pierde un momento); quien va muy atrás recibe viento a favor.
// Cada celular lleva la cuenta de su propio bote y la manda completa ({ p: posición, s: racha, f: ms en que llegó });
// un solo celular (la primera persona presente) junta todo y decide cuándo termina.
export const MIN = 2, MAX = 5;
export const GOAL = 40, PUSH = 2, TURBO = 3, EVERY = 3, WIND = 1;
const BEHIND = 7; // a partir de aquí sopla el viento
const REST = 15000, GRACE = 900, FAR = 2000; // tras llegar el primero, los demás tienen 15 s · FAR: si falta una persona, su llegada puede venir en camino
export { newer } from "./raid.js";
export const size = (t) => t.pl.length;
export const isOver = (t) => !!t.rk;
export const start = (g, n) => ({ g, e: 0, k: 0, u: 0, w: -1, pl: Array.from({ length: n }, () => ({ p: 0, s: 0, f: 0, x: 0 })), rk: null });
export const newAct = (g) => ({ g, p: 0, s: 0, f: 0 });
export const windy = (t, i, p) => Math.max(...t.pl.map((x, k) => (k === i || x.x ? 0 : x.p))) - p >= BEHIND;
// Acertó: cuánto avanza. s = racha con este acierto.
export const push = (s, wind) => PUSH + (s % EVERY === 0 ? TURBO : 0) + (wind ? WIND : 0);
export function row(a, wind, ms) { const s = a.s + 1, p = Math.min(GOAL, a.p + push(s, wind)); return { ...a, s, p, f: p >= GOAL ? Math.max(1, Math.round(ms)) : 0 }; }

const rank = (t) => t.pl.map((_, i) => i).sort((a, b) => { const x = t.pl[a], y = t.pl[b]; return x.x - y.x || (x.f || 1e9) - (y.f || 1e9) || y.p - x.p || a - b; });
export function step(t, dt, acts, gone, { bot = () => false } = {}) {
  if (t.rk) return false;
  let news = false;
  t.u += dt;
  t.pl.forEach((x, i) => {
    if (!!x.x !== !!gone(i)) { x.x = x.x ? 0 : 1; news = true; } // se fue, o volvió
    const a = acts[i];
    if (!a || x.x) return;
    if (a.p > x.p || a.s !== x.s) { x.p = Math.max(x.p, a.p); x.s = a.s; news = true; }
    if (a.f && !x.f) { x.f = a.f; news = true; }
  });
  const on = t.pl.map((_, i) => i).filter((i) => !t.pl[i].x), going = on.filter((i) => !t.pl[i].f);
  // Termina: falta uno o ninguno, ya llegaron todas las personas, o se acabó la espera. Un momento más por si algo viene en camino.
  if (t.w < 0 && on.length > going.length) t.w = 0;
  if (t.w >= 0) {
    t.w += dt;
    const done = going.length <= 1 || going.every(bot);
    t.d = done ? (t.d || 0) + dt : 0;
    if (t.w >= REST || t.d >= (going.every(bot) ? GRACE : FAR)) { t.rk = rank(t); return true; }
  } else if (on.length <= 1) { t.rk = rank(t); return true; }
  return news;
}
export const placeOf = (t, i) => (t.rk || rank(t)).indexOf(i);

export const BOT = { easy: [4300, 7600, 0.25], normal: [1650, 3350, 0.09], hard: [1250, 2500, 0.05] };
export const newBot = (t, i) => ({ g: t.g, p: t.pl[i].p, s: t.pl[i].s, f: t.pl[i].f, at: 1200 });
export function botStep(a, t, i, level, dt, rnd = Math.random) {
  if (a.f) return;
  const [lo, hi, bad] = BOT[level];
  a.at -= dt;
  if (a.at > 0) return;
  a.at = lo + rnd() * (hi - lo);
  if (rnd() < bad) { a.s = 0; a.at += 1000; } else Object.assign(a, row(a, windy(t, i, a.p), t.u));
}

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
export const cleanAct = (a) => (a && int(a.g, 1e6) && int(a.p, GOAL) && int(a.s, 999) && int(a.f, 1e7) ? { g: a.g, p: a.p, s: a.s, f: a.f } : null);
export function clean(t) {
  if (!t || !Array.isArray(t.pl) || t.pl.length < MIN || t.pl.length > MAX || !int(t.g, 1e6) || !int(t.e, 1e6) || !int(t.k, 1e7) || !(t.u >= 0 && t.u < 1e8) || !(t.w >= -1 && t.w < 1e6)) return null;
  const n = t.pl.length;
  if (!t.pl.every((x) => x && int(x.p, GOAL) && int(x.s, 999) && int(x.f, 1e7) && int(x.x, 1))) return null;
  if (t.rk && !(Array.isArray(t.rk) && t.rk.length === n && new Set(t.rk).size === n && t.rk.every((i) => int(i, n - 1)))) return null;
  return { g: t.g, e: t.e, k: t.k, u: t.u, w: t.w, d: Number(t.d) || 0, pl: t.pl.map((x) => ({ p: x.p, s: x.s, f: x.f, x: x.x })), rk: t.rk ? [...t.rk] : null };
}
