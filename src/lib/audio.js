// Voz en inglés (speechSynthesis del navegador) y atajos a los efectos de sonido.
import { sfx } from "./sound";
import { duckMusic } from "./music";

export function speakWord(text, rate = 0.85) {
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
