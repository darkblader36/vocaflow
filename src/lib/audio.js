// Voz en el idioma que se aprende (speechSynthesis del navegador) y atajos a los efectos de sonido.
import { sfx } from "./sound";
import { duckMusic } from "./music";
import { teaches } from "./i18n";

export const NORMAL_RATE = 0.85;
export const SLOW_RATE = 0.5;
// Botón de audio lento: en pausa por decisión del dueño (la función sigue aquí; poner true para mostrarlo otra vez).
export const SHOW_SLOW_AUDIO = false;
// Pausa entre un ejercicio y el siguiente antes de que suene el audio nuevo.
export const NEXT_AUDIO_DELAY = 600;

// --- Elección de voz ---------------------------------------------------------------------------
// Muchos teléfonos ignoran `rate` (la velocidad) si no se elige una voz explícita, o si la voz es
// "de red". Por eso elegimos una voz en inglés instalada en el teléfono y comprobamos con el
// tiempo real de cada audio que el modo lento sí suene más lento. Si una voz no hace caso a la
// velocidad, se recuerda (localStorage) y el modo lento usa la siguiente.
const NO_RATE_KEY = "vocaflow.voice.norate.v1";
const TARGET = teaches();
// Acento preferido: inglés de EE. UU.; español de México y luego otro de América; francés de Francia…
const ACCENT = { en: "en-US", es: "es-MX", fr: "fr-FR", de: "de-DE", ja: "ja-JP", it: "it-IT", ko: "ko-KR" }[TARGET];
const accent = (l) => (l.replace("_", "-").toLowerCase() === ACCENT.toLowerCase() ? 0 : TARGET !== "es" ? 2 : /^es[-_](US|419)$/i.test(l) ? 2 : /^es[-_]ES$/i.test(l) ? 5 : 3);
let voices = [];
let noRate = new Set();
try { noRate = new Set(JSON.parse(localStorage.getItem(NO_RATE_KEY) || "[]")); } catch (e) { /* nada */ }

function loadVoices() {
  try {
    const all = window.speechSynthesis?.getVoices() || [];
    const own = all.filter((v) => new RegExp(`^${TARGET}([-_]|$)`, "i").test(v.lang));
    const score = (v) =>
      accent(v.lang) + (v.localService ? 0 : 1) + (/novelty|whisper|bells|bad news|jester|zarvox|trinoids|albert|bubbles|boing|cellos|organ|superstar|wobble/i.test(v.name) ? 10 : 0);
    voices = own.sort((a, b) => score(a) - score(b));
  } catch (e) { voices = []; }
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

const keyOf = (v) => (v ? v.voiceURI || v.name : "default");
function pickVoice(slow) {
  if (!voices.length) loadVoices();
  if (!slow) return voices[0] || null;
  return voices.find((v) => !noRate.has(keyOf(v))) || voices[0] || null;
}

// Milisegundos por letra de cada voz a velocidad normal (para comparar con el modo lento).
const msPerChar = {};
function measure(u, voice, text, slow) {
  const k = keyOf(voice);
  let t0 = 0;
  u.onstart = () => { t0 = performance.now(); };
  u.onend = () => {
    if (!t0) return;
    const per = (performance.now() - t0) / Math.max(3, text.length);
    if (!slow) { msPerChar[k] = msPerChar[k] ? msPerChar[k] * 0.6 + per * 0.4 : per; return; }
    const known = Object.values(msPerChar);
    const base = msPerChar[k] || (known.length ? known.reduce((a, b) => a + b, 0) / known.length : 0);
    if (base && per < base * 1.25 && !noRate.has(k)) { // no se oyó más lento: probar otra voz la próxima vez
      noRate.add(k);
      try { localStorage.setItem(NO_RATE_KEY, JSON.stringify([...noRate])); } catch (e) { /* nada */ }
    }
  };
}

// --- Hablar ------------------------------------------------------------------------------------
// Voz programada (p. ej. repetir la palabra tras comprobar). Se cancela al pasar al siguiente ejercicio
// para que el audio de uno no suene encima del siguiente.
let pending = null;
export function speakLater(text, ms = 300, rate) {
  clearTimeout(pending);
  pending = setTimeout(() => speakWord(text, rate), ms);
}
export function stopSpeech() {
  clearTimeout(pending); pending = null;
  try { window.speechSynthesis?.cancel(); } catch (e) { /* nada */ }
}

export function speakWord(text, rate = NORMAL_RATE) {
  clearTimeout(pending); pending = null;
  try {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;
    const slow = rate < 0.7;
    const voice = pickVoice(slow);
    // Si ninguna voz respeta la velocidad, en frases se separan las palabras con pausas.
    const allIgnore = slow && voices.length > 0 && voices.every((v) => noRate.has(keyOf(v)));
    const parts = allIgnore && /\s/.test(text.trim()) ? text.trim().split(/\s+/) : [text];
    const busy = synth.speaking || synth.pending;
    synth.cancel();
    duckMusic(slow ? 2.2 + parts.length * 0.3 : 1.4);
    const go = () => parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || ACCENT;
      u.rate = rate;
      if (parts.length === 1) measure(u, voice, text, slow);
      synth.speak(u);
      if (i < parts.length - 1) { // pausa breve entre palabras
        const gap = new SpeechSynthesisUtterance(" ");
        gap.volume = 0; gap.rate = 0.6;
        synth.speak(gap);
      }
    });
    // Algunos navegadores descartan el audio (o su velocidad) si se habla justo después de cancelar.
    if (busy) setTimeout(go, 60); else go();
  } catch (e) { console.warn(e); }
}

export const playPositive = () => sfx("correct");
export const playNegative = () => sfx("wrong");
