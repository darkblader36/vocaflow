import { isHangul, syllableSound } from "./hangul.js";
// Japonés: sonidos en letras normales (romaji) para las fichas de "arma la palabra" y para revisar respuestas.
const ROWS = {
  "": "あいうえお", k: "かきくけこ", s: "さしすせそ", t: "たちつてと", n: "なにぬねの", h: "はひふへほ", m: "まみむめも", r: "らりるれろ",
  g: "がぎぐげご", z: "ざじずぜぞ", d: "だぢづでど", b: "ばびぶべぼ", p: "ぱぴぷぺぽ",
};
const MONO = { や: "ya", ゆ: "yu", よ: "yo", わ: "wa", を: "o", ん: "n", ゔ: "vu", っ: "·", ー: "—" };
Object.entries(ROWS).forEach(([c, row]) => [...row].forEach((k, i) => { MONO[k] = c + "aiueo"[i]; }));
Object.assign(MONO, { し: "shi", ち: "chi", つ: "tsu", ふ: "fu", じ: "ji", ぢ: "ji", づ: "zu" });
const SMALL = { ゃ: "ya", ゅ: "yu", ょ: "yo", ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" };

export const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));

// "きょう" → ["きょ", "う"]: cada ficha es un sonido.
export const morae = (kana) => kana.match(/.[ゃゅょぁぃぅぇぉャュョァィゥェォ]?/gu) || [];

// Sonido de una ficha: "きょ" → "kyo", "ティ" → "ti", "물" → "mul". La pausa (っ) y el alargamiento (ー) llevan un signo.
export function moraSound(m) {
  if (isHangul(m)) return syllableSound(m);
  const [a, small] = [...toHiragana(m)];
  const base = MONO[a] || a;
  if (!small) return base;
  const s = SMALL[small];
  if (/y/.test(s)) return /^(shi|chi|ji)$/.test(base) ? base.slice(0, -1) + s[1] : base.slice(0, -1) + s;
  if (a === "う") return "w" + s;
  return base.slice(0, -1) + s;
}

// Deja igual las distintas formas de escribir lo mismo: shi/si, tsu/tu, tōkyō/toukyou/tokyo, konnichiwa/kon'nichiwa.
export const romajiKey = (s) => s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")
  .replace(/tch|cch/g, "tty").replace(/shi/g, "si").replace(/sh/g, "sy").replace(/chi/g, "ti").replace(/ch/g, "ty").replace(/ttyi/g, "tti").replace(/tsu/g, "tu")
  .replace(/fu/g, "hu").replace(/ji/g, "zi").replace(/jy?/g, "zy").replace(/dzu|du/g, "zu").replace(/wo/g, "o")
  .replace(/m(?=[bp])/g, "n").replace(/o[ou]+/g, "o").replace(/([aeiu])\1+/g, "$1").replace(/nn+/g, "n");

// Lo mismo, pero a partir de la lectura en kana.
export const kanaKey = (kana) => {
  let out = "", double = false;
  for (const m of morae(kana)) {
    const s = moraSound(m);
    if (s === "·") { double = true; continue; }
    if (s === "—") { out += out.slice(-1); continue; }
    if (!/^[a-z]/.test(s)) continue;
    out += (double ? s[0] : "") + s; double = false;
  }
  return romajiKey(out);
};
