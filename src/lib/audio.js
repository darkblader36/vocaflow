// Voz en el idioma que se aprende: primero el audio grabado (lib/voice.js) y, si no hay, la voz del teléfono
// (speechSynthesis). También atajos a los efectos de sonido.
import { sfx, resetAudio, audioDead } from "./sound";
import { duckMusic, resumeMusic } from "./music";
import { teaches } from "./i18n";
import { playVoice, stopVoice, preloadVoice, unlockPlayer, resetPlayer, logSound, RECORDED } from "./voice";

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
const ACCENTS = { en: "en-US", es: "es-MX", fr: "fr-FR", de: "de-DE", ja: "ja-JP", it: "it-IT", ko: "ko-KR" };
const accent = (l, tg) => (l.replace("_", "-").toLowerCase() === ACCENTS[tg].toLowerCase() ? 0 : tg !== "es" ? 2 : /^es[-_](US|419)$/i.test(l) ? 2 : /^es[-_]ES$/i.test(l) ? 5 : 3);
let voicesOf = {}; // por idioma: un reto puede ser en otro idioma que el del curso abierto
let noRate = new Set();
try { noRate = new Set(JSON.parse(localStorage.getItem(NO_RATE_KEY) || "[]")); } catch (e) { /* nada */ }

function voicesFor(tg) {
  if (voicesOf[tg]?.length) return voicesOf[tg];
  try {
    const all = window.speechSynthesis?.getVoices() || [];
    const own = all.filter((v) => new RegExp(`^${tg}([-_]|$)`, "i").test(v.lang));
    const score = (v) =>
      accent(v.lang, tg) + (v.localService ? 0 : 1) + (/novelty|whisper|bells|bad news|jester|zarvox|trinoids|albert|bubbles|boing|cellos|organ|superstar|wobble/i.test(v.name) ? 10 : 0);
    return (voicesOf[tg] = own.sort((a, b) => score(a) - score(b)));
  } catch (e) { return []; }
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  voicesFor(TARGET);
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { voicesOf = {}; });
}

const keyOf = (v) => (v ? v.voiceURI || v.name : "default");
function pickVoice(slow, voices) {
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
export function speakLater(text, ms = 300, rate, tg) {
  clearTimeout(pending);
  preloadVoice([text], tg || TARGET);
  pending = setTimeout(() => speakWord(text, rate, tg), ms);
}
export function stopSpeech() {
  clearTimeout(pending); pending = null;
  spoken += 1;
  stopVoice();
  try { window.speechSynthesis?.cancel(); } catch (e) { /* nada */ }
}

// Calienta los audios de una lección, prueba o reto.
export function preloadWords(texts, tg = TARGET) {
  if (!RECORDED.includes(tg)) phoneNeeded = true; // reto en otro idioma: el siguiente toque abre la voz del teléfono
  preloadVoice(texts, tg);
}

let spoken = 0; // número de audio: si se pide otro, los reintentos del anterior se cancelan
export async function speakWord(text, rate = NORMAL_RATE, tg = TARGET) {
  clearTimeout(pending); pending = null;
  const mine = ++spoken;
  if (!text) return;
  const slow = rate < 0.7;
  if (!RECORDED.includes(tg)) { phoneVoice(text, rate, tg, mine); return; } // sin esperas: sigue siendo parte del toque
  const seconds = await playVoice(text, tg, slow ? 0.75 : 1);
  if (mine !== spoken) return;
  if (seconds !== null) { if (seconds) duckMusic(seconds + 0.2); return; }
  phoneVoice(text, rate, tg, mine);
}

// El iPhone solo deja hablar al teléfono si la primera vez fue dentro de un toque: se "abre" con una frase muda.
// Solo si hace falta: en iOS usar la voz del teléfono interrumpe los demás sonidos de la página.
let opened = false;
let phoneNeeded = !RECORDED.includes(TARGET);
export function unlockVoice() {
  unlockPlayer();
  if (opened || !(phoneNeeded || audioDead())) return;
  opened = true;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis?.speak(u);
  } catch (e) { /* sin voz en el teléfono */ }
}

// "Reparar sonido" (Perfil → Ajustes): empieza de cero la música, los efectos y la voz. Llamar dentro de un toque.
export function repairSound() {
  stopSpeech();
  resetPlayer(); unlockPlayer();
  if (resetAudio()) resumeMusic();
  setTimeout(() => sfx("correct"), 500);
}

const talking = []; // Safari corta la voz si nadie guarda la frase
function phoneVoice(text, rate, tg, mine, retry = false) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const slow = rate < 0.7;
    const voices = voicesFor(tg);
    const voice = retry ? null : pickVoice(slow, voices); // si esa voz no sonó, la que el teléfono elija
    // Si ninguna voz respeta la velocidad, en frases se separan las palabras con pausas.
    const allIgnore = slow && voices.length > 0 && voices.every((v) => noRate.has(keyOf(v)));
    const parts = allIgnore && /\s/.test(text.trim()) ? text.trim().split(/\s+/) : [text];
    const busy = synth.speaking || synth.pending;
    if (busy || retry) synth.cancel();
    if (synth.paused) synth.resume();
    duckMusic(slow ? 2.2 + parts.length * 0.3 : 1.4);
    let started = false;
    if (!retry) logSound({ w: text, how: `teléfono (${voices.length} voces)` });
    const go = () => mine === spoken && parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || ACCENTS[tg];
      u.rate = rate;
      if (parts.length === 1) measure(u, voice, text, slow);
      u.addEventListener("start", () => { started = true; });
      talking.push(u); if (talking.length > 12) talking.shift();
      synth.speak(u);
      if (i < parts.length - 1) { // pausa breve entre palabras
        const gap = new SpeechSynthesisUtterance(" ");
        gap.volume = 0; gap.rate = 0.6;
        synth.speak(gap);
      }
    });
    // Algunos navegadores descartan el audio (o su velocidad) si se habla justo después de cancelar.
    if (busy || retry) setTimeout(go, 80); else go();
    // A veces se queda callado sin avisar: si no empezó, un segundo intento.
    if (!retry) setTimeout(() => { if (!started && mine === spoken) phoneVoice(text, rate, tg, mine, true); }, 1500);
  } catch (e) { console.warn(e); }
}

export const playPositive = () => sfx("correct");
export const playNegative = () => sfx("wrong");
