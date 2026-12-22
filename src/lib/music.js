// Música generada en vivo con Web Audio (sin archivos): composiciones originales.
// "lake": aventura tranquila para el mapa y el menú. "lesson": ritmo suave para concentrarse.
import { audio, buses, isUnlocked, getSettings, onSettings, impulse } from "./sound";

const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
const STEPS = 8; // corcheas por compás

// ---------- Instrumentos ----------
let noiseBuf = null;
function noise(c) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}
function adsr(g, t, a, peak, dec, sus, end, rel) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + dec);
  g.gain.setValueAtTime(Math.max(sus, 0.0001), end);
  g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
}
function osc(c, type, freq, dest, t, stop, detune = 0) {
  const o = c.createOscillator();
  o.type = type; o.frequency.value = freq; o.detune.value = detune;
  o.connect(dest); o.start(t); o.stop(stop);
  return o;
}

// Arpa / pulsado: ataque corto, cola larga.
function harp(c, out, t, m, vel) {
  const g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 3200;
  adsr(g, t, 0.004, vel, 1.1, 0.0001, t + 1.1, 0.05);
  osc(c, "triangle", N(m), f, t, t + 1.3);
  const h = c.createGain(); h.gain.value = 0.25; h.connect(f);
  osc(c, "sine", N(m) * 2, h, t, t + 1.3);
  f.connect(g); g.connect(out);
}
// Colchón de cuerdas suaves.
function pad(c, out, t, notes, dur, vel) {
  const g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 900; f.Q.value = 0.5;
  adsr(g, t, 0.6, vel, 0.4, vel * 0.8, t + dur - 0.2, 0.7);
  notes.forEach((m) => { osc(c, "sawtooth", N(m), f, t, t + dur + 0.8, -8); osc(c, "sawtooth", N(m), f, t, t + dur + 0.8, 8); });
  f.connect(g); g.connect(out);
}
// Flauta: vibrato que entra despacio.
function flute(c, out, t, m, dur, vel) {
  const g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 2600;
  adsr(g, t, 0.05, vel, 0.2, vel * 0.75, t + dur, 0.18);
  const lfo = c.createOscillator(), depth = c.createGain();
  lfo.frequency.value = 5.3;
  depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(N(m) * 0.012, t + Math.min(dur, 0.5));
  lfo.connect(depth); lfo.start(t); lfo.stop(t + dur + 0.25);
  const a = osc(c, "sine", N(m), f, t, t + dur + 0.25);
  const b2 = c.createGain(); b2.gain.value = 0.18; b2.connect(f);
  const b = osc(c, "triangle", N(m) * 2, b2, t, t + dur + 0.25);
  depth.connect(a.frequency); depth.connect(b.frequency);
  // soplo
  const n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain();
  n.buffer = noise(c); nf.type = "bandpass"; nf.frequency.value = N(m) * 2; nf.Q.value = 2;
  adsr(ng, t, 0.03, vel * 0.25, 0.1, 0.0001, t + 0.15, 0.05);
  n.connect(nf); nf.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.3);
  f.connect(g); g.connect(out);
}
// Campana (FM).
function bell(c, out, t, m, vel, len = 1.6) {
  const g = c.createGain();
  adsr(g, t, 0.003, vel, len, 0.0001, t + len, 0.05);
  const car = osc(c, "sine", N(m), g, t, t + len + 0.1);
  const mod = c.createOscillator(), mg = c.createGain();
  mod.frequency.value = N(m) * 3.5;
  mg.gain.setValueAtTime(N(m) * 1.5, t); mg.gain.exponentialRampToValueAtTime(1, t + len * 0.6);
  mod.connect(mg); mg.connect(car.frequency); mod.start(t); mod.stop(t + len + 0.1);
  g.connect(out);
}
// Piano eléctrico suave.
function keys(c, out, t, notes, dur, vel) {
  const g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 1800;
  adsr(g, t, 0.01, vel, 1.2, vel * 0.25, t + dur, 0.3);
  notes.forEach((m) => {
    osc(c, "sine", N(m), f, t, t + dur + 0.4);
    const h = c.createGain(); h.gain.value = 0.12; h.connect(f);
    osc(c, "sine", N(m) * 3, h, t, t + dur + 0.4);
  });
  f.connect(g); g.connect(out);
}
function bass(c, out, t, m, dur, vel) {
  const g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 700;
  adsr(g, t, 0.01, vel, 0.3, vel * 0.55, t + dur, 0.08);
  osc(c, "triangle", N(m), f, t, t + dur + 0.1);
  const h = c.createGain(); h.gain.value = 0.35; h.connect(f);
  osc(c, "sine", N(m) * 2, h, t, t + dur + 0.1);
  f.connect(g); g.connect(out);
}
function kick(c, out, t, vel) {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
  adsr(g, t, 0.002, vel, 0.22, 0.0001, t + 0.22, 0.02);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3);
}
function hat(c, out, t, vel, freq = 7000, len = 0.05) {
  const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = noise(c); f.type = "highpass"; f.frequency.value = freq;
  adsr(g, t, 0.002, vel, len, 0.0001, t + len, 0.01);
  n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.05);
}
function drum(c, out, t, vel) { // tambor de mano
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.14);
  adsr(g, t, 0.002, vel, 0.18, 0.0001, t + 0.18, 0.02);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.25);
}
function snap(c, out, t, vel) {
  const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = noise(c); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 1.2;
  adsr(g, t, 0.001, vel, 0.07, 0.0001, t + 0.07, 0.02);
  n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + 0.12);
}

