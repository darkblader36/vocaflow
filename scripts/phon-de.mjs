// Genera la pronunciación escrita de una palabra o frase en inglés para hablantes de alemán.
// Parte de los sonidos reales (diccionario CMU, notación ARPAbet). Las sílabas van con guion y la más fuerte en MAYÚSCULAS.
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-de.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-de.mjs --check                  (compara todas las del paquete de)
// Criterio: w = v del inglés; u + vocal = w; ss al inicio de sílaba = s fuerte; s = z; th y dh = los dos sonidos de "th".
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const V = { AA: "a", AE: "ä", AH: "e", AO: "o", AW: "au", AY: "ai", EH: "e", ER: "er", EY: "ey", IH: "i", IY: "i", OW: "ou", OY: "oi", UH: "u", UW: "u" };
const VS = { ...V, AA: "ah", AH: "a", ER: "ör", IY: "ie", UW: "uh" };
const C = { B: "b", CH: "tsch", D: "d", DH: "dh", F: "f", G: "g", HH: "h", JH: "dsch", K: "k", L: "l", M: "m", N: "n", NG: "ng", P: "p", R: "r", S: "s", SH: "sch", T: "t", TH: "th", V: "w", W: "u", Y: "j", Z: "s", ZH: "sch" };
const DOUBLE = new Set(["B", "D", "F", "G", "K", "L", "M", "N", "P", "S", "T"]);
const SHORT = new Set(["AE", "EH", "IH", "AH", "UH"]);
const ONSETS = new Set("P L,P R,T R,K L,K R,K W,K Y,B L,B R,D R,G L,G R,G W,F L,F R,G Y,S P,S T,S K,S L,S M,S N,S P R,S P L,S T R,S K R,S K W,SH R,HH Y,M Y,B Y,P Y,V Y".split(","));
// Palabras cuya entrada del diccionario no es la más usada.
const FIX = { color: "K AH1 L ER0", housewarming: "HH AW1 S W AO2 R M IH0 NG" };
const isV = (x) => /\d$/.test(x);

export const de = (en) => {
  const ws = FIX[en] ? [FIX[en]] : arpa(en), eps = (phonOf[en] || "").split(/[ -]+/), spell = en.toLowerCase().split(/[ -]+/);
  return ws.map((w, wi) => {
    const p = w.split(" "), ev = eps.length === ws.length ? esV(w, eps[wi]) : null;
    // Sílabas: { on: consonantes antes, v: vocal, co: consonantes después }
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
      const o = q.v === "AA" && (e === "o" || (/o/.test(spell[wi] || "") && (!/a/.test(spell[wi]) || (!ev && /ó/.test(phonOf[en] || "")))));
      let v = strong || q.s === "2" ? VS[q.v] : V[q.v];
      if (q.v === "AA" && o) v = "o";
      if (q.v === "AA" && strong && !o && q.co.length > 1 && q.co[0] !== "R") v = "a";
      const nx = q.co[0] ?? syl[k + 1]?.on[0];
      if (nx === "R") v = { EH: "ä", IH: q.s === "0" ? "i" : "ie", UH: "uh", AO: q.co.length || strong ? "oh" : "o" }[q.v] ?? v;
      if (q.v === "AO" && last && !q.co.length) v = "oh";
      if (q.v === "AH" && q.s === "0") v = last && !q.co.length && p.length > 2 ? (en.endsWith("e") ? "e" : "a") : e === "i" && q.co[0] !== "L" && q.co[0] !== "N" ? "i" : "e";
      if (q.v === "AE" && q.s === "0") v = e === "a" && !q.on.length ? "ä" : "e";
      const short = nx !== "R" && (SHORT.has(q.v) || o || q.v === "AO");
      // consonante sencilla tras vocal corta fuerte: se dobla (LET-ter) o pasa a cerrar la sílaba (FISCH-ing)
      let co = q.co.map((x) => C[x]);
      if (q.co[0] === "NG" && q.co[1] === "K") co[0] = "n";
      if (strong && short && !last && !q.co.length && syl[k + 1].on.length === 1) {
        const x = syl[k + 1].on[0];
        if (DOUBLE.has(x) && (q.v !== "AO" || /[FS]/.test(x))) { co = [C[x]]; if (x === "S") syl[k + 1].softS = true; }
        else if (/^(SH|CH|TH|DH|V|JH)$/.test(x)) { co = [C[x]]; syl[k + 1].on = []; }
      }
      if (short && !last && !q.co.length && syl[k + 1].on.length > 1 && syl[k + 1].on[0] === "S") { co = ["s"]; syl[k + 1].on.shift(); }
      if ((strong || (q.s === "2" && last)) && short && last && q.co.length === 1 && DOUBLE.has(q.co[0])) co = [q.co[0] === "K" ? "ck" : C[q.co[0]].repeat(2)];
      let on = q.on.map((x, i) => (x === "S" ? (q.softS && !i ? "s" : "ss") : C[x])).join("");
      if (q.on.includes("NG")) on = "";
      const t = (on + v + co.join("")).replace(/tts/g, "ts");
      return { t, strong };
    });
    return out.map((x) => (out.length > 1 && x.strong ? x.t.toUpperCase() : x.t)).join("-");
  }).join(" ");
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("phon-de.mjs")) {
  if (args[0] === "--check") {
    const words = (await import("../src/locales/de/words.js")).default;
    const diff = WORDS.filter((w) => words[w.en]?.[1] !== de(w.en));
    diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", de(w.en)));
    console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
  } else args.forEach((a) => console.log(a, "→", de(a)));
}
