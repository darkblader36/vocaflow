// Voz grabada (public/voice/<idioma>/*.mp3). No depende de las voces de cada teléfono (en algunos iPhone la del
// navegador se queda muda sin avisar). Suena con un reproductor normal (<audio>): en iOS el AudioContext de la música
// puede quedarse mudo aunque diga "running" (al volver de WhatsApp o al cerrar otra pestaña con sonido; WebKit 291892
// y 276687) y el reproductor sigue funcionando. Si falla, se intenta por el AudioContext y al final habla el teléfono.
// Los archivos se graban con scripts/make-voice.py. Lo que no está grabado usa la voz del teléfono (lib/audio.js).
import { liveAudio, voiceOut, onAudioNote, audioDead } from "./sound";

export const RECORDED = ["en"]; // idiomas con audios
const MAX = 80; // audios listos en memoria
const clips = new Map(); // "en/archivo" → { ready, url, data } (url = null si no existe)

// Últimos sonidos, solo en este teléfono: public/sonido.html los muestra para saber por qué alguien no oye.
const LOG_KEY = "vocaflow.audiolog.v1";
const BUILD = (import.meta.url.match(/([\w-]+)\.js/) || [])[1] || "dev";
export function logSound(entry) {
  try {
    const old = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    localStorage.setItem(LOG_KEY, JSON.stringify([...old.slice(-39), { t: Date.now(), b: BUILD, ctx: liveAudio()?.state, ...entry }]));
  } catch (e) { /* sin espacio */ }
}

onAudioNote((how) => logSound({ w: "—", how }));
if (typeof document !== "undefined") {
  logSound({ w: "—", how: navigator.standalone ? "abrió (pantalla de inicio)" : "abrió (navegador)" });
  // Al salir también se suelta el reproductor (ver release en lib/sound.js).
  document.addEventListener("visibilitychange", () => { if (document.hidden && player) { turn += 1; player.pause(); } });
}

