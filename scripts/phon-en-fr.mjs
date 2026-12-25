// Pronunciación del francés escrita para quien habla inglés: "maison" → "meh-ZOHⁿ" (ⁿ = vocal nasal, la n no se pronuncia).
// Los sonidos salen de Lexique 3.83 (lexique.org, CC BY-SA; no se incluye en la app): LEXIQUE=/ruta/Lexique383.txt
//   LEXIQUE=… node scripts/phon-en-fr.mjs "la maison"    muestra una pronunciación
//   LEXIQUE=… node scripts/phon-en-fr.mjs --check        compara src/locales/en-fr/words.js con las reglas (--list las muestra)
import { readFileSync } from "node:fs";

const key = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/œ/g, "oe").replace(/æ/g, "ae");
const LEX = new Map();
for (const l of readFileSync(process.env.LEXIQUE || "Lexique383.txt", "latin1").split("\n").slice(1)) {
  const c = l.split("\t"); if (c.length < 23) continue;
  const num = (x) => +x.replace(",", "."), f = num(c[8]) + num(c[9]), k = key(c[0]);
  if (!LEX.has(k) || LEX.get(k).f < f) LEX.set(k, { syl: c[22], f });
}

// Palabras que faltan en Lexique, o que ahí vienen con otra lectura: sílabas en el alfabeto de Lexique
// (5 = in, 1 = un, @ = an, § = on, 2 = eu cerrada, 9 = eu abierta, ° = e muda, 8 = u de nuit, N = gn, G = ng, S = ch, Z = j).
const FIX = Object.fromEntries(`appli a-pli|wifi wi-fi|sweat swit|végan ve-g@|cv se-ve|podcast pOd-kast|streaming stRi-miG|abdo ab-do|ex Eks|burrito bu-Ri-to|falafel fa-la-fEl
ramen Ra-mEn|dim dim|sum sum|houmous u-mus|bento bEn-to|churro tSu-Ro|chamallow Sa-ma-lo|superpouvoir sy-pER-pu-vwaR|shower So-w9R|sms Es-Em-Es|émoji e-mo-Zi|audioguide o-djo-gid
géocoucou Ze-o-ku-ku|télétravailler te-le-tRa-va-je|coworking ko-w9R-kiG|réutilisable Re-y-ti-li-zabl|péremption pe-R@p-sj§|canopée ka-no-pe|avc a-ve-se|adn a-de-En|salariales sa-la-Rjal
influenceur 5-fly-@-s9R|newsletter njuz-le-t9R|paddle padl|beach-volley bitS-vO-lE|aloe a-lo-e|vera ve-Ra|nichoir ni-SwaR|snowboard sno-bORd|selfie sEl-fi|argentique aR-Z@-tik|chatbot tSat-bOt
3d tRwa-de|smartphone smaRt-fOn|cyborg si-bORg|hameçonnage am-sO-naZ|spam spam|cyberattaque si-bER-a-tak|cyberharcèlement si-bER-aR-sEl-m@|vpn ve-pe-En|jupiter Zy-pi-tER|saturne sa-tyRn
neptune nEp-tyn|procrastiner pRO-kRas-ti-ne|and End|playlist plE-list|pizza pit-za|bretzel bREt-sEl|pub pyb|ranch R@tS|probable pRo-babl|tofu to-fu|baby-sitter be-bi-si-t9R|tous tu|vas-y va-zi|hacker a-k9R`.split(/[|\n]/).map((x) => x.split(" ")));

const NAS = { 5: "aⁿ", 1: "uhⁿ", "@": "ahⁿ", "§": "ohⁿ" };
const OPEN = { a: "ah", e: "ay", E: "eh", i: "ee", o: "oh", O: "oh", u: "oo", y: "ew", 2: "uh", 9: "uh", "°": "uh" };
const CLOSED = { ...OPEN, e: "e", E: "e" };
const CONS = { S: "sh", Z: "zh", N: "ny", G: "ng", j: "y", 8: "w", x: "h" };
const isV = (c) => c in OPEN || c in NAS;

