// Voz en inglés (speechSynthesis del navegador) y atajos a los efectos de sonido.
import { sfx } from "./sound";
import { duckMusic } from "./music";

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
// Pausa entre un ejercicio y el siguiente antes de que suene el audio nuevo.
export const NEXT_AUDIO_DELAY = 600;

export function speakWord(text, rate = 0.85) {
  clearTimeout(pending); pending = null;
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = rate;
    duckMusic(rate < 0.7 ? 2.2 : 1.4);
    window.speechSynthesis.speak(u);
  } catch (e) { console.warn(e); }
}

export const playPositive = () => sfx("correct");
export const playNegative = () => sfx("wrong");

export const SLOW_RATE = 0.5;
