// Genera los efectos de sonido de VocaFlow (public/sfx/*.mp3) con síntesis propia, sin muestras ni servicios externos.
// Uso: npm run sfx   (requiere ffmpeg para pasar de WAV a MP3)
// Todo es determinista (ruido con semilla fija): correrlo dos veces da los mismos archivos.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sfx");
const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // nota MIDI → Hz

// ---------- utilidades ----------
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
// Siempre con 3 s de margen para que ninguna cola se corte; el silencio sobrante se recorta al final.
const buffer = (sec) => new Float32Array(Math.ceil((sec + 3) * SR));
const at = (t) => Math.floor(t * SR);
// Fundido final de cada voz (último 20 %) para que ninguna se corte de golpe (evita "clics").
const taper = (n, len) => (n < len * 0.8 ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (n - len * 0.8)) / (len * 0.2)));

// Filtro de estado variable (TPT): estable aunque el corte cambie en cada muestra.
function svf() {
  let ic1 = 0, ic2 = 0;
  return (x, cutoff, q = 0.7) => {
    const g = Math.tan((Math.PI * Math.min(cutoff, SR * 0.45)) / SR);
    const k = 1 / q;
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
    return { low: v2, band: v1, high: x - k * v1 - v2 };
  };
}

// Reverb pequeña tipo Freeverb (8 peines + 4 pasa-todo), mono.
function reverb(input, { size = 0.82, damp = 0.3, wet = 0.25, tail = 1.2 } = {}) {
  const out = new Float32Array(input.length + at(tail));
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((n) => ({ b: new Float32Array(n), i: 0, f: 0 }));
  const alls = [556, 441, 341, 225].map((n) => ({ b: new Float32Array(n), i: 0 }));
  for (let n = 0; n < out.length; n++) {
    const x = (n < input.length ? input[n] : 0) * 0.015;
    let s = 0;
    for (const c of combs) {
      const y = c.b[c.i];
      c.f = y * (1 - damp) + c.f * damp;
      c.b[c.i] = x + c.f * size;
      c.i = (c.i + 1) % c.b.length;
      s += y;
    }
    for (const a of alls) {
      const y = a.b[a.i];
      a.b[a.i] = s + y * 0.5;
      a.i = (a.i + 1) % a.b.length;
      s = y - s;
    }
    out[n] = (n < input.length ? input[n] : 0) + s * wet;
  }
  return out;
}

// ---------- instrumentos ----------
// Marimba / madera: fundamental + parciales inarmónicos que se apagan rápido.
function marimba(buf, t, f, amp = 0.5, decay = 0.35) {
  const parts = [[1, 1, decay], [3.93, 0.28, decay * 0.25], [9.2, 0.08, decay * 0.1]];
  const s = at(t), len = at(decay * 6);
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    const atk = Math.min(1, tt / 0.002);
    let v = 0;
    for (const [r, a, d] of parts) v += Math.sin(2 * Math.PI * f * r * tt) * a * Math.exp(-tt / d);
    buf[s + n] += v * amp * atk * taper(n, len);
  }
}

// Campana FM: brillante al inicio y cada vez más pura.
function bell(buf, t, f, amp = 0.4, decay = 0.9, ratio = 3.5, index = 3) {
  const s = at(t), len = at(decay * 5);
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    const env = Math.min(1, tt / 0.003) * Math.exp(-tt / decay);
    const idx = index * Math.exp(-tt / (decay * 0.35));
    const mod = Math.sin(2 * Math.PI * f * ratio * tt) * idx;
    buf[s + n] += Math.sin(2 * Math.PI * f * tt + mod) * env * amp * taper(n, len);
  }
}

// Cuerda pulsada (Karplus-Strong): arpa / kalimba.
function pluck(buf, t, f, amp = 0.5, sustain = 0.996, bright = 0.5) {
  const period = Math.max(2, Math.round(SR / f));
  const line = new Float32Array(period);
  const lp = svf();
  for (let i = 0; i < period; i++) line[i] = lp(rnd(), 1200 + bright * 8000).low;
  let idx = 0, prev = 0;
  const s = at(t), len = at(2.5);
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const y = line[idx];
    const avg = (y + prev) * 0.5 * sustain;
    prev = y;
    line[idx] = avg;
    idx = (idx + 1) % period;
    buf[s + n] += y * amp * taper(n, len);
  }
}