function sylText(s, last) {
  const at = [...s].findIndex(isV);
  if (at < 0) return s;
  const cs = [...s], v = cs[at], on = cs.slice(0, at), co = cs.slice(at + 1);
  let o = on.map((c) => CONS[c] || c).join("");
  let c = co.map((x) => CONS[x] || x).join("");
  let n = NAS[v] || (co.length ? CLOSED[v] : OPEN[v]);
  // Vocal + y: soleil, travail, feuille, fille.
  if (co[0] === "j") { n = { a: "ahy", E: "ehy", e: "ehy", 9: "uhy", u: "ooy", i: "eey" }[v] || `${OPEN[v]}y`; c = c.slice(1); }
  if (co[0] === "R" || co[0] === "r") n = { E: "eh", e: "eh", O: "o", o: "o" }[v] || n;
  if (o.endsWith("g") && /^[ei]/.test(n)) o += "h"; // guitare: ghee
  if (co[0] === "s" && co.length === 1) c = "ss";
  let tail = "";
  // Final de consonante + l/r (table, fenêtre): se oye una "uh" muy corta.
  if (last && co.length >= 2 && /[lR]/.test(co.at(-1)) && /[pbtdkgfv]/.test(co.at(-2))) {
    const keep = c.slice(0, -2), cc = c.slice(-2);
    tail = `-${cc}uh`; c = keep;
    if (!c) n = (OPEN[v] || NAS[v]);
  }
  return { main: o + n + c, tail };
}
function word(w) {
  const k = key(w);
  if (FIX[k]) return FIX[k];
  if (LEX.has(k)) return LEX.get(k).syl;
  // l'eau, s'asseoir, d'accord: la consonante se pega a la palabra que sigue.
  const m = k.match(/^(qu|[ldsnmjtc])'(.+)$/);
  if (m) { const r = word(m[2]); if (r) return ({ qu: "k", c: "s", j: "Z" }[m[1]] || m[1]) + r; }
  if (k.includes("-")) { const p = k.split("-").filter(Boolean).map(word); if (p.every(Boolean)) return p.join("-"); }
  return null;
}
// Consonante muda que suena ante vocal (liaison) en las combinaciones obligatorias.
const LIAISON = { les: "z", des: "z", aux: "z", mes: "z", ses: "z", deux: "z", trois: "z", nos: "z", très: "z", sans: "z", plus: "z", en: "n", un: "n", on: "n", bon: "n", est: "t", petit: "t", grand: "t", dans: "z", tout: "t", sont: "t", premiers: "z", quand: "t", ils: "z", elles: "z", c: "", suis: "z", nous: "z", vous: "z" };
const H_ASPIRE = /^(h(?!abi|abill|eure|eureu|iver|omme|ôtel|ôpit|uile|umeur|ygi|ydrat|ormon|ist|orizon|orr|ôte|umid|umble|uit|arm|élic|ologr|ydrog|alt|erbe|onn|ésit)|onze|oui|yaourt|yo|ouistiti)/;

// Se escriben igual que otra palabra pero suenan distinto: est (este/es), plus (el signo +).
const BY_KEY = { east: "est", plus: "plewss" };

// Palabras → sílabas en el alfabeto de Lexique ([["m@", "Ze"], …]), o "?…" con las que faltan. También lo usa phon-es-fr.mjs.
export function sounds(text) {
  const ws = text.replace(/\([^)]*\)/g, " ").replace(/[!?…,.«»:]/g, " ").replace(/ /g, " ").trim().split(/\s+/);
  const missing = ws.filter((w) => !word(w));
  if (missing.length) return `?${missing.join(" ")}`;
  const sy = ws.map(word);
  for (let i = 0; i + 1 < ws.length; i++) {
    const z = LIAISON[key(ws[i])];
    if (z && /^[aeiouyâàéèêëîïôöûüh]/.test(key(ws[i + 1])) && !H_ASPIRE.test(ws[i + 1].toLowerCase())) sy[i + 1] = z + sy[i + 1];
  }
  // em-ploi, para-pluie: la consonante va con la l o la r que sigue.
  return sy.map((s) => s.replace(/([pbtdkgfv])-(?=[lR])/g, "-$1").split("-").filter((x) => x));
}
export function phon(text, en) {
  if (BY_KEY[en]) return BY_KEY[en];
  const out = sounds(text);
  if (typeof out === "string") return out;
  const total = out.flat().length;
  return out.map((syl, wi) => syl.map((s, i) => {
    const lastSyl = i === syl.length - 1;
    const r = sylText(s, lastSyl);
    if (typeof r === "string") return r;
    const strong = wi === out.length - 1 && lastSyl && (total > 1 || r.tail);
    return (strong ? r.main.toUpperCase().replace(/ⁿ/g, "ⁿ") : r.main) + r.tail;
  }).join("-")).join(" ").replace(/R/g, (m, at, all) => (/[A-Z]/.test(all[at - 1] || "") && all[at - 1] !== "R" || /[A-Z]/.test(all[at + 1] || "") ? "R" : "r"));
}

if (process.argv[1]?.endsWith("phon-en-fr.mjs")) {
  const a = process.argv[2];
  if (a === "--check" || a === "--list") {
    const words = Object.entries((await import("../src/locales/en-fr/words.js")).default).map(([en, w]) => [w[0], w[1], en]);
    if (a === "--list") words.forEach((w) => console.log(w[0], "|", w[1]));
    else {
      const bad = words.filter((w) => phon(w[0], w[2]) !== w[1]);
      bad.slice(0, 40).forEach((w) => console.log(w[0], "|", w[1], "→", phon(w[0], w[2])));
      console.log(bad.length ? `${bad.length} distintas` : `${words.length} iguales ✓`);
    }
  } else if (a) console.log(phon(process.argv.slice(2).join(" ")));
}
