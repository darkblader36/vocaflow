// Pronunciación del español escrita para quien habla francés: "manzana" → "mann-SA-na" (español de México).
// Las sílabas (y cuál es la fuerte) salen de scripts/phon-en.mjs; aquí solo cambia cómo se escribe cada sonido.
//   node scripts/phon-fr-es.mjs "la manzana"      muestra una pronunciación
//   node scripts/phon-fr-es.mjs --check           compara src/locales/fr-es/words.js con las reglas
// Criterio: sílabas con guion, la fuerte en MAYÚSCULAS; nn / mm = la vocal NO es nasal; ou = u; kh = la jota;
// rr = r fuerte; gn = ñ; tch = ch; ss, tt, dd, pp al final = la consonante sí se oye.
import { syllables, stressIndex } from "./phon-en.mjs";

// Palabras de otros idiomas que en México no se leen con las reglas del español.
const FOREIGN = {
  pizza: "PIT-sa", hotel: "o-TÈL", jazz: "yass", hip: "khip", hop: "khopp", hot: "khott", dog: "dog", rock: "rrok", and: "ènnd", roll: "rrol",
  software: "SOFT-ouèr", hardware: "KHARD-ouèr", hockey: "KHO-ki", jeans: "yinnss", sushi: "SOU-chi", spa: "èss-PA", baby: "BÉÏ-bi", shower: "CHA-ouèr",
  hacker: "KHA-kèr", hackear: "kha-ké-AR", wifi: "OUI-fi", web: "ouèb", chef: "chèf", waffle: "OUA-flé", pretzel: "PRÈT-sèl", ramen: "RRA-mènn",
  hummus: "KHOU-mouss", falafel: "fa-LA-fèl", curry: "KOU-rri", pad: "pad", thai: "taï", dim: "dimm", sum: "somm", tofu: "TO-fou",
  fondue: "fonn-DOU", baguette: "ba-GUÈT", snowboard: "èss-NO-bord", surf: "sourf", flash: "flach", scout: "èss-KA-out", spray: "èss-PRAÏ",
  spoiler: "èss-POÏ-lèr", influencer: "inn-flou-ÈNN-sèr", chatbot: "TCHAT-bott", chat: "tchatt", coworking: "ko-OUOR-kinn", collage: "ko-LACH",
  cookies: "KOU-kiss", emoji: "é-MO-yi", origami: "o-ri-GA-mi", reggae: "RRÉ-gué", "3d": "tréss-DÉ", adn: "a-dé-È-né", vpn: "ou-bé-pé-È-né", ex: "èks", app: "app",
  whisky: "OUIS-ki", sándwich: "SANND-ouitch", mexicano: "mé-khi-KA-no", méxico: "MÉ-khi-ko", hámster: "KHAMMS-tèr", "go-kart": "go-KART",
  goggles: "GO-guèlss", kebab: "ké-BAB", gulash: "gou-LACH", transatlántico: "trann-sat-LANN-ti-ko", tsunami: "tsou-NA-mi",
};

const plain = (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u" })[c] || c;
const V = { a: "a", e: "é", i: "i", o: "o", u: "ou" };
const GLIDE = {
  ia: "ya", ie: "yé", io: "yo", iu: "you", ua: "oua", ue: "oué", ui: "oui", uo: "ouo", ai: "aï", ei: "éï", oi: "oï", au: "aou", eu: "éou", ou: "oou",
  uai: "ouaï", uei: "ouéï", iai: "yaï", iei: "yéï", iau: "yaou", uau: "ouaou",
};
const ON = { b: "b", d: "d", f: "f", G: "g", j: "kh", k: "k", l: "l", m: "m", n: "n", ñ: "gn", p: "p", r: "r", rr: "rr", s: "s", t: "t", v: "b", w: "ou", x: "ks", ch: "tch", sh: "ch", ll: "y", y: "y", h: "" };

function one(word) {
  const lw = word.toLowerCase();
  if (FOREIGN[lw]) return FOREIGN[lw];
  if (lw === "y") return "i";
  if (lw.startsWith("ps")) return one(word.slice(1)); // psicología: la p no se oye
  const syl = syllables(word), st = stressIndex(word, syl);
  // La x entre vocales se reparte: "taxi" → TAK-si.
  syl.forEach((s, i) => { if (i && s.on[0]?.t === "x") { syl[i - 1].co.push({ t: "k" }); s.on[0] = { t: "s" }; } });
  const parts = syl.map((s, i) => {
    const prev = i ? syl[i - 1].co.at(-1)?.t : "-", last = i === syl.length - 1;
    const on = s.on.map((c, j) => (c.t === "r" && j === 0 && (i === 0 || "nls".includes(prev || "?")) ? "rr" : c.t === "s" && j === 0 && i > 0 && !prev ? "ss" : ON[c.t] ?? c.t)).join("");
    const v = s.nu.map(plain).join("");
    let nu = GLIDE[v] || [...v].map((x) => V[x]).join("");
    if (/(y|gn)$/.test(on) && nu[0] === "y") nu = nu.slice(1); // "ll" y "ñ" ya llevan la y
    if (s.co.length && /é$/.test(nu)) nu = nu.replace(/é$/, "è");
    const co = s.co.map((c, j) => {
      const end = last && j === s.co.length - 1;
      if (c.t === "n") return "nn";
      if (c.t === "m") return "mm";
      if (c.t === "s") return "ss";
      if (end && "tdpG".includes(c.t)) return c.t === "G" ? "g" : c.t + c.t;
      return ON[c.t] ?? c.t;
    }).join("");
    let t = on + nu + co;
    t = t.replace(/^g(?=[eéèiy])/, "gu"); // "ge / gi" en francés sonarían como j
    return i === st && syl.length > 1 ? t.toUpperCase() : t;
  });
  return parts.join("-");
}
export function phonFr(text) {
  return text.replace(/[¡!¿?…,.()]/g, " ").trim().split(/\s+/).map(one).join(" ");
}

if (process.argv[1]?.endsWith("phon-fr-es.mjs")) {
  if (process.argv[2] === "--check") {
    const words = (await import("../src/locales/fr-es/words.js")).default;
    const bad = Object.values(words).filter((w) => phonFr(w[0]) !== w[1]);
    bad.slice(0, 40).forEach((w) => console.log(w[0], "|", w[1], "→", phonFr(w[0])));
    console.log(bad.length ? `${bad.length} distintas` : `${Object.keys(words).length} iguales ✓`);
  } else if (process.argv[2]) console.log(phonFr(process.argv.slice(2).join(" ")));
}
