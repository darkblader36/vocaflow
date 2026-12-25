// Curso japonés → coreano: lectura en katakana a partir del hangul (reglas y excepciones en src/lib/hangul.js).
// Uso: node scripts/phon-ja-ko.mjs "texto" · node scripts/phon-ja-ko.mjs --check (revisa todo el paquete)
import { isHangul, kana } from "../src/lib/hangul.js";

const LETTERS = [["3D", "스리디"], ["CD", "시디"], ["비타민 C", "비타민 시"]]; // siglas: como se leen en coreano
const MARKS = { ".": "。", ",": "、", "?": "？", "!": "！" };
export const phon = (text) => kana(LETTERS.reduce((t, [a, b]) => t.replaceAll(a, b), text)).replace(/[.,?!]/g, (c) => MARKS[c]).replace(/([。、？！]) /g, "$1");

if (process.argv[2] !== "--check") { if (process.argv[1]?.endsWith("phon-ja-ko.mjs")) console.log(phon(process.argv.slice(2).join(" "))); }
else if (process.argv[1].endsWith("phon-ja-ko.mjs")) {
  const load = async (f) => (await import(`../src/locales/ja-ko/${f}.js`)).default;
  const ko = (await import("../src/locales/en-ko/words.js")).default;
  let bad = 0;
  const say = (...a) => { bad++; console.log(...a); };
  const words = await load("words");
  for (const [key, v] of Object.entries(words)) {
    if (v.length !== 7 || !v[3] || !v[5]) say(key, "incompleta");
    if (v[1] !== phon(v[0])) say(key, v[0], v[1], "→", phon(v[0]));
    if (v[6] !== phon(v[4])) say(key, v[4], v[6]);
    if (v[0] !== ko[key][0] || v[4] !== ko[key][4]) say(key, "la palabra o la frase no es la misma que en en-ko");
    if (/[가-힣A-Za-z]/.test(v[1] + v[6])) say(key, "lectura con letras sin convertir", v[1], v[6]);
  }
  Object.entries(await load("tricks")).forEach(([k, [v]]) => { const [a, b] = v.split(" · "); if (phon(a) !== b) say("truco", k, v, phon(a)); });
  Object.entries(await load("tips")).forEach(([k, t]) => t.screens.forEach((s) => s.examples.forEach(([a, b]) => { if (![...a].some(isHangul) || b.split(" — ")[0] !== phon(a)) say("tip", k, a, b); })));
  console.log(bad ? `${bad} por revisar` : `Todo bien: ${Object.keys(words).length} palabras ✓`);
  process.exitCode = bad ? 1 : 0;
}
