// Reto por enlace (1 vs 1 por turnos, sin servidor).
// Quien reta juega 10 preguntas rápidas y manda un enlace. El reto viaja DENTRO del enlace
// (palabras, semilla, puntos y su Axo), así que el amigo recibe exactamente las mismas preguntas,
// en el mismo orden y con las mismas opciones. Al terminar puede responder con otro enlace.
import { WORDS, FREE_WORDS, soundOf } from "../data/words";
import { regionForCat, CHAPTERS } from "../data/regions";
import { MORPHS } from "./axo";
import { itemById } from "../data/items";
import { isCloudId } from "./cloud";
import { cleanId } from "./player";
import { $t, lang, LANGS } from "./i18n";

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
// list = palabras del curso en que se juega (lib/course.js).
export function buildQuestions(wordIds, seed, list = WORDS) {
  const rand = rng(seed);
  const kinds = ["listen", "meaning", "reverse"];
  return wordIds.map((id) => {
    const word = list[byId.get(id).id - 1];
    const pool = list.filter((w) => w.cat === word.cat && w.id !== id);
    // En español hay palabras iguales con otro significado (mañana): nunca dos en la misma pregunta.
    const others = shuffled(pool, rand).filter((w, i, a) => w.en !== word.en && soundOf(w) !== soundOf(word) && !(w.roma && (w.roma === word.roma || a.findIndex((x) => x.roma === w.roma) !== i)) && a.findIndex((x) => x.en === w.en) === i).slice(0, 3);
    const options = shuffled([word, ...others], rand);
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

// Palabras que salieron en retos recientes: se evitan para que no se sientan siempre las mismas.
const RECENT_KEY = "vocaflow.recentwords.v1";
const RECENT_MAX = 120;
const getRecent = () => { try { return new Set(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]")); } catch (e) { return new Set(); } };
export function rememberWords(ids) {
  try {
    const old = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter((id) => !ids.includes(id));
    localStorage.setItem(RECENT_KEY, JSON.stringify([...ids, ...old].slice(0, RECENT_MAX)));
  } catch (e) { /* nada */ }
}
// Toma n palabras al azar de la lista, prefiriendo las que no salieron hace poco.
function pickFresh(list, n) {
  const recent = getRecent();
  const fresh = list.filter((w) => !recent.has(w.id));
  const base = fresh.length >= n ? fresh : list;
  return shuffled(base, Math.random).slice(0, n);
}

// Palabras para un reto nuevo: las de una prueba, o al azar entre las que ya aprendió.
// Siempre son 10: si aún sabe menos, se completan con las primeras palabras gratis (o del mismo tema).
export function pickWords(store, from) {
  const known = (from || WORDS).filter((w) => store.cards[w.id] && store.cards[w.id].stage !== "new");
  const extra = shuffled((from || FREE_WORDS.slice(0, 30)).filter((w) => !known.includes(w)), Math.random);
  const base = known.length >= CHALLENGE_SIZE ? known : [...known, ...extra.slice(0, CHALLENGE_SIZE - known.length)];
  const ids = pickFresh(base, CHALLENGE_SIZE).map((w) => w.id);
  rememberWords(ids);
  return ids;
}

// ----- Retos de grupo (premium): 2 vs 2 y batalla de 5 -----
export const GROUP_KINDS = {
  team: { label: "2 vs 2", size: 4, icon: "🤝" },
  trio: { label: $t("Batalla de 3"), size: 3, icon: "🎯" },
  group: { label: $t("Batalla de 5"), size: 5, icon: "🏆" },
};
export const GROUP_DEADLINE_MS = 24 * 60 * 60 * 1000; // se juega en 24 h
// Preguntas variadas: 7 de las 390 palabras gratis (todos los temas) y 3 "premium" de los capítulos 2 a 4,
// que se marcan con ⭐ para que los jugadores gratis prueben lo que trae Premium sin que sea imposible.
let groupPools = null;
export function pickGroupWords() {
  if (!groupPools) {
    groupPools = {
      free: FREE_WORDS,
      premium: WORDS.filter((w) => !w.free && [2, 3, 4].includes(regionForCat(w.cat)?.chapter)),
    };
  }
  const picked = [...pickFresh(groupPools.free, 7), ...pickFresh(groupPools.premium, 3)];
  const ids = shuffled(picked, Math.random).map((w) => w.id);
  rememberWords(ids);
  return ids;
}

// ----- Reto del día: las mismas 10 palabras para todos (salen de la fecha) -----
export const DAILY_XP = 20;
// Cada idioma que se aprende tiene su reto y su tabla (t = "en", "fr"…).
export function dailySeed(day, t) {
  let h = 2166136261;
  for (const ch of `vocaflow-${day}${t === "en" ? "" : `-${t}`}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
export function dailyWords(day, t) {
  const free = FREE_WORDS;
  const premium = WORDS.filter((w) => !w.free && [2, 3, 4].includes(regionForCat(w.cat)?.chapter));
  const rand = rng(dailySeed(day, t));
  return shuffled([...shuffled(free, rand).slice(0, 7), ...shuffled(premium, rand).slice(0, 3)], rand).map((w) => w.id);
}

// Jugadores de un reto de grupo a partir de los resultados del servidor (en orden de llegada).
// En 2 vs 2 cada equipo tiene máximo 2; en la batalla, máximo 5. Los que lleguen tarde no cuentan.
export function groupPlayers(kind, results) {
  const size = GROUP_KINDS[kind]?.size || 5;
  const out = [], perTeam = { A: 0, B: 0 };
  for (const r of results) {
    const p = cleanPlayer(r.result);
    if (!p) continue;
    const t = kind === "team" ? (r.result?.t === "B" ? "B" : "A") : null;
    if (t) { if (perTeam[t] >= 2) continue; perTeam[t]++; }
    out.push({ ...p, t, me: !!r.player_is_me });
    if (out.length >= size) break;
  }
  return out;
}
// Estado de un reto de grupo guardado: "ready" (ya se puede ver quién ganó), "open" (esperando jugadores)
// o "empty" (se acabaron las 24 h sin rivales suficientes).
export function groupStatus(g, now = Date.now()) {
  const size = GROUP_KINDS[g.kind]?.size || 5;
  const players = g.players || [];
  const expired = now > (g.at || now) + GROUP_DEADLINE_MS;
  const enough = g.kind === "team" ? players.some((p) => p.t === "A") && players.some((p) => p.t === "B") : players.length >= 2;
  if (enough && (players.length >= size || expired)) return "ready";
  return expired ? "empty" : "open";
}
// Enlace de invitación a un reto de grupo (tm = equipo al que se invita, en 2 vs 2).
export function groupInviteUrl(id, g, tm) {
  return challengeUrl({ seed: g.seed, words: g.words, from: g.from, i: id, k: g.kind, tm: g.kind === "team" ? tm : undefined, at: g.at, l: g.l });
}
export function groupInviteText(g, tm, myTeam) {
  const who = g.from?.n || $t("Tu amigo");
  if (g.kind === "team") {
    return tm === myTeam
      ? $t("🤝 ¡Únete a mi equipo en un 2 vs 2 de VocaFlow! 10 preguntas y el equipo que pierda se lleva una burbuja gigante 🫧 (24 h para jugar).")
      : $t("🤝 ¡Te reto a un 2 vs 2 en VocaFlow con el equipo de {0}! El equipo que pierda se lleva una burbuja gigante 🫧 (24 h para jugar).", who);
  }
  const k = GROUP_KINDS[g.kind] || GROUP_KINDS.group;
  return $t("{0} ¡{1} en VocaFlow! {2} te invita: 10 preguntas y el último lugar recibe la burbuja 🫧. Tienes 24 h.", k.icon, k.label, who);
}

// Ranking (más puntos, luego más aciertos).
// rk = lugar ya decidido (juegos donde gana quien aguanta más, no quien suma más).
export const rankPlayers = (players) => [...players].sort((a, b) => (a.rk ?? 0) - (b.rk ?? 0) || b.p - a.p || b.c - a.c);
// Puntaje de equipo = promedio de sus jugadores (justo aunque un equipo tenga 1 solo).
export function teamScores(players) {
  if (players[0]?.ts) return players[0].ts; // jalón de cuerda: ya viene el marcador
  const avg = (t) => { const xs = players.filter((p) => p.t === t); return xs.length ? Math.round(xs.reduce((a, p) => a + p.p, 0) / xs.length) : 0; };
  return { A: avg("A"), B: avg("B") };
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
  if (cats.size !== 1) return $t("palabras variadas");
  const r = regionForCat([...cats][0]);
  return r ? `${r.category.icon} ${r.category.label}` : $t("palabras variadas");
}

// Bandera del idioma que se aprende en un curso.
export const FLAG = { en: "🇺🇸", es: "🇲🇽", fr: "🇫🇷", de: "🇩🇪", ja: "🇯🇵", it: "🇮🇹", ko: "🇰🇷" };

// ----- Partida a medias -----
// Las respuestas ya dadas se guardan: salir con la ✕ (o recargar) y volver a entrar sigue donde iba,
// así nadie repite preguntas que ya vio para sacar más puntos.
const RUNS_KEY = "vocaflow.runs.v1";
const readRuns = () => { try { return JSON.parse(localStorage.getItem(RUNS_KEY) || "{}") || {}; } catch (e) { return {}; } };
export function loadRun(key, course = lang) {
  const s = key && readRuns()[`${course}:${key}`]?.s;
  return Array.isArray(s) ? s.map(Number) : [];
}
// ¿Ya había visto la pregunta que sigue? Entonces, al volver, esa ya no da puntos por rapidez.
export const sawNext = (key, course = lang) => { const r = key && readRuns()[`${course}:${key}`]; return !!r && Array.isArray(r.s) && r.v === r.s.length; };
export function saveRun(key, scores, course = lang, seen) { // scores = null: terminó; seen = número de la última pregunta vista
  if (!key) return;
  try {
    const all = readRuns(), k = `${course}:${key}`;
    delete all[k];
    if (scores) all[k] = { s: scores, v: seen, at: Date.now() };
    localStorage.setItem(RUNS_KEY, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-12))));
  } catch (e) { /* sin almacenamiento */ }
}

// ----- Enlace -----
const toB64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

const cleanName = (n) => String(n || "").replace(/[\u0000-\u001f<>#]/g, "").trim().slice(0, 16) || $t("Tu amigo");
const isCourse = (l) => typeof l === "string" && Object.hasOwn(LANGS, l);
const cleanPlayer = (p) => p && typeof p === "object" ? {
  n: cleanName(p.n),
  m: MORPHS[p.m] ? p.m : "leucistico",
  a: Array.isArray(p.a) ? p.a.filter((id) => typeof id === "string" && itemById(id)).slice(0, 8) : [],
  p: Math.max(0, Math.min(1500, Math.round(Number(p.p) || 0))),
  c: Math.max(0, Math.min(CHALLENGE_SIZE, Math.round(Number(p.c) || 0))),
  q: Array.isArray(p.q) ? p.q.slice(0, CHALLENGE_SIZE).map((x) => Math.max(0, Math.min(150, Math.round(Number(x) || 0)))) : [],
  b: skinDef(p.b, true) ? p.b : "classic",
  ...(isCourse(p.l) ? { l: p.l } : {}), // curso en el que jugó
  ...(cleanId(p.u) ? { u: p.u } : {}), // código del jugador (lib/player.js)
} : null;

// ----- Burbujas especiales (se desbloquean ganando retos contra amigos; los rivales ven la tuya) -----
export const BUBBLE_SKINS = {
  classic: { name: $t("Clásica"), wins: 0, fill: ["#E9F8FF", "#9FDCFF", "#7FC8FF"], rim: ["#FF9AD5", "#8FE8FF", "#FFF19A", "#B39CFF"], glow: "rgba(143,232,255,.55)" },
  candy: { name: $t("Chicle"), wins: 3, fill: ["#FFE6F3", "#FFB3D9", "#FF7EB6"], rim: ["#FF7EB6", "#FFC1E0", "#FF4F9A", "#FFD6EA"], glow: "rgba(255,126,182,.6)" },
  fire: { name: $t("Fuego"), wins: 10, fill: ["#FFF1D6", "#FFB15C", "#FF6A2B"], rim: ["#FF3D1F", "#FFB21F", "#FFE45C", "#FF6A2B"], glow: "rgba(255,120,40,.7)" },
  rainbow: { name: $t("Arcoíris"), wins: 20, fill: ["#F4F0FF", "#C9E8FF", "#FFD6F0"], rim: ["#FF5C5C", "#FFC93D", "#4FD18B", "#5BA8FF", "#B77BFF"], glow: "rgba(200,170,255,.65)" },
  galaxy: { name: $t("Galaxia"), wins: 35, fill: ["#6B5BD6", "#3A2A8F", "#1E1450"], rim: ["#8F7BFF", "#4FD1FF", "#FF8FE0", "#8F7BFF"], glow: "rgba(130,110,255,.75)", stars: true },
  gold: { name: $t("Oro"), wins: 50, fill: ["#FFF6D6", "#FFD866", "#E8A91E"], rim: ["#FFE27A", "#C9901E", "#FFF3B0", "#E8A91E"], glow: "rgba(255,200,60,.75)" },
};
// Burbujas de capítulo: una por cada capítulo del lago (id "c:<número>"), con el emoji de su jefe y su color.
// Se ganan al vencer el examen final de ese capítulo.
const CHAPTER_COLORS = ["#3FD0A8", "#4F8EF7", "#FF9548", "#26B5A8", "#A46BE8", "#F2A93B", "#22C3D6", "#E8C547", "#8FB8E8", "#F2637E", "#34C48B", "#C08A4E", "#3FAEE8", "#8C7BFF", "#DDEBFF"];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const chapterSkinCache = {};
// Definición de una burbuja por id (las de victorias o las de capítulo). quiet: solo saber si existe.
export function skinDef(id, quiet = false) {
  if (BUBBLE_SKINS[id]) return BUBBLE_SKINS[id];
  if (typeof id !== "string" || !id.startsWith("c:")) return null;
  if (chapterSkinCache[id]) return chapterSkinCache[id];
  const ch = CHAPTERS.find((c) => String(c.id) === id.slice(2));
  if (!ch) return null;
  if (quiet) return true;
  const c = CHAPTER_COLORS[(ch.id - 1) % CHAPTER_COLORS.length];
  return (chapterSkinCache[id] = { name: ch.boss.name, chapter: ch.id, emoji: ch.boss.emoji, fill: ["#F6FCFF", c, c], rim: [c, "#FFFFFF", c, "#FFE9A8"], glow: rgba(c, 0.6) });
}
export const CHAPTER_SKIN_IDS = CHAPTERS.map((c) => `c:${c.id}`);
// ¿Ya tiene esta burbuja? Victorias contra amigos (las especiales) o examen final del capítulo vencido.
export function skinUnlocked(id, { wins = 0, chapterExams = {} } = {}) {
  if (BUBBLE_SKINS[id]) return BUBBLE_SKINS[id].wins <= wins;
  if (typeof id === "string" && id.startsWith("c:")) return !!chapterExams[id.slice(2)]?.passed;
  return false;
}

// ----- Títulos de retador (por victorias contra amigos) -----
export const CHALLENGE_TITLES = [
  [0, $t("Renacuajo de la burbuja")], [3, $t("Lanzaburbujas")], [10, $t("Capitán de las burbujas")], [25, $t("Maestro del ¡PLOP!")], [50, $t("Leyenda del lago")],
];
export function titleFor(wins) {
  let t = CHALLENGE_TITLES[0][1], next = null;
  for (const [n, name] of CHALLENGE_TITLES) { if (wins >= n) t = name; else { next = { n, name }; break; } }
  return { title: t, next };
}

// ----- Logros de retos (medallas; solo estéticos) -----
export const BADGES = [
  { id: "first_win", emoji: "🫧", name: $t("Primera burbuja"), text: $t("Gana tu primer reto contra un amigo.") },
  { id: "streak3", emoji: "🔥", name: $t("En racha"), text: $t("Gana 3 retos seguidos contra amigos.") },
  { id: "streak5", emoji: "⚡", name: $t("Imparable"), text: $t("Gana 5 retos seguidos contra amigos.") },
  { id: "perfect", emoji: "💯", name: $t("Perfecto"), text: $t("Contesta las 10 bien en un reto.") },
  { id: "speed", emoji: "🚀", name: $t("Rayo"), text: $t("Haz 1300 puntos o más en un reto.") },
  { id: "bot_hard", emoji: "🤖", name: $t("Domador de Burbu"), text: $t("Gánale a Burbu en Difícil.") },
  { id: "team_win", emoji: "🤝", name: $t("Buen equipo"), text: $t("Gana un 2 vs 2.") },
  { id: "group_win", emoji: "👑", name: $t("Rey del lago"), text: $t("Queda en 1.er lugar en una batalla de 3 o de 5.") },
  { id: "daily_top3", emoji: "🌅", name: $t("Podio del día"), text: $t("Queda entre los 3 mejores del reto del día.") },
  { id: "daily_streak7", emoji: "📅", name: $t("Constante"), text: $t("Juega el reto del día 7 días seguidos.") },
  { id: "raid15", emoji: "🏆", name: $t("Leyenda de los 15"), text: $t("Vence a los 15 jefes en equipo con un amigo.") },
];
export const badgeById = (id) => BADGES.find((b) => b.id === id);
// Logros que da un resultado (los nuevos se filtran después contra los que ya tiene).
export function badgesFor({ me, won, mode, bot, place, total, kind, streak, dailyRank, dailyStreak }) {
  const out = [];
  if (me?.c >= 10) out.push("perfect");
  if (me?.p >= 1300) out.push("speed");
  if (bot === "hard" && won) out.push("bot_hard");
  if (mode === "friend" && won) { out.push("first_win"); if (streak >= 3) out.push("streak3"); if (streak >= 5) out.push("streak5"); }
  if (kind === "team" && won) out.push("team_win");
  if ((kind === "trio" || kind === "group") && place === 0 && total >= 3) out.push("group_win");
  if (dailyRank && dailyRank <= 3) out.push("daily_top3");
  if (dailyStreak >= 7) out.push("daily_streak7");
  return out;
}

// ----- Burbu: ajolote robot para entrenar (sin amigos, sin servidor) -----
export const BOT_LEVELS = {
  easy: { label: $t("Fácil"), acc: 0.5, min: 3200, max: 7000, skin: "classic" },
  normal: { label: $t("Normal"), acc: 0.9, min: 1000, max: 2900, skin: "candy" },
  hard: { label: $t("Difícil"), acc: 0.96, min: 700, max: 2000, skin: "fire" },
};
export const BOT_NAME = "Burbu";
// Respuestas de Burbu para estas preguntas (con la misma semilla siempre salen iguales).
export function makeBot(level, questions, seed) {
  const L = BOT_LEVELS[level] || BOT_LEVELS.normal;
  const rand = rng((seed ^ 0x5bd1e995) >>> 0);
  const q = questions.map((qq) => {
    const ok = rand() < L.acc;
    const ms = L.min + rand() * (L.max - L.min);
    return pointsFor(ok, ms, qq.kind);
  });
  return { n: BOT_NAME, m: "lavanda", a: ["visor"], p: q.reduce((a, b) => a + b, 0), c: q.filter((x) => x > 0).length, q, b: L.skin };
}

// Frases para volver a retar. El ganador presume; el perdedor pide revancha ("devolver la burbuja").
// En el enlace solo viaja su clave (nunca texto libre).
export const PHRASES = {
  w0: $t("¡Burbuja directa! ¿Quieres otra? 😎"),
  w1: $t("Te gané, pero te dejo intentarlo otra vez 😜"),
  w2: $t("¿Eso es todo? ¡Te reto de nuevo! 🫧"),
  w3: $t("Repasa tus palabras y vuelve 😏"),
  r0: $t("¡Vengo a devolverte la burbuja! 🫧"),
  r1: $t("Esa fue de suerte. ¡Revancha! 😤"),
  r2: $t("Ahora sí estoy listo. ¡Prepárate! 💪"),
};
export const WIN_PHRASES = ["w0", "w1", "w2", "w3"];
export const REVENGE_PHRASES = ["r0", "r1", "r2"];

// Historial entre dos jugadores: [victorias de quien manda el enlace, victorias del otro, empates].
const cleanTally = (h) => (Array.isArray(h) && h.length === 3 ? h.map((x) => Math.max(0, Math.min(9999, Math.round(Number(x) || 0)))) : null);

// Jugador = { n: nombre, m: color de Axo, a: accesorios, p: puntos, c: aciertos, q: puntos por pregunta }
// h = historial desde el punto de vista de "from"; x = clave de frase (PHRASES).
// d = minuto en que se creó el reto (para que venza a los 5 días).
// i = id del reto en el servidor (si se pudo crear), para que el resultado del amigo llegue solo.
// l = curso de quien creó el reto (para que un amigo nuevo abra la app en el mismo idioma que se aprende).
// k = tipo de reto de grupo ("team" | "trio" | "group"); tm = equipo al que invita el enlace ("A" | "B").
export function encodeChallenge({ seed, words, from, vs, h, x, at, i, k, tm, l = lang }) {
  const d = at ? Math.floor(at / 60000) : undefined;
  return toB64(JSON.stringify({ v: 1, s: seed, w: words, f: from, ...(vs ? { vs } : {}), ...(h ? { h } : {}), ...(x ? { x } : {}), ...(d ? { d } : {}),
    ...(isCloudId(i) ? { i } : {}), ...(GROUP_KINDS[k] ? { k } : {}), ...(tm === "A" || tm === "B" ? { tm } : {}), ...(LANGS[l] ? { l } : {}) }));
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
    return { seed: d.s >>> 0, words, from, vs: cleanPlayer(d.vs), h: cleanTally(d.h), x: PHRASES[d.x] ? d.x : null, at, i: isCloudId(d.i) ? d.i : null,
      k: GROUP_KINDS[d.k] ? d.k : null, tm: d.tm === "B" ? "B" : d.tm === "A" ? "A" : null, l: typeof d.l === "string" && Object.hasOwn(LANGS, d.l) ? d.l : null };
  } catch (e) { return null; }
}

// Retos que un amigo mandó directo a la app (vienen del servidor; mismas reglas que un enlace).
export function cleanInbox(rows) {
  return (Array.isArray(rows) ? rows : []).map((r) => {
    const by = cleanPlayer(r?.by), from = cleanPlayer(r?.from), seed = Number(r?.seed);
    const words = Array.isArray(r?.words) ? [...new Set(r.words)].filter((id) => byId.has(id)).slice(0, CHALLENGE_SIZE) : [];
    if (!isCloudId(r?.id) || !by || !from || !Number.isInteger(seed) || words.length < 3) return null;
    return { i: r.id, seed: seed >>> 0, words, from, by, h: cleanTally(r.tally), x: PHRASES[r.x] ? r.x : null, at: Date.parse(r.at) || Date.now(),
      k: GROUP_KINDS[r.from.k] ? r.from.k : null, tm: r.tm === "B" ? "B" : r.tm === "A" ? "A" : null, l: typeof r.l === "string" && Object.hasOwn(LANGS, r.l) ? r.l : null };
  }).filter(Boolean);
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
    if (navigator.share) { await navigator.share({ title: $t("Reto VocaFlow"), text, url }); return "shared"; }
  } catch (e) {
    if (e?.name === "AbortError") return "cancel";
  }
  try { await navigator.clipboard.writeText(`${text} ${url}`); return "copied"; } catch (e) { return "fail"; }
}
