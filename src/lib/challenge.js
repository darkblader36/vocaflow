// Reto por enlace (1 vs 1 por turnos, sin servidor).
// Quien reta juega 10 preguntas rápidas y manda un enlace. El reto viaja DENTRO del enlace
// (palabras, semilla, puntos y su Axo), así que el amigo recibe exactamente las mismas preguntas,
// en el mismo orden y con las mismas opciones. Al terminar puede responder con otro enlace.
import { WORDS, wordsInCategory, FREE_WORDS } from "../data/words";
import { regionForCat } from "../data/regions";
import { MORPHS } from "./axo";
import { itemById } from "../data/items";
import { isCloudId } from "./cloud";

export const CHALLENGE_SIZE = 10;
// Un reto sin contestar vence a los 5 días (se borra de "Mis retos" y el enlace ya no se puede jugar).
export const CHALLENGE_TTL_MS = 5 * 24 * 60 * 60 * 1000;
export const isExpired = (at, now = Date.now()) => !!at && now - at > CHALLENGE_TTL_MS;
export const QUESTION_MS = 10000; // el bono de rapidez se acaba a los 10 s
const BASE_POINTS = 100;
const MAX_BONUS = 50;

// Generador pseudoaleatorio con semilla (igual en todos los teléfonos).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffled = (list, rand) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

const byId = new Map(WORDS.map((w) => [w.id, w]));

// Preguntas del reto: tipo (escuchar / qué significa / cómo se dice) y 4 opciones de la misma categoría.
export function buildQuestions(wordIds, seed) {
  const rand = rng(seed);
  const kinds = ["listen", "meaning", "reverse"];
  return wordIds.map((id) => {
    const word = byId.get(id);
    const pool = wordsInCategory(word.cat).filter((w) => w.id !== id);
    const options = shuffled([word, ...shuffled(pool, rand).slice(0, 3)], rand);
    return { word, kind: kinds[Math.floor(rand() * kinds.length)], options };
  });
}

// Puntos de una respuesta: 100 por acertar + hasta 50 por rapidez (baja 5 por segundo).
// En "escuchar" el reloj da 1.5 s extra para oír el audio.
export function pointsFor(correct, ms, kind) {
  if (!correct) return 0;
  const grace = kind === "listen" ? 1500 : 600;
  const late = Math.max(0, ms - grace);
  return BASE_POINTS + Math.max(0, MAX_BONUS - Math.floor(late / 200));
}

// Palabras para un reto nuevo: las de una prueba, o al azar entre las que ya aprendió.
// Si aún sabe pocas, se usan las primeras palabras gratis.
export function pickWords(store, from) {
  const known = (from || WORDS).filter((w) => store.cards[w.id] && store.cards[w.id].stage !== "new");
  const base = known.length >= 5 ? known : FREE_WORDS.slice(0, 30);
  return shuffled(base, Math.random).slice(0, CHALLENGE_SIZE).map((w) => w.id);
}

// Palabras para una revancha: otras 10 de los mismos temas (así nadie se sabe las respuestas).
export function rematchWords(wordIds) {
  const cats = new Set(wordIds.map((id) => byId.get(id)?.cat));
  const pool = WORDS.filter((w) => cats.has(w.cat) && !wordIds.includes(w.id));
  const base = pool.length >= CHALLENGE_SIZE ? pool : WORDS.filter((w) => cats.has(w.cat));
  return shuffled(base, Math.random).slice(0, CHALLENGE_SIZE).map((w) => w.id);
}

// Nombre del tema del reto ("🍎 Comida" o "palabras variadas").
export function topicOf(wordIds) {
  const cats = new Set(wordIds.map((id) => byId.get(id)?.cat));
  if (cats.size !== 1) return "palabras variadas";
  const r = regionForCat([...cats][0]);
  return r ? `${r.category.icon} ${r.category.label}` : "palabras variadas";
}

// ----- Enlace -----
const toB64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

