// Genera la pronunciación escrita de una palabra o frase en inglés para hablantes de vietnamita.
// Parte de los sonidos reales (diccionario CMU, notación ARPAbet). Las sílabas van con guion y la más fuerte en MAYÚSCULAS.
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-vi.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-vi.mjs --check                  (compara todas las del paquete vi)
// Criterio: ortografía vietnamita: đ = d, ch, ng; ơ = la vocal neutra, â = u de "cup", e = e abierta, ae = la a de "cat",
// o = o abierta, ây / ôu / ai / ao / oi = diptongos; ii / uu = vocal larga. Siempre k, g y f (así no cambian según la vocal);
// s, sh, z, zh, j, w, y como en inglés; th y dh = los dos sonidos de "th".
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const V = { AA: "a", AE: "ae", AH: "â", AO: "o", AW: "ao", AY: "ai", EH: "e", ER: "ơr", EY: "ây", IH: "i", IY: "i", OW: "ôu", OY: "oi", UH: "u", UW: "u" };
const VS = { ...V, IY: "ii", UW: "uu" };
const C = { B: "b", CH: "ch", D: "đ", DH: "dh", F: "f", G: "g", HH: "h", JH: "j", K: "k", L: "l", M: "m", N: "n", NG: "ng", P: "p", R: "r", S: "s", SH: "sh", T: "t", TH: "th", V: "v", W: "w", Y: "y", Z: "z", ZH: "zh" };
const ONSETS = new Set("P L,P R,T R,K L,K R,K W,K Y,B L,B R,D R,G L,G R,G W,F L,F R,G Y,S P,S T,S K,S L,S M,S N,S P R,S P L,S T R,S K R,S K W,SH R,HH Y,M Y,B Y,P Y,V Y,F Y,TH R".split(","));
// Palabras cuya entrada del diccionario no es la más usada.
const FIX = { color: "K AH1 L ER0", housewarming: "HH AW1 S W AO2 R M IH0 NG" };
const isV = (x) => /\d$/.test(x);

export const vi = (en) => {
  const ws = FIX[en] ? [FIX[en]] : arpa(en), eps = (phonOf[en] || "").split(/[ -]+/), spell = en.toLowerCase().split(/[ -]+/);
  return ws.map((w, wi) => {
    const p = w.split(" "), ev = eps.length === ws.length ? esV(w, eps[wi]) : null;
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
    const out = syl.map((q, k) => {
      const last = k === syl.length - 1, e = ev?.[k]?.[0], strong = q.s === "1";
      let v = strong || q.s === "2" ? VS[q.v] : V[q.v];
      if (q.v === "AA" && (e === "o" || (/o/.test(spell[wi] || "") && (!/a/.test(spell[wi]) || (!ev && /ó/.test(phonOf[en] || "")))))) v = "o";
      const nx = q.co[0] ?? syl[k + 1]?.on[0];
      if (nx === "R") v = { IY: "i", UW: "u", OW: "ô" }[q.v] ?? v;
      if (q.v === "AH" && q.s === "0") v = last && !q.co.length ? "ơ" : e === "i" && q.co[0] !== "L" && q.co[0] !== "N" ? "i" : "ơ";
      const on = q.on.map((x) => C[x]).join(""), co = q.co.map((x) => C[x]).join("");
      return { t: on + v + co, strong };
    });
    return out.map((x) => (out.length > 1 && x.strong ? x.t.toUpperCase() : x.t)).join("-");
  }).join(" ");
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("phon-vi.mjs")) {
  if (args[0] === "--check") {
    const words = (await import("../src/locales/vi/words.js")).default;
    const diff = WORDS.filter((w) => words[w.en]?.[1] !== vi(w.en));
    diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", vi(w.en)));
    console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
  } else args.forEach((a) => console.log(a, "→", vi(a)));
}
