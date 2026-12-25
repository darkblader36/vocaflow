// Curso inglés → coreano: romanización oficial (según cómo suena) a partir del hangul.
// Uso: node scripts/phon-en-ko.mjs "texto" · node scripts/phon-en-ko.mjs --check (revisa todo el paquete)
// Las reglas de lectura y las excepciones (FIX) están en src/lib/hangul.js.
import { isHangul, romanize } from "../src/lib/hangul.js";

export const phon = (text) => romanize(text).replace(/\bCD\b/g, "ssidi");
export const phonSentence = (text) => phon(text).replace(/(^|[.!?…] +|“)([a-z])/g, (_, a, b) => a + b.toUpperCase());

if (process.argv[1]?.endsWith("phon-en-ko.mjs")) {
  if (process.argv[2] !== "--check") console.log(phon(process.argv.slice(2).join(" ")));
  else {
    const load = async (f) => (await import(`../src/locales/en-ko/${f}.js`)).default;
    let bad = 0;
    const say = (...a) => { bad++; console.log(...a); };
    const words = await load("words");
    for (const [key, v] of Object.entries(words)) {
      if (v.length !== 7) say(key, "debe tener 7 columnas");
      if (v[1] !== phon(v[0]).replace("3D", "seuridi")) say(key, v[0], v[1], "→", phon(v[0]));
      if (v[6] !== phonSentence(v[4]).replace("3D", "Seuridi")) say(key, v[4], v[6]);
      if (![...v[4]].some(isHangul) || /\d/.test(v[4].replace("3D", ""))) say(key, "frase:", v[4]);
    }
    Object.entries(await load("tricks")).forEach(([k, [v]]) => { const [a, b] = v.split(" · "); if (phon(a) !== b) say("truco", k, v, phon(a)); });
    Object.entries(await load("tips")).forEach(([k, t]) => t.screens.forEach((s) => s.examples.forEach(([ko, en]) => { if (en.split(" — ")[0] !== phonSentence(ko)) say("tip", k, ko, en); })));
    console.log(bad ? `${bad} por revisar` : `Todo bien: ${Object.keys(words).length} palabras ✓`);
    process.exitCode = bad ? 1 : 0;
  }
}
