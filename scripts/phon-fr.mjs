// Genera la pronunciación escrita de una palabra o frase en inglés para hablantes de francés.
// Parte de los sonidos reales (diccionario CMU, notación ARPAbet). Las sílabas van con guion y la más fuerte en MAYÚSCULAS.
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-fr.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-fr.mjs --check                  (compara todas las del paquete fr)
// Criterio: nn / mm = la vocal NO es nasal; tt, dd, pp, ss al final = la consonante sí se oye;
// î / oû = vocal larga; ôou = o que cierra en u; h = soplada; th y dh = los dos sonidos de "th".
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const V = { AA: "a", AE: "a", AH: "eu", AO: "o", AW: "ao", AY: "aï", EH: "è", ER: "eur", EY: "eï", IH: "i", IY: "i", OW: "ôou", OY: "oï", UH: "ou", UW: "ou" };
const VS = { ...V, IY: "î", UW: "oû" };
const C = { B: "b", CH: "tch", D: "d", DH: "dh", F: "f", G: "g", HH: "h", JH: "dj", K: "k", L: "l", M: "m", N: "n", NG: "ng", P: "p", R: "r", S: "s", SH: "ch", T: "t", TH: "th", V: "v", W: "w", Y: "y", Z: "z", ZH: "j" };
const ONSETS = new Set("P L,P R,T R,K L,K R,K W,K Y,B L,B R,D R,G L,G R,G W,F L,F R,G Y,S P,S T,S K,S L,S M,S N,S P R,S P L,S T R,S K R,S K W,SH R,HH Y,M Y,B Y,P Y,V Y,F Y,TH R".split(","));
// Palabras cuya entrada del diccionario no es la más usada.
const FIX = { color: "K AH1 L ER0", housewarming: "HH AW1 S W AO2 R M IH0 NG" };
const isV = (x) => /\d$/.test(x);

export const fr = (en) => {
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
      if (nx === "R") v = { IY: "i", UW: "ou", OW: "o" }[q.v] ?? v;
      if (q.v === "AH" && q.s === "0") v = last && !q.co.length && p.length > 2 && !en.endsWith("e") ? "a" : e === "i" && q.co[0] !== "L" && q.co[0] !== "N" ? "i" : "eu";
      const on = q.on.map((x, i) => {
        if (x === "G" && (q.on[i + 1] === "Y" || (i === q.on.length - 1 && /^[eèiî]/.test(v)))) return "gu";
        if (x === "S" && k > 0 && q.on.length === 1) return "ss"; // entre vocales, una s sola sonaría z
        return C[x];
      }).join("");
      const co = q.co.map((x, i) => {
        const prev = q.co[i - 1], end = last && i === q.co.length - 1;
        if (/^[NM]$/.test(x) && !prev && !/(ou|oû|r)$/.test(v)) return C[x].repeat(2); // evita la vocal nasal
        if (x === "NG") return q.co[i + 1] === "K" || q.co[i + 1] === "G" ? "nn" : v === "i" ? "ng" : "nng";
        if (!end) return C[x];
        if (x === "S") return !prev || /^[TKPRL]$/.test(prev) ? "ss" : "s";
        if (/^[TDP]$/.test(x) && (!prev || /^[RL]$/.test(prev))) return C[x].repeat(2); // final que sí se oye
        return C[x];
      }).join("");
      return { t: on + v + co, strong };
    });
    return out.map((x) => (out.length > 1 && x.strong ? x.t.toUpperCase() : x.t)).join("-");
  }).join(" ");
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("phon-fr.mjs")) {
  if (args[0] === "--check") {
    const words = (await import("../src/locales/fr/words.js")).default;
    const diff = WORDS.filter((w) => words[w.en]?.[1] !== fr(w.en));
    diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", fr(w.en)));
    console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
  } else args.forEach((a) => console.log(a, "→", fr(a)));
}
