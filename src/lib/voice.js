// Voz grabada (public/voice/<idioma>/*.mp3): suena por el mismo camino que la música y los efectos, así no depende
// de las voces de cada teléfono (en algunos iPhone la del navegador se queda muda sin avisar).
// Los archivos se graban con scripts/make-voice.py. Lo que no está grabado usa la voz del teléfono (lib/audio.js).
import { audio, voiceOut } from "./sound";

export const RECORDED = ["en"]; // idiomas con audios
const MAX = 80; // audios listos en memoria
const buffers = new Map(); // "en/archivo" → promesa del audio (null = no existe)

// Mismo nombre que voice_name() de scripts/make-voice.py.
function hash(text, seed) {
  let x = seed;
  for (let i = 0; i < text.length; i++) x = Math.imul(x ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return x.toString(16).padStart(8, "0");
}
export const voiceName = (text) => hash(text, 0x811c9dc5) + hash(text, 0x1234567).slice(0, 4);

function load(text, tg) {
  const key = `${tg}/${voiceName(text)}`;
  const had = buffers.get(key);
  if (had) { buffers.delete(key); buffers.set(key, had); return had; }
  const c = audio();
  const p = (async () => {
    const res = await fetch(`${import.meta.env.BASE_URL || "./"}voice/${key}.mp3`);
    if (res.status === 404 || (res.ok && !(res.headers.get("content-type") || "").includes("audio"))) return null;
    if (!res.ok) throw new Error(res.status);
    const data = await res.arrayBuffer();
    return new Promise((ok, no) => c.decodeAudioData(data, ok, no));
  })();
  buffers.set(key, p);
  p.catch(() => buffers.delete(key)); // sin internet: se intenta otra vez
  if (buffers.size > MAX) buffers.delete(buffers.keys().next().value);
  return p;
}

// Deja listos los audios que vienen (al abrir una lección o un reto) para que suenen al instante.
export function preloadVoice(texts, tg) {
  if (!RECORDED.includes(tg) || !audio()) return;
  texts.filter(Boolean).slice(0, MAX - 10).forEach((t) => load(t, tg).catch(() => {}));
}

let playing = null;
let turn = 0; // si se pide otro audio (o se calla) mientras uno carga, el viejo ya no suena
export function stopVoice() {
  turn += 1;
  try { playing?.stop(); } catch (e) { /* ya había terminado */ }
  playing = null;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Devuelve los segundos que dura, 0 si ya no hacía falta, o null si no se pudo (entonces habla el teléfono).
export async function playVoice(text, tg, rate = 1) {
  if (!RECORDED.includes(tg)) return null;
  const c = audio(); if (!c) return null;
  stopVoice();
  const mine = turn;
  // Llamada, Siri o cambio de app: el iPhone deja el audio "interrumpido" y hay que reactivarlo.
  if (c.state !== "running") c.resume().catch(() => {});
  try {
    const buf = await Promise.race([load(text, tg), wait(4000).then(() => undefined)]);
    if (mine !== turn) return 0;
    if (!buf) return null;
    for (let i = 0; i < 10 && c.state !== "running"; i++) await wait(50);
    if (mine !== turn) return 0;
    if (c.state !== "running") return null;
    const src = c.createBufferSource();
    src.buffer = buf; src.playbackRate.value = rate;
    src.connect(voiceOut()); src.start();
    playing = src;
    return buf.duration / rate;
  } catch (e) { return mine === turn ? null : 0; }
}