const cleanName = (n) => String(n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16) || "Tu amigo";
const cleanPlayer = (p) => p && typeof p === "object" ? {
  n: cleanName(p.n),
  m: MORPHS[p.m] ? p.m : "leucistico",
  a: Array.isArray(p.a) ? p.a.filter((id) => typeof id === "string" && itemById(id)).slice(0, 8) : [],
  p: Math.max(0, Math.min(1500, Math.round(Number(p.p) || 0))),
  c: Math.max(0, Math.min(CHALLENGE_SIZE, Math.round(Number(p.c) || 0))),
  q: Array.isArray(p.q) ? p.q.slice(0, CHALLENGE_SIZE).map((x) => Math.max(0, Math.min(150, Math.round(Number(x) || 0)))) : [],
} : null;

// Frases para volver a retar. El ganador presume; el perdedor pide revancha ("devolver la burbuja").
// En el enlace solo viaja su clave (nunca texto libre).
export const PHRASES = {
  w0: "¡Burbuja directa! ¿Quieres otra? 😎",
  w1: "Te gané, pero te dejo intentarlo otra vez 😜",
  w2: "¿Eso es todo? ¡Te reto de nuevo! 🫧",
  w3: "Repasa tus palabras y vuelve 😏",
  r0: "¡Vengo a devolverte la burbuja! 🫧",
  r1: "Esa fue de suerte. ¡Revancha! 😤",
  r2: "Ahora sí estoy listo. ¡Prepárate! 💪",
};
export const WIN_PHRASES = ["w0", "w1", "w2", "w3"];
export const REVENGE_PHRASES = ["r0", "r1", "r2"];

// Historial entre dos jugadores: [victorias de quien manda el enlace, victorias del otro, empates].
const cleanTally = (h) => (Array.isArray(h) && h.length === 3 ? h.map((x) => Math.max(0, Math.min(9999, Math.round(Number(x) || 0)))) : null);

// Jugador = { n: nombre, m: color de Axo, a: accesorios, p: puntos, c: aciertos, q: puntos por pregunta }
// h = historial desde el punto de vista de "from"; x = clave de frase (PHRASES).
// d = minuto en que se creó el reto (para que venza a los 5 días).
// i = id del reto en el servidor (si se pudo crear), para que el resultado del amigo llegue solo.
export function encodeChallenge({ seed, words, from, vs, h, x, at, i }) {
  const d = at ? Math.floor(at / 60000) : undefined;
  return toB64(JSON.stringify({ v: 1, s: seed, w: words, f: from, ...(vs ? { vs } : {}), ...(h ? { h } : {}), ...(x ? { x } : {}), ...(d ? { d } : {}), ...(isCloudId(i) ? { i } : {}) }));
}
// Para datos que llegan del servidor (mismas reglas que un enlace).
export const cleanPlayerData = (p) => cleanPlayer(p);

// Lee un reto de un enlace. Devuelve null si está mal formado (nunca confía en lo que trae).
export function decodeChallenge(code) {
  try {
    const d = JSON.parse(fromB64(code));
    if (!d || d.v !== 1 || !Number.isInteger(d.s) || !Array.isArray(d.w)) return null;
    const words = [...new Set(d.w)].filter((id) => Number.isInteger(id) && byId.has(id)).slice(0, CHALLENGE_SIZE);
    const from = cleanPlayer(d.f);
    if (words.length < 3 || !from) return null;
    const at = Number.isInteger(d.d) && d.d > 0 ? d.d * 60000 : null;
    return { seed: d.s >>> 0, words, from, vs: cleanPlayer(d.vs), h: cleanTally(d.h), x: PHRASES[d.x] ? d.x : null, at, i: isCloudId(d.i) ? d.i : null };
  } catch (e) { return null; }
}

export function challengeUrl(payload) {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?reto=${encodeChallenge(payload)}`;
}

// Reto que viene en la dirección (?reto=...). Lo quita de la barra para que no se repita al recargar.
export function readChallengeFromUrl() {
  try {
    const code = new URLSearchParams(window.location.search).get("reto");
    if (!code) return null;
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    return decodeChallenge(code);
  } catch (e) { return null; }
}

// Compartir: hoja de compartir del teléfono (WhatsApp, etc.) o, si no hay, copiar el enlace.
export async function shareLink(text, url) {
  try {
    if (navigator.share) { await navigator.share({ title: "Reto VocaFlow", text, url }); return "shared"; }
  } catch (e) {
    if (e?.name === "AbortError") return "cancel";
  }
  try { await navigator.clipboard.writeText(`${text} ${url}`); return "copied"; } catch (e) { return "fail"; }
}
