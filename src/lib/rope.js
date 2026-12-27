// Jalón de cuerda (en vivo, 2 vs 2; los lugares 0 y 1 son un equipo, 2 y 3 el otro). Cada quien contesta sus propias palabras:
// un acierto = un jalón; si los dos del equipo aciertan casi a la vez, el jalón es doble. Gana quien tire al otro equipo al agua
// o quien vaya ganando al acabarse el tiempo; si van iguales, el siguiente jalón decide.
// Un solo celular (la primera persona presente) lleva la cuerda; los demás mandan sus aciertos acumulados ({ h, f }).
export const MIN = 4, MAX = 4;
export const PULL = 8, TIME = 75000;
const LAST = 1200; // al acabarse el tiempo, espera por los jalones que vienen en camino
export const TOGETHER = 1600; // ms entre los dos aciertos para que cuente doble
export { newer } from "./raid.js";
export const size = (t) => t.pl.length;
export const isOver = (t) => !!t.end;
export const teamOf = (i) => (i < 2 ? "A" : "B");
export const mateOf = (i) => i ^ 1;
// r: por dónde va la cuerda (+ = gana A) · pt: lo que ha jalado cada equipo · pl: h jalones, d dobles, x se fue, l momento del último jalón sin pareja · ev: el último jalón
export const start = (g) => ({ g, e: 0, k: 0, u: 0, tl: TIME, z: 0, r: 0, pt: [0, 0], pl: Array.from({ length: 4 }, () => ({ h: 0, d: 0, x: 0, l: -1e5 })), ev: null, end: null });
export const newAct = (g) => ({ g, h: 0, f: 0 });

export function step(t, dt, acts, gone) {
  if (t.end) return false;
  let news = false;
  t.u += dt;
  const was = t.tl;
  t.tl = Math.max(0, t.tl - dt);
  if (was && !t.tl) news = true;
  t.z = t.tl ? 0 : t.z + dt;
  t.pl.forEach((x, i) => {
    if (!!x.x !== !!gone(i)) { x.x = x.x ? 0 : 1; news = true; } // se fue, o volvió
    const a = acts[i];
    if (!a || x.x) return;
    while (a.h > x.h && !t.end) {
      const m = t.pl[mateOf(i)], tied = !t.tl && !t.r; // iguales y sin tiempo: este jalón decide
      x.h += 1; x.l = t.u; news = true;
      let n = 1, two = 0;
      if (m.x) n = 2; // se quedó sin compañero: jala por los dos
      else if (t.u - m.l <= TOGETHER) { n = 2; two = 1; x.d += 1; m.d += 1; x.l = m.l = -1e5; }
      t.pt[i < 2 ? 0 : 1] += n;
      t.r = Math.max(-PULL, Math.min(PULL, t.r + (i < 2 ? n : -n)));
      t.ev = { i: (t.ev?.i || 0) + 1, by: i, n, two };
      if (Math.abs(t.r) >= PULL || tied) t.end = t.r > 0 ? "A" : "B";
    }
  });
  if (t.end) return true;
  const out = (a, b) => t.pl[a].x && t.pl[b].x;
  if (out(0, 1) || out(2, 3)) { t.end = out(0, 1) ? "B" : "A"; return true; }
  if (t.z >= LAST && t.r) { t.end = t.r > 0 ? "A" : "B"; return true; }
  return news;
}
// Marcador final: si un equipo se fue completo, no cuenta lo que llevaba.
export const scoreOf = (t) => { const [a, b] = t.pt, w = t.end === "A"; return { A: w ? Math.max(a, 1) : b > a ? a : 0, B: w ? (a > b ? b : 0) : Math.max(b, 1) }; };

export const BOT = { easy: [4300, 7800, 0.25], normal: [1650, 3350, 0.09], hard: [1250, 2400, 0.05] };
export const newBot = (t, i) => ({ g: t.g, h: t.pl[i].h, f: 0, at: 1200 });
export function botStep(a, t, i, level, dt, rnd = Math.random) {
  if (!t.tl && t.r) return; // ya se acabó el tiempo
  const [lo, hi, bad] = BOT[level];
  a.at -= dt;
  if (a.at > 0) return;
  a.at = lo + rnd() * (hi - lo);
  if (rnd() < bad) { a.f += 1; a.at += 1000; } else a.h += 1;
}

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
export const cleanAct = (a) => (a && int(a.g, 1e6) && int(a.h, 999) && int(a.f, 999) ? { g: a.g, h: a.h, f: a.f } : null);
export function clean(t) {
  if (!t || !Array.isArray(t.pl) || t.pl.length !== 4 || !int(t.g, 1e6) || !int(t.e, 1e6) || !int(t.k, 1e7) || !(t.u >= 0 && t.u < 1e8) || !(t.tl >= 0 && t.tl <= TIME) || !int(Math.abs(t.r), PULL) || !Array.isArray(t.pt) || t.pt.length !== 2 || !t.pt.every((v) => int(v, 9999))) return null;
  if (!t.pl.every((x) => x && int(x.h, 999) && int(x.d, 999) && int(x.x, 1) && typeof x.l === "number")) return null;
  const v = t.ev;
  if (v && !(int(v.i, 9999) && int(v.by, 3) && int(v.n, 2) && int(v.two, 1))) return null;
  return { g: t.g, e: t.e, k: t.k, u: t.u, tl: t.tl, z: Math.max(0, Number(t.z) || 0), r: t.r, pt: [...t.pt], pl: t.pl.map((x) => ({ h: x.h, d: x.d, x: x.x, l: x.l })), ev: v ? { i: v.i, by: v.by, n: v.n, two: v.two } : null, end: ["A", "B"].includes(t.end) ? t.end : null };
}