// Gota de agua: seno cuyo tono sube muy rápido (sonido de burbuja).
function drop(buf, t, f0 = 700, rise = 2.2, dur = 0.06, amp = 0.6) {
  const s = at(t), len = at(dur * 2.5);
  let ph = 0;
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    const f = f0 * Math.pow(rise, Math.min(1, tt / dur));
    ph += (2 * Math.PI * f) / SR;
    const env = Math.min(1, tt / 0.0015) * Math.exp(-tt / (dur * 0.55));
    buf[s + n] += Math.sin(ph) * env * amp * taper(n, len);
  }
}

// Metal brillante (tipo trompeta suave): dos sierras desafinadas con filtro que se abre.
function brass(buf, t, f, dur, amp = 0.25) {
  const s = at(t), len = at(dur + 0.4);
  const lp = svf();
  let p1 = 0, p2 = 0;
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    p1 = (p1 + (f * 1.003) / SR) % 1; p2 = (p2 + (f * 0.997) / SR) % 1;
    const saw = (p1 * 2 - 1) + (p2 * 2 - 1);
    const env = Math.min(1, tt / 0.02) * (tt < dur ? 1 : Math.exp(-(tt - dur) / 0.12));
    const cut = 600 + 3400 * Math.min(1, tt / 0.08) * Math.exp(-tt / 0.9) + f;
    buf[s + n] += lp(saw, cut, 0.9).low * env * amp * taper(n, len);
  }
}

// Colchón suave (acorde sostenido).
function pad(buf, t, freqs, dur, amp = 0.08) {
  const s = at(t), len = at(dur);
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    const env = Math.min(1, tt / 0.15) * Math.min(1, (dur - tt) / 0.5);
    let v = 0;
    for (const f of freqs) v += Math.sin(2 * Math.PI * f * tt) + 0.3 * Math.sin(2 * Math.PI * f * 2 * tt + 0.5);
    buf[s + n] += v * env * amp;
  }
}

// Ruido filtrado con corte variable: fn(tt) devuelve {cut, gain}.
function noise(buf, t, dur, fn, q = 1.2, mode = "band") {
  const s = at(t), len = at(dur);
  const f = svf();
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const { cut, gain } = fn(n / SR, dur);
    buf[s + n] += f(rnd(), cut, q)[mode] * gain;
  }
}

// Destellos: campanitas muy agudas y cortas.
function sparkle(buf, t, count, spread, amp = 0.08) {
  const notes = [96, 98, 100, 103, 105, 108];
  for (let i = 0; i < count; i++) {
    const when = t + (i / count) * spread + Math.abs(rnd()) * 0.02;
    bell(buf, when, N(notes[Math.floor(Math.abs(rnd()) * notes.length)]), amp * (1 - (i / count) * 0.5), 0.18, 2.01, 1.2);
  }
}

// Golpe grave (bombo/timbal suave).
function thump(buf, t, f0 = 110, amp = 0.6, decay = 0.25) {
  const s = at(t), len = at(decay * 5);
  let ph = 0;
  for (let n = 0; n < len && s + n < buf.length; n++) {
    const tt = n / SR;
    const f = f0 * (1 + 1.5 * Math.exp(-tt / 0.03));
    ph += (2 * Math.PI * f) / SR;
    buf[s + n] += Math.sin(ph) * Math.exp(-tt / decay) * amp * taper(n, len);
  }
}

