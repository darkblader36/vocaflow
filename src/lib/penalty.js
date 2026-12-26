// Penales en vivo (1 vs 1): 5 tiros cada quien, alternados. Sale una palabra y las esquinas de la portería son significados.
// Los dos ven la MISMA palabra (aunque aprendan idiomas distintos: cada quien en el suyo) y corren a la misma esquina.
import { WORDS, FREE_WORDS, soundOf } from "../data/words";
import { buildQuestions, newSeed } from "./challenge";

export const SHOTS = 5;
export const KICKS = 20; // 10 normales + hasta 5 rondas de muerte súbita
export const AIM_MS = 6000; // tiempo para elegir
export const EDGE_MS = 150; // si llegan casi juntos, es gol: el portero tiene que ganar por esto
const FILL = FREE_WORDS.slice(0, 40);

const mix = (l) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// Palabras que en este idioma suenan igual que otra de su tema (mañana / mañana): tendrían dos esquinas correctas.
let twins = null;
const clear = (w) => {
  if (!twins) {
    const seen = new Map();
    twins = new Set();
    WORDS.forEach((x) => [`${x.cat}|${soundOf(x)}`, `${x.cat}|=${x.en}`].forEach((k) => { if (seen.has(k)) { twins.add(x.id); twins.add(seen.get(k)); } else seen.set(k, x.id); }));
  }
  return !twins.has(w.id);
};

// Lo que cada celular cuenta de sus palabras: w = las estudiadas (un bit por palabra), x = las de relleno que no le sirven.
export function myPool(store) {
  const bytes = new Uint8Array(Math.ceil((WORDS.length + 1) / 8));
  WORDS.forEach((w) => { const c = store.cards[w.id]; if (c && c.stage !== "new" && clear(w)) bytes[w.id >> 3] |= 1 << (w.id & 7); });
  return { w: btoa(String.fromCharCode(...bytes)).replace(/A+=*$/, ""), x: FILL.filter((w) => !clear(w)).map((w) => w.id) };
}
const readPool = (s) => {
  try {
    const b = atob(s.padEnd(Math.ceil(s.length / 4) * 4, "A"));
    return (id) => ((b.charCodeAt(id >> 3) || 0) >> (id & 7)) & 1;
  } catch (e) { return () => 0; }
};
// Las palabras de la partida: las que los dos ya estudiaron; si faltan, de las primeras gratis.
export const makeKicks = (mine, theirs) => commonKicks([mine, theirs], KICKS);
// Igual para cualquier número de jugadores: count preguntas [palabra, opciones].
export function commonKicks(pools, count) {
  const has = pools.map((p) => readPool(p.w)), bad = new Set(pools.flatMap((p) => p.x));
  const both = mix(WORDS.filter((w) => has.every((f) => f(w.id)))).slice(0, count);
  const fill = mix(FILL.filter((w) => !bad.has(w.id) && !both.includes(w))).slice(0, count - both.length);
  return buildQuestions(mix([...both, ...fill]).map((w) => w.id), newSeed()).map((q) => [q.word.id, q.options.map((o) => o.id)]);
}
const isId = (x) => Number.isInteger(x) && x >= 1 && x <= WORDS.length;
export const cleanKicks = (d, max = KICKS) => (Array.isArray(d) && d.length >= SHOTS * 2 && d.length <= max
  && d.every((k) => Array.isArray(k) && isId(k[0]) && Array.isArray(k[1]) && k[1].length === 4 && new Set(k[1]).size === 4 && k[1].every(isId) && k[1].includes(k[0]))
  ? d.map(([w, o]) => [w, [...o]]) : null);
export const cleanAnswers = (q) => (Array.isArray(q) ? q.slice(0, KICKS).map((x) => (Array.isArray(x)
  ? [Number.isInteger(x[0]) && x[0] >= 0 && x[0] < 4 ? x[0] : -1, Math.max(0, Math.min(AIM_MS, Math.round(Number(x[1]) || 0)))] : [-1, AIM_MS])) : []);
export const cleanPool = (d) => ({ w: typeof d.w === "string" && d.w.length < 1000 && /^[\w+/]*$/.test(d.w) ? d.w : "", x: (Array.isArray(d.x) ? d.x : []).filter(isId).slice(0, 40) });

export const goalAt = (kick) => kick[1].indexOf(kick[0]); // esquina correcta
// Un tiro: [esquina (-1 = no llegó), ms] del tirador y del portero → "goal" | "save" | "out".
export function kickResult(kick, shot, keep) {
  const g = goalAt(kick), stopped = keep[0] === g;
  if (shot[0] === g) return stopped && keep[1] + EDGE_MS <= shot[1] ? "save" : "goal";
  return shot[0] === -1 && stopped ? "save" : "out";
}
// Si con la primera respuesta ya se sabe el tiro, desde qué ms el otro ya no puede cambiarlo (null: todavía sí).
export function settled(kick, answer, isShooter) {
  const ok = answer[0] === goalAt(kick);
  if (isShooter) return ok ? answer[1] - EDGE_MS : 0;
  return ok ? answer[1] + EDGE_MS : null;
}

// Marcador a partir de las respuestas de los dos: cada celular lo calcula igual. first = yo tiro primero.
export function tally(kicks, mine, theirs, first, host) {
  const n = Math.min(mine.length, theirs.length, kicks.length);
  const out = { me: [], them: [], over: false, won: false };
  for (let i = 0; i < n && !out.over; i++) {
    const iShoot = (i % 2 === 0) === first;
    out[iShoot ? "me" : "them"].push(iShoot ? kickResult(kicks[i], mine[i], theirs[i]) : kickResult(kicks[i], theirs[i], mine[i]));
    const g = (l) => l.filter((x) => x === "goal").length;
    const diff = g(out.me) - g(out.them), done = i + 1;
    if (done < SHOTS * 2 ? diff > SHOTS - out.them.length || -diff > SHOTS - out.me.length : done % 2 === 0 && diff !== 0) { out.over = true; out.won = diff > 0; }
    else if (done === kicks.length) { // ni la muerte súbita decidió: más aciertos y luego menos tiempo
      const sum = (q) => q.slice(0, done).reduce((s, x, j) => s + (x[0] === goalAt(kicks[j]) ? 1e6 - x[1] : 0), 0);
      const d = sum(mine) - sum(theirs);
      out.over = true; out.won = d === 0 ? host : d > 0;
    }
  }
  const goals = (l) => l.filter((x) => x === "goal").length, saves = (l) => l.filter((x) => x === "save").length;
  return { ...out, goals: [goals(out.me), goals(out.them)], saves: [saves(out.them), saves(out.me)] };
}

// Burbu: qué tanto atina y en cuánto tiempo.
export const BOT_KICK = { easy: [0.6, 2800, 5400], normal: [0.78, 1900, 3800], hard: [0.92, 1200, 2700] };
export function botAnswer(level, kick) {
  const [acc, min, max] = BOT_KICK[level], g = goalAt(kick);
  return [Math.random() < acc ? g : (g + 1 + Math.floor(Math.random() * 3)) % 4, Math.round(min + Math.random() * (max - min))];
}
