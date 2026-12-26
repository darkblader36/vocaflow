// Motor de sonido: un solo AudioContext para efectos (archivos de public/sfx) y música (lib/music.js).
// En iPhone el audio solo arranca tras el primer toque: unlockAudio() se llama desde ese gesto.

const SETTINGS_KEY = "vocaflow.settings.v1";
const DEFAULT_SETTINGS = { music: true, sfx: true, stats: true } /* stats: datos de uso anónimos (lib/track.js) */;

export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
let settings = loadSettings();
const listeners = new Set();
export const getSettings = () => settings;
export function setSetting(key, value) {
  settings = { ...settings, [key]: value };
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* sin espacio */ }
  listeners.forEach((fn) => fn(settings));
}
export function onSettings(fn) { listeners.add(fn); return () => listeners.delete(fn); }

let ctx = null;
let unlocked = false;
let sfxBus = null;
let musicBus = null;
let voiceBus = null;

export function audio() {
  if (ctx) return ctx;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  // El búfer de audio "interactivo" es muy pequeño y, si el teléfono se ocupa (animaciones al entrar, scroll),
  // se vacía y se oyen chasquidos. "playback" usa un búfer más grande (un poco más de retraso, inaudible aquí).
  try { ctx = new C({ latencyHint: "playback" }); } catch { ctx = new C(); }
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -10; master.ratio.value = 4;
  master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = settings.music ? 1 : 0; musicBus.connect(master);
  voiceBus = ctx.createGain(); voiceBus.gain.value = 1.3; voiceBus.connect(master); // palabras grabadas (lib/voice.js)
  return ctx;
}
// iOS a veces deja el AudioContext atorado ("interrupted") y resume() ya no lo revive: en el siguiente toque se crea otro.
let stuckSince = 0;
const rebuilt = new Set();
export const onAudioRebuilt = (fn) => rebuilt.add(fn);
function rebuildIfStuck() {
  if (!ctx || !unlocked) return;
  if (ctx.state === "running") { stuckSince = 0; return; }
  if (!stuckSince) { stuckSince = Date.now(); return; }
  if (Date.now() - stuckSince < 1200) return;
  stuckSince = 0;
  const old = ctx;
  ctx = null; unlocked = false;
  try { old.close(); } catch { /* ya estaba cerrado */ }
  rebuilt.forEach((fn) => fn());
}
export const voiceOut = () => (audio() ? voiceBus : null);
export const buses = () => (audio() ? { music: musicBus, sfx: sfxBus } : null);

onSettings((s) => {
  if (!ctx) return;
  musicBus.gain.setTargetAtTime(s.music ? 1 : 0, ctx.currentTime, 0.15);
});

// Primer toque: activa el audio (iOS) y deja sonar aunque el iPhone esté en silencio.
export function unlockAudio() {
  rebuildIfStuck();
  const c = audio(); if (!c) return false;
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* no soportado */ }
  if (c.state !== "running") c.resume().catch(() => {});
  if (!unlocked) {
    const src = c.createBufferSource(); src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination); src.start(0);
    unlocked = true;
    preloadSfx();
  }
  return true;
}
export const isUnlocked = () => unlocked;

// ---- Efectos de sonido ----
export const SFX_NAMES = ["tap", "correct", "wrong", "reveal", "collect", "levelup", "complete", "claim", "chest", "whoosh", "throw", "pop", "boing"];
const VOLUME = { tap: 0.4, correct: 0.75, wrong: 0.7, reveal: 0.6, collect: 0.75, levelup: 0.85, complete: 0.85, claim: 0.9, chest: 0.85, whoosh: 0.55, throw: 0.6, pop: 0.85, boing: 0.6 };
const buffers = {};
let preloading = null;

function decode(c, data) {
  return new Promise((resolve, reject) => c.decodeAudioData(data, resolve, reject));
}
export function preloadSfx() {
  const c = audio(); if (!c || preloading) return preloading;
  const base = import.meta.env.BASE_URL || "./";
  preloading = Promise.all(SFX_NAMES.map(async (name) => {
    try {
      const res = await fetch(`${base}sfx/${name}.mp3`);
      if (!res.ok || !(res.headers.get("content-type") || "").includes("audio")) return;
      buffers[name] = await decode(c, await res.arrayBuffer());
    } catch { /* sin archivo: se usa el sonido sintetizado */ }
  }));
  return preloading;
}

// Respaldo sintetizado por si falta un archivo.
function tone(c, out, t, freq, dur, type = "sine", vol = 0.2, slideTo = null) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
const FALLBACK = {
  tap: (c, o, t) => tone(c, o, t, 900, 0.07, "sine", 0.18, 1400),
  correct: (c, o, t) => { tone(c, o, t, N(84), 0.18, "triangle", 0.2); tone(c, o, t + 0.08, N(91), 0.3, "triangle", 0.2); },
  wrong: (c, o, t) => { tone(c, o, t, N(52), 0.16, "square", 0.08); tone(c, o, t + 0.12, N(47), 0.28, "square", 0.08); },
  reveal: (c, o, t) => tone(c, o, t, 500, 0.18, "sine", 0.12, 1600),
  collect: (c, o, t) => [79, 83, 86, 91].forEach((m, i) => tone(c, o, t + i * 0.06, N(m), 0.25, "triangle", 0.16)),
  levelup: (c, o, t) => [72, 76, 79, 84, 88, 91].forEach((m, i) => tone(c, o, t + i * 0.08, N(m), 0.5, "square", 0.06)),
  complete: (c, o, t) => [67, 72, 76, 79, 84].forEach((m, i) => tone(c, o, t + i * 0.1, N(m), 0.6, "triangle", 0.18)),
  claim: (c, o, t) => [88, 91, 96].forEach((m, i) => tone(c, o, t + i * 0.05, N(m), 0.2, "sine", 0.18)),
  chest: (c, o, t) => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => tone(c, o, t + i * 0.07, N(m), 0.5, "triangle", 0.14)),
  whoosh: (c, o, t) => tone(c, o, t, 200, 0.4, "sine", 0.15, 900),
  throw: (c, o, t) => tone(c, o, t, 300, 0.35, "sine", 0.14, 1200),
  pop: (c, o, t) => { tone(c, o, t, 260, 0.06, "sine", 0.3, 900); tone(c, o, t + 0.06, 1100, 0.05, "sine", 0.1, 1600); },
  boing: (c, o, t) => tone(c, o, t, 520, 0.6, "triangle", 0.16, 200),
};

let lastTap = 0;
export function sfx(name) {
  if (!settings.sfx) return;
  const c = audio(); if (!c || c.state !== "running") return;
  if (name === "tap") { const now = performance.now(); if (now - lastTap < 60) return; lastTap = now; }
  const t = c.currentTime + 0.005;
  if (buffers[name]) {
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buffers[name]; g.gain.value = VOLUME[name] ?? 0.8;
    src.connect(g); g.connect(sfxBus); src.start(t);
  } else if (FALLBACK[name]) {
    FALLBACK[name](c, sfxBus, t);
  }
}
