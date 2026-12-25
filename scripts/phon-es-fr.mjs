// Pronunciación del francés escrita para quien habla español: "maison" → "mezóⁿ".
// Los sonidos salen de Lexique 3.83, igual que en scripts/phon-en-fr.mjs: LEXIQUE=/ruta/Lexique383.txt
//   LEXIQUE=… node scripts/phon-es-fr.mjs "la maison"    muestra una pronunciación
//   LEXIQUE=… node scripts/phon-es-fr.mjs --check        compara src/locales/es-fr/words.js con las reglas
// Criterio: la tilde marca la vocal fuerte (en francés, la última); ⁿ = el aire sale por la nariz y la n no se dice;
// ü = i con los labios de u; ö = e con los labios de o; sh = suave; zh = como "sh" pero con voz; z = con zumbido; v ≠ b.
import { sounds } from "./phon-en-fr.mjs";

const NAS = { 5: "e", 1: "e", "@": "a", "§": "o" };
const VOW = { a: "a", e: "e", E: "e", i: "i", o: "o", O: "o", u: "u", y: "ü", 2: "ö", 9: "ö", "°": "ö" };
const CONS = { S: "sh", Z: "zh", N: "ñ", G: "ng", R: "r", C: "ch", x: "j", w: "u", 8: "ü" };
const ACC = { a: "á", e: "é", i: "í", o: "ó", u: "ú" }; // ü y ö ya se distinguen solas
const BY_KEY = { east: "est", plus: "plüs" };
const isV = (c) => c in VOW || c in NAS;

function syl(s, strong) {
  const cs = [...s], at = cs.findIndex(isV);
  if (at < 0) return s;
  const v = cs[at], base = NAS[v] || VOW[v];
  let on = "";
  if (cs[0] === "t" && cs[1] === "S") { cs.splice(0, 2, "C"); return syl(cs.join(""), strong); }
  cs.slice(0, at).forEach((c, i) => {
    const next = cs[i + 1];
    if (c === "j") on += i === 0 ? "y" : "i"; // yeux: yö; bien: bieⁿ
    else if (c === "g" && i === at - 1 && /[ei]/.test(base)) on += "gu"; // guitare: guitár
    else if (c === "g" && next === "j") on += "gu";
    else on += CONS[c] || c;
  });
  if (/i$/.test(on) && base === "i") on = `${on.slice(0, -1)}y`;
  const co = cs.slice(at + 1).map((c, i) => (c === "j" ? (i === 0 && !["i", "ö", "ü"].includes(base) ? "i" : "y") : CONS[c] || c)).join("").replace("tsh", "ch");
  return on + (strong ? ACC[base] || base : base) + (NAS[v] ? "ⁿ" : "") + co;
}
export function phonFr(text, en) {
  if (BY_KEY[en]) return BY_KEY[en];
  const out = sounds(text);
  if (typeof out === "string") return out;
  return out.map((w) => {
    const n = w.filter((s) => [...s].some(isV)).length;
    return w.map((s, i) => syl(s, n > 1 && i === w.length - 1)).join("");
  }).join(" ");
}

if (process.argv[1]?.endsWith("phon-es-fr.mjs")) {
  const a = process.argv[2];
  if (a === "--check") {
    const words = Object.entries((await import("../src/locales/es-fr/words.js")).default);
    const bad = words.filter(([k, w]) => phonFr(w[0], k) !== w[1]);
    bad.slice(0, 40).forEach(([k, w]) => console.log(w[0], "|", w[1], "→", phonFr(w[0], k)));
    console.log(bad.length ? `${bad.length} distintas` : `${words.length} iguales ✓`);
  } else if (a) console.log(phonFr(process.argv.slice(2).join(" ")));
}
