// Música de fondo: archivos ya grabados (public/music/*.mp3) que se repiten en bucle.
// Antes se creaba con código en el teléfono y en algunos iPhone fallaba al entrar; ahora solo se reproduce.
// Para cambiarla por otra: poner los mp3 nuevos y su duración en TRACKS (la propia se graba con "npm run music").
import { audio, liveAudio, buses, isUnlocked, getSettings, onSettings, onAudioRebuilt, onAudioRetry } from "./sound";

// loop = segundos de una vuelta. pad = margen repetido al inicio y al final del archivo: el mp3 agrega un
// silencio que cambia según el teléfono, y con el margen el bucle siempre cierra sin corte.
const TRACKS = {
  lake: { gain: 0.5, loop: (16 * 8 * 60) / 92 / 2, pad: 0.5 },
  lesson: { gain: 0.42, loop: 20, pad: 0.5 },
};

let wanted = null;
let current = null;
let duck = null;
const ready = {}; // pistas listas para sonar

// La música se guarda en el teléfono: desde la segunda vez que se abre la app ya no se descarga.
// Si cambia algún mp3, subir el número.
const CACHE = "vf-music-1";
async function fetchTrack(name) {
  const url = `${import.meta.env.BASE_URL || "./"}music/${name}.mp3`;
  let cache = null;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(url);
    if (hit) return await hit.arrayBuffer();
  } catch { /* sin caché (navegación privada): se descarga */ }
  const res = await fetch(url);
  if (!res.ok || !(res.headers.get("content-type") || "").includes("audio")) throw new Error(res.status);
  const copy = res.clone();
  const data = await res.arrayBuffer();
  cache?.put(url, copy).then(() => caches.keys())
    .then((keys) => keys.forEach((k) => { if (k.startsWith("vf-music-") && k !== CACHE) caches.delete(k); }))
    .catch(() => {}); // sin espacio
  return data;
}
// Decodificar tarda: se hace aparte (OfflineAudioContext no suena y no necesita un toque), antes de que la persona toque.
let decoder = null;
function decode(data) {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  decoder = decoder || (O ? new O(2, 1, 48000) : audio());
  return new Promise((ok, no) => decoder.decodeAudioData(data, ok, no));
}
const loading = {};
function load(name) {
  if (ready[name]) return Promise.resolve();
  if (!loading[name]) {
    loading[name] = fetchTrack(name).then(decode)
      .then((buf) => { ready[name] = buf; })
      .catch(() => {}) // sin internet: se intenta otra vez después
      .finally(() => { delete loading[name]; });
  }
  return loading[name];
}
// Queda lista desde que abre la app para que suene en cuanto se toque la pantalla.
if (typeof window !== "undefined" && getSettings().music) load("lake").then(() => load("lesson"));

function startTrack(name) {
  const c = audio(); const b = buses();
  if (!c || !b) return;
  if (!duck) { duck = c.createGain(); duck.connect(b.music); }
  const tr = { name, out: null, src: null };
  current = tr;
  if (ready[name]) { play(tr); return; }
  load(name).then(() => {
    if (current !== tr) return;
    if (ready[name]) play(tr); else current = null; // sin archivo: queda en silencio y se reintenta después
    Object.keys(TRACKS).forEach((n) => { if (!ready[n]) load(n); }); // deja lista la otra pista
  });
}
function play(tr) {
  const c = audio(), t = c.currentTime, def = TRACKS[tr.name];
  tr.out = c.createGain();
  tr.out.gain.setValueAtTime(0.0001, t);
  tr.out.gain.linearRampToValueAtTime(def.gain, t + 0.3); // corta: que se oiga desde el primer toque
  tr.out.connect(duck);
  tr.src = c.createBufferSource();
  tr.src.buffer = ready[tr.name];
  tr.src.loop = true; tr.src.loopStart = def.pad; tr.src.loopEnd = def.pad + def.loop;
  tr.src.connect(tr.out);
  tr.src.start(t + 0.02, def.pad);
}
function stopTrack(tr, fade = 0.8) {
  if (!tr.out) return; // aún se estaba cargando
  const t = audio().currentTime;
  tr.out.gain.cancelScheduledValues(t);
  tr.out.gain.setValueAtTime(Math.max(tr.out.gain.value, 0.0001), t);
  tr.out.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  tr.src.stop(t + fade + 0.05);
  tr.src.onended = () => tr.out.disconnect();
}

function sync() {
  const want = getSettings().music && isUnlocked() ? wanted : null;
  if ((current?.name ?? null) === want) return;
  if (current) { stopTrack(current); current = null; }
  if (want) startTrack(want);
}

// Elige la música que debe sonar ("lake", "lesson" o null). Si el audio aún no está activo, se recuerda.
export function playMusic(name) { wanted = name; sync(); }
// Llamar tras activar el audio con el primer toque.
export function resumeMusic() { sync(); }
onSettings(() => sync());

// Baja la música mientras suena la voz.
export function duckMusic(seconds = 1.4) {
  const c = liveAudio(); if (!c || !duck) return;
  const t = c.currentTime;
  duck.gain.cancelScheduledValues(t);
  duck.gain.setTargetAtTime(0.3, t, 0.05);
  duck.gain.setTargetAtTime(1, t + seconds, 0.3);
}

onAudioRetry(() => sync());
onAudioRebuilt(() => { duck = null; current = null; }); // audio nuevo: la música vuelve a empezar con resumeMusic()