// ---------- Composiciones ----------
// Cada compás: c = acorde, b = bajo, m = melodía [paso, nota MIDI, duración en corcheas].
const LAKE = {
  bpm: 92, gain: 0.5, reverb: 0.55,
  bars: [
    { c: [62, 66, 69, 74], b: 50, m: [[0, 69, 2], [2, 74, 2], [4, 78, 3], [7, 76, 1]] },
    { c: [62, 67, 71, 74], b: 55, m: [[0, 74, 2], [2, 71, 2], [4, 67, 4]] },
    { c: [62, 66, 71, 74], b: 47, m: [[0, 66, 2], [2, 71, 2], [4, 74, 2], [6, 78, 2]] },
    { c: [61, 64, 69, 73], b: 45, m: [[0, 76, 6], [6, 73, 2]] },
    { c: [62, 66, 69, 74], b: 50, m: [[0, 69, 2], [2, 74, 2], [4, 78, 2], [6, 81, 2]] },
    { c: [62, 67, 71, 74], b: 55, m: [[0, 79, 3], [3, 78, 1], [4, 76, 2], [6, 74, 2]] },
    { c: [59, 64, 67, 71], b: 52, m: [[0, 71, 2], [2, 76, 2], [4, 74, 2], [6, 71, 2]] },
    { c: [61, 64, 69, 73], b: 45, m: [[0, 69, 4], [4, 73, 2], [6, 76, 2]] },
    { c: [62, 67, 71, 74], b: 55, m: [[0, 74, 4], [4, 71, 2], [6, 74, 2]] },
    { c: [61, 64, 69, 73], b: 45, m: [[0, 76, 4], [4, 73, 2], [6, 76, 2]] },
    { c: [61, 66, 69, 73], b: 54, m: [[0, 78, 3], [3, 76, 1], [4, 73, 2], [6, 69, 2]] },
    { c: [62, 66, 71, 74], b: 47, m: [[0, 71, 6], [6, 74, 2]] },
    { c: [62, 67, 71, 74], b: 55, m: [[0, 79, 2], [2, 78, 2], [4, 76, 2], [6, 74, 2]] },
    { c: [61, 64, 69, 73], b: 45, m: [[0, 76, 3], [3, 78, 1], [4, 76, 2], [6, 73, 2]] },
    { c: [62, 66, 69, 74], b: 50, m: [[0, 74, 8]] },
    { c: [62, 67, 69, 74], b: 50, m: [] },
  ],
  step(c, out, bar, s, t, e, loop) {
    const len = e * STEPS;
    if (s === 0) pad(c, out, t, bar.c, len, 0.035);
    // bajo
    if (s === 0) bass(c, out, t, bar.b, e * 3.5, 0.3);
    if (s === 4) bass(c, out, t, bar.b + 7, e * 1.5, 0.22);
    if (s === 6) bass(c, out, t, bar.b, e * 2, 0.24);
    // arpa
    const tones = [bar.c[0], bar.c[1], bar.c[2], bar.c[3], bar.c[1] + 12, bar.c[2] + 12];
    const pat = [0, 1, 2, 3, 4, 3, 2, 1];
    harp(c, out, t, tones[pat[s]], s === 0 ? 0.11 : 0.075);
    // melodía (entra desde la segunda vuelta del primer compás para un inicio suave)
    if (loop > 0 || bar !== LAKE.bars[0]) bar.m.forEach(([st, m, d]) => { if (st === s) flute(c, out, t, m, e * d * 0.95, 0.12); });
    // destellos
    if (s === 7 && bar.m.length === 0) bell(c, out, t, bar.c[3] + 12, 0.05);
    // percusión
    if (s === 0) kick(c, out, t, 0.32);
    if (s === 4) kick(c, out, t, 0.16);
    if (s === 3 || s === 7) drum(c, out, t, 0.12);
    hat(c, out, t, s % 2 ? 0.05 : 0.025);
  },
};

