// Audio: voz del navegador (speechSynthesis) y sonidos de acierto/fallo (Web Audio, sin archivos).
export function speakWord(text, rate = 0.85) {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = rate;
    window.speechSynthesis.speak(u);
  } catch (e) { console.warn(e); }
}

let sharedCtx = null;
function getCtx() {
  if (!sharedCtx) { const C = window.AudioContext || window.webkitAudioContext; if (C) sharedCtx = new C(); }
  return sharedCtx;
}
function playTone(f1, f2, dur, type, vol) {
  try {
    const ctx = getCtx(); if (!ctx) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(f1, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) { console.warn(e); }
}
export const playPositive = () => { playTone(660, 990, 0.14, "sine", 0.16); setTimeout(() => playTone(880, 1320, 0.16, "sine", 0.14), 100); };
export const playNegative = () => playTone(320, 180, 0.3, "sawtooth", 0.1);

export const SLOW_RATE = 0.5;