// ---------- efectos ----------
const SFX = {
  // Toque: gota pequeña y suave (no cansa aunque suene muchas veces).
  tap() {
    const b = buffer(0.14);
    drop(b, 0, 620, 2.0, 0.035, 0.55);
    marimba(b, 0.002, N(91), 0.12, 0.04);
    return reverb(b, { wet: 0.08, tail: 0.15 });
  },
  // Acierto: dos notas de campana hacia arriba (tercera mayor + quinta) con destellos.
  correct() {
    const b = buffer(0.9);
    marimba(b, 0, N(84), 0.35, 0.22);
    bell(b, 0, N(88), 0.3, 0.35, 3.5, 2);
    marimba(b, 0.085, N(91), 0.4, 0.3);
    bell(b, 0.085, N(95), 0.32, 0.5, 3.5, 2.2);
    sparkle(b, 0.12, 4, 0.18, 0.05);
    return reverb(b, { wet: 0.22, tail: 0.6 });
  },
  // Error: dos golpes de madera graves que bajan, suaves (sin zumbido molesto).
  wrong() {
    const b = buffer(0.7);
    const lp = svf();
    const tmp = buffer(0.7);
    marimba(tmp, 0, N(57), 0.6, 0.16);
    marimba(tmp, 0.13, N(52), 0.65, 0.24);
    thump(tmp, 0.13, 75, 0.25, 0.08);
    for (let n = 0; n < tmp.length; n++) b[n] = lp(tmp[n], 1800, 0.6).low;
    return reverb(b, { wet: 0.12, tail: 0.3 });
  },
  // Mostrar significado: la carta gira ("fwip") y suena una campanita.
  reveal() {
    const b = buffer(0.7);
    noise(b, 0, 0.16, (tt, d) => ({ cut: 700 + 5000 * (tt / d), gain: 0.5 * Math.sin(Math.PI * (tt / d)) }), 1.8);
    bell(b, 0.09, N(86), 0.22, 0.4, 2.0, 1.5);
    bell(b, 0.09, N(93), 0.1, 0.3, 2.0, 1);
    return reverb(b, { wet: 0.25, tail: 0.6 });
  },
  // Carta nueva a la colección: arpegio de kalimba y destellos.
  collect() {
    const b = buffer(1.1);
    [79, 83, 86, 91].forEach((m, i) => {
      pluck(b, i * 0.055, N(m), 0.42, 0.9965, 0.7);
      bell(b, i * 0.055, N(m + 12), 0.07, 0.3, 3.0, 1);
    });
    sparkle(b, 0.22, 6, 0.35, 0.05);
    return reverb(b, { wet: 0.28, tail: 0.8 });
  },
  // Subir de nivel: fanfarria de metales con timbal y campanas.
  levelup() {
    const b = buffer(2.0);
    const seq = [[72, 0, 0.1], [76, 0.1, 0.1], [79, 0.2, 0.1], [84, 0.3, 0.75]];
    for (const [m, t, d] of seq) brass(b, t, N(m), d, 0.16);
    brass(b, 0.3, N(76), 0.75, 0.1);
    brass(b, 0.3, N(79), 0.75, 0.1);
    thump(b, 0, 65, 0.45, 0.3);
    thump(b, 0.3, 65, 0.55, 0.45);
    [84, 88, 91, 96, 100].forEach((m, i) => bell(b, 0.32 + i * 0.07, N(m), 0.12, 0.6, 3.5, 1.5));
    sparkle(b, 0.7, 8, 0.6, 0.05);
    return reverb(b, { wet: 0.3, tail: 1.2 });
  },
  // Lección/prueba terminada: melodía de victoria en marimba sobre un acorde.
  complete() {
    const b = buffer(2.2);
    const mel = [[79, 0], [84, 0.1], [88, 0.2], [91, 0.3], [88, 0.48], [91, 0.58], [96, 0.7]];
    mel.forEach(([m, t], i) => {
      marimba(b, t, N(m), i === mel.length - 1 ? 0.45 : 0.34, i === mel.length - 1 ? 0.6 : 0.25);
      if (i === mel.length - 1) bell(b, t, N(m), 0.2, 0.9, 3.5, 2);
    });
    pad(b, 0.66, [N(60), N(64), N(67), N(72)], 1.4, 0.035);
    thump(b, 0.7, 70, 0.35, 0.3);
    sparkle(b, 0.75, 8, 0.6, 0.045);
    return reverb(b, { wet: 0.3, tail: 1.3 });
  },
  // Reclamar recompensa (conchas): dos campanas rápidas y brillantes.
  claim() {
    const b = buffer(0.9);
    bell(b, 0, N(95), 0.35, 0.18, 2.0, 2.5);
    marimba(b, 0, N(83), 0.2, 0.08);
    bell(b, 0.075, N(100), 0.4, 0.45, 2.0, 2.5);
    marimba(b, 0.075, N(88), 0.25, 0.15);
    sparkle(b, 0.12, 5, 0.25, 0.05);
    return reverb(b, { wet: 0.22, tail: 0.6 });
  },
  // Cofre: crujido de madera, golpe y cascada mágica de arpa.
  chest() {
    const b = buffer(2.2);
    noise(b, 0, 0.32, (tt, d) => ({ cut: 180 + 500 * (tt / d) + 120 * Math.sin(tt * 90), gain: 0.55 * Math.sin(Math.PI * (tt / d)) }), 6);
    thump(b, 0.3, 90, 0.5, 0.12);
    const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98];
    scale.forEach((m, i) => pluck(b, 0.36 + i * 0.045, N(m), 0.3, 0.9968, 0.8));
    bell(b, 0.9, N(96), 0.18, 0.9, 3.5, 2);
    bell(b, 0.9, N(91), 0.12, 0.9, 3.5, 2);
    pad(b, 0.86, [N(72), N(76), N(79), N(84)], 1.1, 0.03);
    sparkle(b, 0.9, 10, 0.7, 0.05);
    return reverb(b, { wet: 0.32, tail: 1.3 });
  },
  // Cambio de pantalla: ráfaga de aire con burbujas al final.
  whoosh() {
    const b = buffer(0.75);
    noise(b, 0, 0.5, (tt, d) => {
      const x = tt / d;
      return { cut: 300 + 2600 * Math.sin(Math.PI * Math.min(1, x * 1.1)), gain: 0.7 * Math.pow(Math.sin(Math.PI * x), 1.6) };
    }, 1.4);
    drop(b, 0.36, 500, 2.3, 0.04, 0.22);
    drop(b, 0.43, 700, 2.1, 0.035, 0.18);
    drop(b, 0.5, 900, 2.0, 0.03, 0.14);
    return reverb(b, { wet: 0.2, tail: 0.5 });
  },
  // Lanzar burbuja (reto): burbujeo que crece y un "fium" de aire al soltarla.
  throw() {
    const b = buffer(0.8);
    [0, 0.05, 0.1, 0.14, 0.18].forEach((t, i) => drop(b, t, 380 + i * 90, 2.0, 0.04, 0.16 + i * 0.03));
    noise(b, 0.24, 0.34, (tt, d) => {
      const x = tt / d;
      return { cut: 500 + 3800 * x, gain: 0.75 * Math.pow(Math.sin(Math.PI * x), 1.3) };
    }, 2.2);
    return reverb(b, { wet: 0.18, tail: 0.4 });
  },
  // Burbuja que revienta en la cara: "¡plop!" con salpicadura de gotitas.
  pop() {
    const b = buffer(0.9);
    drop(b, 0, 260, 3.4, 0.05, 0.9);
    noise(b, 0, 0.09, (tt, d) => ({ cut: 2600 - 1600 * (tt / d), gain: 0.85 * (1 - tt / d) }), 0.9);
    thump(b, 0, 120, 0.4, 0.07);
    [0.05, 0.08, 0.11, 0.15, 0.2, 0.26].forEach((t, i) => drop(b, t, 900 + ((i * 337) % 700), 2.2, 0.03, 0.22 - i * 0.025));
    return reverb(b, { wet: 0.22, tail: 0.45 });
  },
  // Golpe cómico: resorte que baja ("boing") y tambalea.
  boing() {
    const b = buffer(0.9);
    const len = at(0.7);
    let ph = 0;
    for (let n = 0; n < len; n++) {
      const tt = n / SR;
      const f = 520 * Math.pow(0.42, tt / 0.7) * (1 + 0.12 * Math.sin(2 * Math.PI * 11 * tt));
      ph += (2 * Math.PI * f) / SR;
      const env = Math.min(1, tt / 0.006) * Math.exp(-tt * 3.2) * taper(n, len);
      b[n] += 0.42 * env * (Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
    }
    return reverb(b, { wet: 0.14, tail: 0.35 });
  },
};