const LESSON = {
  bpm: 96, gain: 0.42, reverb: 0.45,
  bars: [
    { c: [65, 69, 72, 76], b: 53, m: [[0, 81, 2], [2, 79, 2], [4, 76, 4]] },
    { c: [64, 67, 69, 72], b: 45, m: [] },
    { c: [62, 65, 69, 72], b: 50, m: [[0, 77, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2]] },
    { c: [62, 64, 67, 72], b: 48, m: [] },
    { c: [58, 62, 65, 69], b: 46, m: [[0, 74, 2], [2, 77, 2], [4, 81, 4]] },
    { c: [62, 64, 67, 72], b: 48, m: [[4, 79, 2], [6, 76, 2]] },
    { c: [64, 67, 69, 72], b: 45, m: [[0, 76, 4], [4, 72, 4]] },
    { c: [62, 65, 69, 72], b: 50, m: [] },
  ],
  step(c, out, bar, s, t, e) {
    if (s === 0) keys(c, out, t, bar.c, e * 2.5, 0.05);
    if (s === 3) keys(c, out, t, bar.c, e * 2, 0.035);
    if (s === 0) bass(c, out, t, bar.b, e * 2.5, 0.28);
    if (s === 5) bass(c, out, t, bar.b, e * 0.8, 0.18);
    if (s === 6) bass(c, out, t, bar.b + 7, e * 2, 0.2);
    if (s === 2 || s === 7) harp(c, out, t, bar.c[(s === 2 ? 2 : 3)] + 12, 0.04);
    bar.m.forEach(([st, m]) => { if (st === s) bell(c, out, t, m, 0.06, 1.2); });
    if (s === 0 || s === 4) kick(c, out, t, 0.26);
    if (s === 2 || s === 6) snap(c, out, t, 0.08);
    if (s % 2) hat(c, out, t, 0.035, 8000, 0.04);
  },
};

const TRACKS = { lake: LAKE, lesson: LESSON };

// ---------- Reproductor ----------
let wanted = null;
let current = null;
let duck = null;

// Cada pista se "graba" una sola vez (OfflineAudioContext) con la misma composición e instrumentos,
// y luego se reproduce en bucle como un audio normal. Así no se crean cientos de notas en vivo:
// en Android eso provocaba pequeños chasquidos cuando el teléfono se atrasaba al programar las notas.
const TAIL = 4; // segundos extra para colas de reverb y notas largas, que se suman al inicio del bucle
const rendered = {};
function renderTrack(name) {
  if (rendered[name]) return rendered[name];
  const c = audio();
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!c || !OAC) return null;
  const def = TRACKS[name];
  const e = 60 / def.bpm / 2;
  const sr = c.sampleRate;
  const L = Math.round(def.bars.length * STEPS * e * sr);
  const total = L + Math.round(TAIL * sr);
  let off;
  try { off = new OAC(2, total, sr); } catch { return null; }
  // Misma mezcla que en vivo: señal seca + envío a la reverb del lago (0.5 de salida).
  const pre = off.createGain(); pre.connect(off.destination);
  const conv = off.createConvolver(); conv.buffer = impulse(off);
  const send = off.createGain(); send.gain.value = def.reverb * 0.5;
  pre.connect(send); send.connect(conv); conv.connect(off.destination);
  const addBar = (bi) => { for (let st = 0; st < STEPS; st++) def.step(off, pre, def.bars[bi], st, (bi * STEPS + st) * e, e, 1); };
  // Las notas se crean compás por compás mientras avanza la grabación (pausándola un momento),
  // como en vivo: crear miles de nodos de golpe hace la grabación mucho más lenta.
  const barLen = STEPS * e;
  const canSuspend = typeof off.suspend === "function";
  if (canSuspend) {
    addBar(0); if (def.bars.length > 1) addBar(1);
    for (let bi = 2; bi < def.bars.length; bi++) {
      const at = Math.max(0, (bi - 1) * barLen);
      off.suspend(at).then(() => { addBar(bi); off.resume(); });
    }
  } else def.bars.forEach((_, bi) => addBar(bi));
  const done = new Promise((resolve, reject) => {
    off.oncomplete = (ev) => resolve(ev.renderedBuffer);
    const p = off.startRendering();
    if (p && p.then) p.then(resolve, reject);
  });
  rendered[name] = done.then((full) => {
    const buf = c.createBuffer(2, L, sr);
    for (let ch = 0; ch < 2; ch++) {
      const src = full.getChannelData(ch), dst = buf.getChannelData(ch);
      dst.set(src.subarray(0, L));
      for (let i = 0; i < total - L; i++) dst[i] += src[L + i]; // la cola del final suena al volver a empezar
    }
    ready[name] = buf;
    return buf;
  }).catch(() => null);
  return rendered[name];
}
const ready = {};

