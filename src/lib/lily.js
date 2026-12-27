// El último nenúfar (en vivo, 3 a 5 jugadores, todos contra todos). Sale una palabra y cada quien elige el nenúfar con su
// significado. Saltan todos a la vez, pero cabe uno menos de los que siguen: quien falla o llega al último cae al agua y
// pierde un flotador. Sin flotadores quedas fuera; gana el último. Si nadie atina, nadie pierde.
//
// Como en Jefe en equipo: un solo celular (la primera persona presente) lleva la partida con step(); los demás mandan lo suyo.
// Cada quien mide su propio tiempo desde que ve la palabra: un internet lento no perjudica.
export const MIN = 3, MAX = 5, QUESTIONS = 40;
export const LIMIT = 6000; // para elegir
export const GRACE = 3000; // espera por respuestas que vienen en camino (solo si falta alguien: quien no elige también avisa)
export const SHOW = 3500; // se ve el salto
export const livesFor = (n) => (n > 3 ? 2 : 3);
export { newer } from "./raid.js";
export const size = (t) => t.lv.length;
export const isOver = (t) => t.al.length <= 1;

// al: siguen · out: eliminados en orden · lv: flotadores · an: ya eligieron · jp: rondas que se salvó cada quien
// rs: cómo acabó la ronda { o: a qué nenúfar saltó cada quien (0 = correcto, 1–3 = otro, −1 = ninguno), stay, fall }
export const start = (g, n) => ({ g, e: 0, k: 0, q: 0, ph: "ask", u: 0, al: Array.from({ length: n }, (_, i) => i), out: [], lv: Array(n).fill(livesFor(n)), an: [], jp: Array(n).fill(0), rs: null });
export const newAct = (g) => ({ g, q: -1, o: -1, ms: 0 });

export function step(t, dt, acts, gone, { bot = () => false, rnd = Math.random } = {}) {
  if (isOver(t)) return false;
  let news = false;
  t.u += dt;
  const left = t.al.filter(gone).slice(0, t.al.length - 1);
  if (left.length) { t.al = t.al.filter((i) => !left.includes(i)); t.out = [...t.out, ...left]; left.forEach((i) => { t.lv[i] = 0; }); news = true; if (isOver(t)) return true; }
  if (t.ph === "ask") {
    const a = (i) => (acts[i]?.q === t.q ? acts[i] : null), an = t.al.filter(a);
    if (an.length !== t.an.length) { t.an = an; news = true; }
    if (an.length < t.al.length && t.u < LIMIT + GRACE) return news;
    const ok = an.filter((i) => a(i).o === 0).sort((x, y) => a(x).ms - a(y).ms), stay = ok.slice(0, t.al.length - 1);
    const fall = ok.length ? t.al.filter((i) => !stay.includes(i)) : [];
    t.rs = { o: t.lv.map((_, i) => (t.al.includes(i) && a(i) ? a(i).o : -1)), stay, fall };
    fall.forEach((i) => { t.lv[i] -= 1; });
    stay.forEach((i) => { t.jp[i] += 1; });
    // Si salen varios a la vez, queda mejor quien sí atinó (y entre iguales, el más rápido).
    const worst = (i) => (ok.includes(i) ? 0 : 1e6) + (a(i)?.ms ?? 1e5);
    const out = fall.filter((i) => t.lv[i] <= 0).sort((x, y) => worst(y) - worst(x));
    t.al = t.al.filter((i) => !out.includes(i)); t.out = [...t.out, ...out];
    t.ph = "show"; t.u = 0;
    return true;
  }
  if (t.u < SHOW) return news;
  if (t.al.every(bot)) { // ya no queda ninguna persona: los bots no siguen solos
    const l = [...t.al].sort((x, y) => t.lv[x] - t.lv[y] || rnd() - 0.5);
    t.out = [...t.out, ...l.slice(0, -1)]; t.al = l.slice(-1);
    return true;
  }
  t.q += 1; t.ph = "ask"; t.u = 0; t.an = []; t.rs = null;
  return true;
}
export const placeOf = (t, i) => { const k = t.out.indexOf(i); return k < 0 ? 0 : size(t) - 1 - k; };

export const BOT = { easy: [0.68, 2600, 5400], normal: [0.9, 1200, 2800], hard: [0.96, 850, 1900] };
export const newBot = (t) => ({ ...newAct(t.g), next: -1 });
export function botStep(a, t, i, level, dt, rnd = Math.random) {
  if (t.ph !== "ask" || !t.al.includes(i)) return;
  if (a.next !== t.q) { const [acc, lo, hi] = BOT[level]; a.next = t.q; a.at = Math.round(lo + rnd() * (hi - lo)); a.will = rnd() < acc ? 0 : 1 + Math.floor(rnd() * 3); }
  if (a.q !== t.q && t.u + dt >= a.at) { a.q = t.q; a.o = a.will; a.ms = a.at; }
}

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
export const cleanAct = (a) => (a && int(a.g, 1e6) && Number.isInteger(a.q) && a.q >= -1 && a.q < 1e4 && Number.isInteger(a.o) && a.o >= -1 && a.o <= 3 && int(a.ms, LIMIT) ? { g: a.g, q: a.q, o: a.o, ms: a.ms } : null);
export function clean(t) {
  if (!t || !Array.isArray(t.lv) || t.lv.length < MIN || t.lv.length > MAX) return null;
  const n = t.lv.length, set = (l) => Array.isArray(l) && l.length <= n && l.every((i) => int(i, n - 1)) && new Set(l).size === l.length;
  if (!int(t.g, 1e6) || !int(t.e, 1e6) || !int(t.k, 1e7) || !int(t.q, 1e4) || !["ask", "show"].includes(t.ph) || !(t.u >= 0 && t.u < 1e6)) return null;
  if (!set(t.al) || !set(t.out) || !set(t.an) || !t.al.length || t.al.length + t.out.length !== n || t.al.some((i) => t.out.includes(i)) || !t.lv.every((v) => int(v, 3)) || !Array.isArray(t.jp) || t.jp.length !== n || !t.jp.every((v) => int(v, 1e4))) return null;
  const r = t.rs;
  if (r && !(set(r.stay) && set(r.fall) && Array.isArray(r.o) && r.o.length === n && r.o.every((v) => Number.isInteger(v) && v >= -1 && v <= 3))) return null;
  if (t.ph === "show" && !r) return null;
  return { g: t.g, e: t.e, k: t.k, q: t.q, ph: t.ph, u: t.u, al: t.al, out: t.out, lv: t.lv, an: t.an, jp: t.jp, rs: r ? { o: r.o, stay: r.stay, fall: r.fall } : null };
}