// Mismo nombre que voice_name() de scripts/make-voice.py.
function hash(text, seed) {
  let x = seed;
  for (let i = 0; i < text.length; i++) x = Math.imul(x ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return x.toString(16).padStart(8, "0");
}
export const voiceName = (text) => hash(text, 0x811c9dc5) + hash(text, 0x1234567).slice(0, 4);

function load(text, tg) {
  const key = `${tg}/${voiceName(text)}`;
  const had = clips.get(key);
  if (had) { clips.delete(key); clips.set(key, had); return had; }
  const clip = { url: undefined, data: null };
  clip.ready = (async () => {
    const res = await fetch(`${import.meta.env.BASE_URL || "./"}voice/${key}.mp3`);
    if (res.status === 404 || (res.ok && !(res.headers.get("content-type") || "").includes("audio"))) { clip.url = null; return; }
    if (!res.ok) throw new Error(res.status);
    clip.data = await res.blob();
    clip.url = URL.createObjectURL(clip.data);
  })();
  clips.set(key, clip);
  clip.ready.catch(() => clips.delete(key)); // sin internet: se intenta otra vez
  if (clips.size > MAX) {
    const [oldKey, old] = clips.entries().next().value;
    clips.delete(oldKey);
    if (old.url && player?.src !== old.url) URL.revokeObjectURL(old.url);
  }
  return clip;
}

// Deja listos los audios que vienen (al abrir una lección o un reto) para que suenen al instante.
export function preloadVoice(texts, tg) {
  if (!RECORDED.includes(tg)) return;
  texts.filter(Boolean).slice(0, MAX - 10).forEach((t) => load(t, tg));
}

// Un solo reproductor: el iPhone solo deja sonar sin toque al que ya sonó dentro de uno, así que se "abre" en el primero.
let player = null;
let playerOpen = false;
function silence() { // WAV mudo de 0.1 s, a 44.1 kHz como los demás sonidos (otra frecuencia obliga al iPhone a reconfigurar el audio)
  const n = 4410, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer);
  [[0, "RIFF"], [8, "WAVEfmt "], [36, "data"]].forEach(([at, s]) => [...s].forEach((c, k) => { b[at + k] = c.charCodeAt(0); }));
  v.setUint32(4, 36 + n, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 44100, true); v.setUint32(28, 44100, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); v.setUint32(40, n, true);
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
function getPlayer() {
  if (!player && typeof Audio !== "undefined") { player = new Audio(); player.preload = "auto"; player.setAttribute("playsinline", ""); }
  return player;
}
export function unlockPlayer() {
  const el = getPlayer();
  if (!el || playerOpen || !el.paused) return;
  el.src = silence();
  el.play()?.then(() => { playerOpen = true; }, () => {});
}

// Reproductor atorado: el siguiente toque abre otro (unlockPlayer).
export function resetPlayer() {
  try { player?.pause(); } catch (e) { /* nada */ }
  player = null; playerOpen = false;
}

let source = null; // respaldo por AudioContext
let turn = 0; // si se pide otro audio (o se calla) mientras uno carga, el viejo ya no suena
export function stopVoice() {
  turn += 1;
  try { source?.stop(); } catch (e) { /* ya había terminado */ }
  source = null;
  if (player && !player.paused && playerOpen) player.pause();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function withPlayer(url, rate) {
  const el = getPlayer();
  if (!el) throw new Error("sin reproductor");
  el.src = url;
  el.defaultPlaybackRate = rate; el.playbackRate = rate;
  await Promise.race([el.play(), wait(2500).then(() => { throw new Error("no arrancó"); })]);
  playerOpen = true;
  return (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 1.2) / rate;
}

async function withContext(clip, rate, mine) {
  const c = liveAudio(); // sin un toque todavía, un motor nuevo nacería mudo
  if (!c) return null;
  if (c.state !== "running") c.resume().catch(() => {});
  const data = await clip.data.arrayBuffer();
  const buf = await new Promise((ok, no) => c.decodeAudioData(data, ok, no));
  for (let i = 0; i < 10 && c.state !== "running"; i++) await wait(50);
  if (mine !== turn) return 0;
  if (c.state !== "running") return null;
  source = c.createBufferSource();
  source.buffer = buf; source.playbackRate.value = rate;
  source.connect(voiceOut()); source.start();
  return buf.duration / rate;
}

// Devuelve los segundos que dura, 0 si ya no hacía falta, o null si no se pudo (entonces habla el teléfono).
// Si el audio ya está descargado suena de inmediato, dentro del mismo toque.
export async function playVoice(text, tg, rate = 1) {
  if (!RECORDED.includes(tg)) return null;
  stopVoice();
  if (audioDead()) { logSound({ w: text, how: "sin sonido: habla el teléfono" }); return null; }
  const mine = turn;
  const clip = load(text, tg);
  if (clip.url === undefined) {
    try { await Promise.race([clip.ready, wait(4000)]); } catch (e) { /* sin internet */ }
    if (mine !== turn) return 0;
  }
  if (!clip.url) { logSound({ w: text, how: "sin archivo" }); return null; }
  try {
    const seconds = await withPlayer(clip.url, rate);
    const el = player;
    if (mine === turn) setTimeout(() => {
      if (mine !== turn || el !== player) return;
      logSound({ w: text, how: "reproductor", at: +el.currentTime.toFixed(2) });
      if (!el.currentTime && !document.hidden) resetPlayer(); // dice que suena pero no avanza
    }, 700);
    return seconds;
  } catch (e) {
    if (mine !== turn) return 0;
    resetPlayer();
    let seconds = null;
    try { seconds = await withContext(clip, rate, mine); } catch (e2) { /* habla el teléfono */ }
    logSound({ w: text, how: seconds === null ? "nada" : "respaldo", err: `${e?.name || ""} ${e?.message || ""}`.trim().slice(0, 90) });
    return mine === turn ? seconds : 0;
  }
}