// Al entrar: si la pista ya está grabada suena directo; si no, empieza en vivo y, en cuanto la grabación
// está lista, cambia a ella justo en el siguiente compás (mismas notas en el mismo instante: no se nota).
function startTrack(name) {
  const c = audio(); const b = buses();
  if (!c || !b) return;
  if (!duck) { duck = c.createGain(); duck.connect(b.music); }
  const def = TRACKS[name];
  const out = c.createGain();
  out.gain.value = 0.0001;
  out.connect(duck);
  const tr = { name, def, out };
  current = tr;
  fadeIn(tr);
  if (ready[name]) { playBuffer(tr, ready[name], c.currentTime + 0.02, 0); return; }
  startLive(tr);
  const job = renderTrack(name);
  if (job) job.then((buf) => {
    if (buf && current === tr) switchToBuffer(tr, buf);
    Object.keys(TRACKS).forEach((n) => renderTrack(n)); // deja lista la otra pista
  });
}
function fadeIn(tr) {
  const c = audio(), t = c.currentTime;
  tr.out.gain.setValueAtTime(0.0001, t);
  tr.out.gain.exponentialRampToValueAtTime(tr.def.gain, t + 1.2);
}
function playBuffer(tr, buf, when, offset) {
  const src = audio().createBufferSource();
  src.buffer = buf; src.loop = true;
  src.connect(tr.out);
  src.start(when, offset);
  tr.src = src;
}
function switchToBuffer(tr, buf) {
  const e = 60 / tr.def.bpm / 2;
  const left = (STEPS - tr.step) % STEPS; // corcheas hasta el siguiente compás
  const at = tr.next + left * e;
  const bar = left === 0 ? tr.bar : (tr.bar + 1) % tr.def.bars.length;
  tr.stopAt = at; // el programador en vivo ya no crea notas desde ahí
  playBuffer(tr, buf, at, bar * STEPS * e);
  tr.live.gain.setValueAtTime(1, at);
  tr.live.gain.linearRampToValueAtTime(0, at + 0.03);
  // la grabación ya trae su reverb: se apaga el envío en vivo (su cola sigue sonando sola)
  tr.send.gain.setValueAtTime(tr.def.reverb, at);
  tr.send.gain.linearRampToValueAtTime(0, at + 0.03);
  setTimeout(() => { clearInterval(tr.timer); }, Math.max(0, (at - audio().currentTime) * 1000) + 500);
}
// En vivo (mientras se graba, o en navegadores sin OfflineAudioContext), con margen amplio de programación.
function startLive(tr) {
  const c = audio(); const b = buses();
  tr.live = c.createGain(); tr.live.connect(tr.out);
  tr.send = c.createGain(); tr.send.gain.value = tr.def.reverb; tr.out.connect(tr.send); tr.send.connect(b.reverb);
  Object.assign(tr, { bar: 0, step: 0, loop: 0, next: c.currentTime + 0.1 });
  tr.timer = setInterval(() => schedule(tr), 50);
}
function schedule(tr) {
  const c = audio(); if (!c || c.state !== "running") return;
  const e = 60 / tr.def.bpm / 2;
  if (tr.next < c.currentTime + 0.02) tr.next = c.currentTime + 0.05; // tras una pausa o un atraso
  while (tr.next < c.currentTime + 0.4 && !(tr.stopAt && tr.next >= tr.stopAt - 0.001)) {
    tr.def.step(c, tr.live, tr.def.bars[tr.bar], tr.step, tr.next, e, tr.loop);
    tr.next += e;
    tr.step += 1;
    if (tr.step >= STEPS) { tr.step = 0; tr.bar += 1; if (tr.bar >= tr.def.bars.length) { tr.bar = 0; tr.loop += 1; } }
  }
}
function stopTrack(tr, fade = 0.8) {
  const c = audio(); if (!tr || !c) return;
  clearInterval(tr.timer);
  const t = c.currentTime;
  tr.out.gain.cancelScheduledValues(t);
  tr.out.gain.setValueAtTime(Math.max(tr.out.gain.value, 0.0001), t);
  tr.out.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  if (tr.src) tr.src.stop(t + fade + 0.05);
  setTimeout(() => { tr.out.disconnect(); tr.live?.disconnect(); tr.send?.disconnect(); }, (fade + 2.5) * 1000);
}

function sync() {
  const want = getSettings().music && isUnlocked() ? wanted : null;
  if (current?.name === want) return;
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
  const c = audio(); if (!c || !duck) return;
  const t = c.currentTime;
  duck.gain.cancelScheduledValues(t);
  duck.gain.setTargetAtTime(0.3, t, 0.05);
  duck.gain.setTargetAtTime(1, t + seconds, 0.3);
}

// Al salir de la app se pausa todo el audio.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    const c = audio(); if (!c || !isUnlocked()) return;
    if (document.hidden) c.suspend(); else c.resume();
  });
}
