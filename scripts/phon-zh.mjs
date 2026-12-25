// Genera la pronunciación de una palabra o frase en inglés para hablantes de chino: alfabeto fonético (音标) americano,
// como en la escuela y en los diccionarios de China. Parte de los sonidos reales (diccionario CMU, notación ARPAbet).
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-zh.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-zh.mjs --check                  (compara todas las del paquete zh)
// Criterio (el de los diccionarios escolares): e y no ɛ (bed), r y no ɹ, ː en vocal larga, ˈ sílaba fuerte, ˌ media fuerte;
// las palabras de una sílaba no llevan acento.
import { WORDS, arpa } from "./arpa.mjs";

const V = { AA: "ɑː", AE: "æ", AH: "ʌ", AO: "ɔː", AW: "aʊ", AY: "aɪ", EH: "e", ER: "ɜːr", EY: "eɪ", IH: "ɪ", IY: "iː", OW: "oʊ", OY: "ɔɪ", UH: "ʊ", UW: "uː" };
const V0 = { ...V, AH: "ə", ER: "ər", IY: "i", UW: "u" }; // vocales débiles
const C = { B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ", HH: "h", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", P: "p", R: "r", S: "s", SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ" };
const ONSETS = new Set("P L,P R,T R,K L,K R,K W,K Y,B L,B R,D R,G L,G R,G W,F L,F R,G Y,S P,S T,S K,S L,S M,S N,S P R,S P L,S T R,S K R,S K W,SH R,HH Y,M Y,B Y,P Y,V Y,F Y,TH R".split(","));
// Palabras cuya entrada del diccionario no es la más usada.
const FIX = { color: "K AH1 L ER0", housewarming: "HH AW1 S W AO2 R M IH0 NG" };
const isV = (x) => /\d$/.test(x);

export const zh = (en) => {
  const ws = FIX[en] ? [FIX[en]] : arpa(en);
  return `/${ws.map((w) => {
    const p = w.split(" ");
    const at = p.map((x, i) => (isV(x) ? i : -1)).filter((i) => i >= 0);
    const syl = at.map((i) => ({ on: [], v: p[i].slice(0, -1), s: p[i].slice(-1), co: [] }));
    syl[0].on = p.slice(0, at[0]);
    at.forEach((i, k) => {
      const mid = p.slice(i + 1, at[k + 1] ?? p.length);
      if (k === at.length - 1) { syl[k].co = mid; return; }
      let cut = mid.length;
      while (cut > 0 && mid[cut - 1] !== "NG" && (mid.length - cut + 1 === 1 || ONSETS.has(mid.slice(cut - 1).join(" ")) || (mid.slice(cut - 1).join(" ") === "T W" && /^(IY|EH|IH)/.test(p[at[k + 1]])))) cut--;
      if (syl[k].v === "ER" && mid[0] === "R" && cut === 0) mid.shift();
      syl[k].co = mid.slice(0, cut); syl[k + 1].on = mid.slice(cut);
    });
    return syl.map((q, k) => {
      const nx = q.co[0] ?? syl[k + 1]?.on[0];
      let v = (q.s === "0" ? V0 : V)[q.v];
      if (nx === "R") v = { IY: "ɪ", UW: "ʊ", OW: "ɔː" }[q.v] ?? v;
      const mark = syl.length > 1 ? { 1: "ˈ", 2: "ˌ" }[q.s] ?? "" : "";
      return mark + q.on.map((x) => C[x]).join("") + v + q.co.map((x) => C[x]).join("");
    }).join("");
  }).join(" ")}/`;
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("phon-zh.mjs")) {
  if (args[0] === "--check") {
    const words = (await import("../src/locales/zh/words.js")).default;
    const diff = WORDS.filter((w) => words[w.en]?.[1] !== zh(w.en));
    diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", zh(w.en)));
    console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
  } else args.forEach((a) => console.log(a, "→", zh(a)));
}