// ---------- salida ----------
function finish(input, maxSec = 3) {
  // Pasa-altos a 70 Hz (quita retumbe y offset), recorta lo que queda por debajo de -40 dB,
  // limita la duración, normaliza a -1 dBFS y termina con un fundido de 120 ms.
  const hp = svf();
  const x = input.map((v) => hp(v, 70, 0.7).high);
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  let end = x.length;
  while (end > 1 && Math.abs(x[end - 1]) < peak * 0.01) end--;
  const len = Math.min(end + at(0.12), at(maxSec), x.length);
  const y = new Float32Array(len);
  const gain = peak > 0 ? 0.891 / peak : 1;
  const fade = at(0.12);
  for (let n = 0; n < len; n++) {
    const f = n > len - fade ? (len - n) / fade : 1;
    y[n] = x[n] * gain * f;
  }
  return y;
}

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const tmp = join(tmpdir(), `vocaflow-sfx-${process.pid}`);
mkdirSync(tmp, { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });
const only = process.argv.slice(2);
for (const [name, make] of Object.entries(SFX)) {
  if (only.length && !only.includes(name)) continue;
  seed = 12345 + name.length * 977; // cada efecto con su propia semilla fija
  const samples = finish(make());
  const w = join(tmp, `${name}.wav`);
  writeFileSync(w, wav(samples));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", w, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "128k", join(OUT_DIR, `${name}.mp3`)]);
  console.log(`${name}.mp3  ${(samples.length / SR).toFixed(2)} s`);
}
rmSync(tmp, { recursive: true, force: true });
