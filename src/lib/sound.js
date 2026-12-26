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
// El motor que ya existe, sin crearlo: en iPhone solo debe nacer dentro de un toque (creado antes puede quedarse mudo).
export const liveAudio = () => ctx;

// Modo de sonido de iOS. "playback" suena aunque el iPhone esté en silencio, pero al reabrir la app iOS a veces lo niega
// (iOS 26: el motor no pasa de "suspended" y el reproductor corre mudo). Si pasa, se prueban los demás, en orden.
const TYPES = ["playback", "ambient", "auto", "transient"];
let typeAt = 0;
let fails = 0; // intentos seguidos sin sonido
const iosSession = typeof navigator !== "undefined" ? navigator.audioSession : null;
function session(type = TYPES[typeAt]) {
  try { if (iosSession && iosSession.type !== type) iosSession.type = type; } catch { /* no soportado */ }
}
// Ningún modo funcionó: solo queda la voz del teléfono, que va por otro camino (lib/voice.js).
export const audioDead = () => fails >= TYPES.length;

// Tras cada toque se comprueba que el motor corra y su reloj avance; si no, se crea otro.
let broken = false;
let stuckAt = 0; // reloj del motor cuando se vio atorado
let checking = null;
const rebuilt = new Set();
export const onAudioRebuilt = (fn) => rebuilt.add(fn);
const revived = new Set();
export const onAudioRetry = (fn) => revived.add(fn); // motor nuevo sin esperar otro toque: la música vuelve a empezar
const notes = new Set();
export const onAudioNote = (fn) => notes.add(fn); // para el registro de public/sonido.html
const note = (how) => notes.forEach((fn) => fn(iosSession ? `${how} (${iosSession.type})` : how));
let healthy = false;
function checkClock() {
  if (checking) return;
  const c = ctx, t0 = c.currentTime;
  // Menos de 1 s: iOS todavía cuenta lo que se haga aquí como parte del toque.
  checking = setTimeout(() => {
    checking = null;
    if (c !== ctx || document.hidden) return;
    const ok = c.state === "running" && c.currentTime - t0 > 0.05;
    if (ok !== healthy || !ok) note(ok ? "motor bien" : "motor atorado");
    healthy = ok; broken = !ok; stuckAt = c.currentTime;
    if (ok) { fails = 0; return; }
    fails += 1;
    if (iosSession && fails < TYPES.length) { start(); revived.forEach((fn) => fn()); }
  }, 900);
}
function drop() { // suelta el motor actual
  const old = ctx;
  clearTimeout(checking); checking = null;
  ctx = null; unlocked = false; broken = false; healthy = false;
  rebuilt.forEach((fn) => fn());
  return () => { try { old?.close()?.catch?.(() => {}); } catch { /* ya estaba cerrado */ } };
}
function rebuild() {
  const close = drop();
  audio(); // primero nace el nuevo: si no queda ninguno, iOS apaga el sonido de la página
  close();
}
// Reinicio completo desde Perfil → Ajustes. Llamar dentro de un toque.
export function resetAudio() {
  note("reinicio a mano");
  if (broken) typeAt = (typeAt + 1) % TYPES.length; else typeAt = 0;
  session("auto");
  rebuild();
  return unlockAudio();
}
if (typeof document !== "undefined") {
  // Al salir de la app se suelta el sonido por completo. En iOS primero se quita "playback": mientras está puesto,
  // el iPhone no libera el sonido y la siguiente vez que se abre la app puede quedarse muda.
  const release = () => {
    typeAt = 0; fails = 0;
    session("auto");
    if (ctx) drop()();
  };
  document.addEventListener("visibilitychange", () => {
    if (iosSession) { if (document.hidden) release(); return; } // al volver, el siguiente toque lo enciende
    if (!ctx || !unlocked) return;
    clearTimeout(checking); checking = null;
    if (document.hidden) ctx.suspend().catch(() => {});
    else { ctx.resume().catch(() => {}); checkClock(); }
  });
  window.addEventListener("pagehide", release);
}
export const voiceOut = () => (audio() ? voiceBus : null);
export const buses = () => (audio() ? { music: musicBus, sfx: sfxBus } : null);

onSettings((s) => {
  if (!ctx) return;
  musicBus.gain.setTargetAtTime(s.music ? 1 : 0, ctx.currentTime, 0.15);
});

// ¿El navegador cuenta este momento como un toque de verdad? Deslizar la pantalla no cuenta y ahí el audio no arranca.
const inGesture = () => (navigator.userActivation ? navigator.userActivation.isActive : true);

// Cada toque: enciende el audio (iOS) o lo revive si se atoró.
export function unlockAudio() {
  return inGesture() ? start() : false;
}
function start() {
  if (broken && ctx?.state === "running" && ctx.currentTime - stuckAt > 0.05) { broken = false; fails = 0; } // solo tardó en arrancar
  if (broken) typeAt = (typeAt + 1) % TYPES.length;
  session();
  if (ctx && (broken || ctx.state === "closed")) rebuild();
  const c = audio(); if (!c) return false;
  if (c.state !== "running") c.resume().catch(() => {});
  if (!unlocked) {
    const src = c.createBufferSource(); src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination); src.start(0);
    unlocked = true;
    decodeSfx();
  }
  checkClock();
  return true;
}
export const isUnlocked = () => unlocked;

// ---- Efectos de sonido ----
export const SFX_NAMES = ["tap", "correct", "wrong", "reveal", "collect", "levelup", "complete", "claim", "chest", "whoosh", "throw", "pop", "boing"];
const VOLUME = { tap: 0.4, correct: 0.75, wrong: 0.7, reveal: 0.6, collect: 0.75, levelup: 0.85, complete: 0.85, claim: 0.9, chest: 0.85, whoosh: 0.55, throw: 0.6, pop: 0.85, boing: 0.6 };
const buffers = {};
const files = {}; // descargas: empiezan al abrir la app, sin crear todavía el motor de sonido

function decode(c, data) {
  return new Promise((resolve, reject) => c.decodeAudioData(data, resolve, reject));
}
export function preloadSfx() {
  const base = import.meta.env.BASE_URL || "./";
  SFX_NAMES.forEach((name) => {
    if (files[name] || buffers[name]) return;
    files[name] = fetch(`${base}sfx/${name}.mp3`)
      .then((res) => (res.ok && (res.headers.get("content-type") || "").includes("audio") ? res.arrayBuffer() : null))
      .catch(() => { delete files[name]; return null; });
  });
}
function decodeSfx() {
  const c = ctx;
  preloadSfx();
  SFX_NAMES.forEach(async (name) => {
    if (buffers[name]) return;
    try {
      const data = await files[name];
      if (data) buffers[name] = await decode(c, data.slice(0)); // copia: si el motor se cambia a la mitad, se decodifica otra vez
      if (buffers[name]) delete files[name];
    } catch { /* se usa el sonido sintetizado */ }
  });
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
  const c = ctx; if (!c || c.state !== "running") return;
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
