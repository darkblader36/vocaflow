// Burbuja caliente (3 a 5 jugadores, en vivo): quien tiene la burbuja contesta para pasarla a quien sigue. La mecha es secreta:
// a quien le truene queda fuera, y gana el último que quede.
//
// No hay árbitro: la burbuja es una "ficha" y solo la mueve quien la tiene (así el retraso de internet no perjudica a nadie).
// La ficha lleva todo el estado; cada movimiento le suma 1 a k y todos se quedan con la más nueva.
// { g: partida, k: movimiento, al: asientos vivos, out: eliminados en orden, h: quién la tiene, f: quién la tenía,
//   l: ms de mecha que le quedan, b: ms quemados en esta ronda, q: pregunta, x: opción elegida, ev: qué pasó, ps: pases de cada quien }
// ev: "start" | "ok" (la pasó) | "bad" (falló) | "pop" (tronó) | "gone" (se fue teniéndola)
export const MIN = 3, MAX = 5, QUESTIONS = 40;
export const BAD_MS = 1300; // fallar enseña la respuesta y quema esta mecha
// Lo que se ve antes de la siguiente pregunta, según lo que pasó.
export const DELAY = { start: 2500, ok: 520, bad: BAD_MS, pop: 3000, gone: 3000 };
export const LATE_MS = 5000; // si quien la tiene no da señales tanto después de acabarse la mecha, se le da por ido

const FUSE = { 5: [13000, 24000], 4: [12000, 22000], 3: [11000, 20000], 2: [10000, 18000] };
const fuse = (n) => { const [a, b] = FUSE[Math.min(5, Math.max(2, n))]; return Math.round(a + Math.random() * (b - a)); };
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const nextOf = (al, seat, n) => { for (let i = 1; i <= n; i++) { const s = (seat + i) % n; if (al.includes(s)) return s; } return al[0]; };

export function startToken(g, n) {
  const al = Array.from({ length: n }, (_, i) => i);
  return { g, k: 1, al, out: [], h: pick(al), f: -1, l: fuse(n), b: 0, q: 0, x: -1, ev: "start", ps: al.map(() => 0) };
}
export const isOver = (t) => t.al.length <= 1;
// Los que se fueron salen del círculo (siempre queda al menos uno).
function purge(t, gone, keep) {
  const left = t.al.filter((s) => s !== keep && gone(s)).slice(0, t.al.length - 1);
  return left.length ? { ...t, al: t.al.filter((s) => !left.includes(s)), out: [...t.out, ...left] } : t;
}
// Contestó la opción x a los ms.
export function answerToken(t, x, ms, right, gone) {
  const base = { ...t, k: t.k + 1, x, q: t.q + 1, f: t.h };
  if (!right) return { ...base, ev: "bad", l: Math.max(250, t.l - ms - BAD_MS), b: t.b + ms + BAD_MS };
  const p = purge(base, gone, t.h);
  return { ...p, ev: "ok", h: isOver(p) ? t.h : nextOf(p.al, t.h, t.ps.length), l: Math.max(250, t.l - ms), b: t.b + ms, ps: t.ps.map((v, i) => v + (i === t.h ? 1 : 0)) };
}
// Le tronó (o se fue teniéndola). Si ya no queda ninguna persona, los bots no siguen solos: se decide al azar.
export function popToken(t, gone, isBot, ev = "pop") {
  let p = purge({ ...t, k: t.k + 1, x: -1, q: t.q + 1, f: t.h, ev, al: t.al.filter((s) => s !== t.h), out: [...t.out, t.h] }, gone, null);
  if (p.al.every(isBot)) { const win = pick(p.al); p = { ...p, out: [...p.out, ...p.al.filter((s) => s !== win).sort(() => Math.random() - 0.5)], al: [win] }; }
  return { ...p, h: isOver(p) ? p.al[0] : nextOf(p.al, t.h, t.ps.length), l: fuse(p.al.length), b: 0 };
}
// ¿La ficha a es más nueva que b? Con el mismo k (alguien se quedó sin internet) gana siempre la misma en todos los celulares.
const EV = ["start", "ok", "bad", "pop", "gone"];
export const newer = (a, b) => !b || a.g > b.g || (a.g === b.g && (a.k > b.k || (a.k === b.k && (EV.indexOf(a.ev) - EV.indexOf(b.ev) || a.l - b.l) > 0)));
// Lugar de cada quien (0 = ganó).
export const placeOf = (t, seat) => { const i = t.out.indexOf(seat); return i < 0 ? 0 : t.ps.length - 1 - i; };

const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
export function cleanToken(t) {
  if (!t || !int(t.g, 999) || !int(t.k, 9999) || !Array.isArray(t.ps) || t.ps.length < MIN || t.ps.length > MAX || !EV.includes(t.ev)) return null;
  const n = t.ps.length, seat = (x) => int(x, n - 1);
  if (!Array.isArray(t.al) || !Array.isArray(t.out) || !t.al.length || !seat(t.h)) return null;
  const all = [...t.al, ...t.out];
  if (all.length !== n || !all.every(seat) || new Set(all).size !== n || !t.al.includes(t.h)) return null;
  if (!int(t.l, 60000) || !int(t.b, 600000) || !int(t.q, 9999) || !t.ps.every((x) => int(x, 999))) return null;
  return { g: t.g, k: t.k, al: [...t.al], out: [...t.out], h: t.h, f: seat(t.f) ? t.f : -1, l: t.l, b: t.b, q: t.q, x: int(t.x, 3) ? t.x : -1, ev: t.ev, ps: [...t.ps] };
}

// ----- Bots -----
export const BOT_HOT = { easy: [0.6, 2600, 5200], normal: [0.78, 1800, 3700], hard: [0.92, 1100, 2400] };
export function botMove(level, right) {
  const [acc, min, max] = BOT_HOT[level];
  return { x: Math.random() < acc ? right : (right + 1 + Math.floor(Math.random() * 3)) % 4, ms: Math.round(min + Math.random() * (max - min)) };
}
