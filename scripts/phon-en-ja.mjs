// Curso inglés → japonés: revisa que cada palabra tenga su lectura y que kana y romaji digan lo mismo.
// Uso: node scripts/phon-en-ja.mjs
import words from "../src/locales/en-ja/words.js";
import tricks from "../src/locales/en-ja/tricks.js";
import tips from "../src/locales/en-ja/tips.js";
import { kanaKey, romajiKey } from "../src/lib/kana.js";

// は y へ se leen "wa" y "e" cuando son partículas: vale cualquiera de las dos lecturas.
const readings = (kana) => [...kana].reduce((all, c) => (/[はへ]/.test(c) ? all.flatMap((x) => [x + c, x + (c === "は" ? "わ" : "え")]) : all.map((x) => x + c)), [""]);
let bad = 0;
const say = (...a) => { bad++; console.log(...a); };
for (const [key, v] of Object.entries(words)) {
  const [head, phon, , , ex, , exRoma] = v;
  if (v.length !== 7) say(key, "debe tener 7 columnas");
  const [first, last] = phon.includes(" · ") ? phon.split(" · ") : [head, phon];
  if (!/^[ぁ-んァ-ヶー、？]+$/.test(first)) say(key, "lectura en kana:", first);
  if (!/^[A-Za-zāīūēōŌ' ,?-]+$/.test(last)) say(key, "romaji:", last);
  if (!readings(first).some((r) => kanaKey(r) === romajiKey(last))) say(key, head, "no coincide:", first, last);
  if (!exRoma || /[ぁ-ヿ一-龯]/.test(exRoma) || !/[ぁ-ヿ一-龯]/.test(ex)) say(key, "frase:", ex, exRoma);
}
Object.entries(tricks).forEach(([k, [v]]) => { if (!/ · [a-zā-ū ]+$/.test(v)) say("truco", k, v); });
Object.entries(tips).forEach(([k, t]) => t.screens.forEach((s) => s.examples.forEach(([ja, en]) => { if (!/[ぁ-ヿ一-龯]/.test(ja) || !en.includes(" — ")) say("tip", k, ja); })));
console.log(bad ? `${bad} por revisar` : `Todo bien: ${Object.keys(words).length} palabras ✓`);
process.exit(bad ? 1 : 0);
