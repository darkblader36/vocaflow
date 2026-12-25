// Pronunciación del español escrita para quien habla portugués de Brasil: "hijo" → "írro" (español de México).
// Las sílabas (y cuál es la fuerte) salen de scripts/phon-en.mjs; aquí solo cambia cómo se escribe cada sonido.
//   node scripts/phon-pt-es.mjs "la manzana"      muestra una pronunciación
//   node scripts/phon-pt-es.mjs --check           compara src/locales/pt-es/words.js con las reglas
// Criterio: el acento marca la vocal fuerte (ê / ô = e y o cerradas); rr = la jota (como el rr de Brasil); rrr = r vibrada
// (perro); b = b y v; ss / s = siempre sorda (nunca z); nh = ñ; tch = ch; i = ll, y; k = c dura.
import { syllables, stressIndex } from "./phon-en.mjs";

// Palabras de otros idiomas (o que no se leen con las reglas del español).
const FOREIGN = {
  pizza: "pítsa", hotel: "otêl", jazz: "iás", hip: "rrip", hop: "rrop", hot: "rrot", dog: "dog", rock: "rrrok", and: "end", roll: "rrrol", reloj: "rrrelô",
  software: "sóftuer", hardware: "rrárduer", hockey: "rrôki", jeans: "iins", sushi: "súshi", spa: "espá", baby: "bêibi", shower: "sháuer", hacker: "rráker",
  hackear: "rrakeár", wifi: "uífi", web: "ueb", chef: "shef", waffle: "uáfle", pretzel: "prêtsel", ramen: "rrrâmen", hummus: "rrúmus", falafel: "faláfel",
  curry: "kúrrri", fondue: "fondú", baguette: "baguêt", snowboard: "esnôubord", surf: "surf", flash: "flash", scout: "eskáut", spray: "esprái", spoiler: "espóiler",
  influencer: "influênser", chatbot: "tchátbot", chat: "tchat", coworking: "kouôrkin", collage: "kolásh", cookies: "kúkis", emoji: "emôii", origami: "origámi",
  reggae: "rrrêgue", "3d": "tres dê", adn: "a de êne", vpn: "u be pe êne", whisky: "uíski", sándwich: "sánduitch", mexicano: "merrikáno", méxico: "mêrriko",
  hámster: "rrámster", "go-kart": "gokárt", goggles: "góguels", gulash: "gulásh", tsunami: "tsunámi", transatlántico: "transatlántiko", kebab: "kebáb",
};

const plain = (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u" })[c] || c;
const ACC = { a: "á", e: "ê", i: "í", o: "ô", u: "ú" };
const ON = { b: "b", d: "d", f: "f", G: "g", j: "rr", k: "k", l: "l", m: "m", n: "n", ñ: "nh", p: "p", r: "r", rr: "rrr", s: "s", t: "t", v: "b", w: "u", x: "ks", ch: "tch", sh: "sh", ll: "i", y: "i", h: "" };

// Vocal que lleva el acento dentro de la sílaba: la escrita con acento, o la fuerte (a, e, o), o la última de ui / iu.
function accent(nu) {
  const v = nu.map(plain);
  let k = nu.findIndex((x) => "áéíóú".includes(x));
  if (k < 0) k = v.findIndex((x) => "aeo".includes(x));
  if (k < 0) k = v.length - 1;
  return v.map((x, i) => (i === k ? ACC[x] : x)).join("");
}
function one(word) {
  const lw = word.toLowerCase();
  if (FOREIGN[lw]) return FOREIGN[lw];
  if (lw === "y") return "i";
  if (lw.startsWith("ps")) return one(word.slice(1)); // psicología: la p no se oye
  const syl = syllables(word), st = stressIndex(word, syl);
  let out = "";
  syl.forEach((s, i) => {
    const prev = i ? syl[i - 1].co.at(-1)?.t : "-";
    const nu = i === st && syl.length > 1 ? accent(s.nu) : s.nu.map(plain).join("");
    s.on.forEach((c, j) => {
      if (c.t === "r" && j === 0 && (i === 0 || "nls".includes(prev || "?"))) out += "rrr";
      else if (c.t === "s" && /[aeiouáêíôú]$/.test(out)) out += "ss";
      else if (c.t === "G" && s.on[j + 1] === undefined && /^[eiêí]/.test(nu)) out += "gu"; // guerra
      else if (c.t === "G" && s.on[j + 1] === undefined && /^u[eiêí]/.test(nu)) out += "g\u0308"; // pingüino
      else out += ON[c.t] ?? c.t;
    });
    let n = nu;
    if (out.endsWith("g\u0308")) { out = out.slice(0, -1); n = "ü" + nu.slice(1); }
    if (/i$/.test(out) && s.on.length && /ll|y/.test(s.on.at(-1).t) && /^i./.test(n)) n = n.slice(1);
    out += n;
    s.co.forEach((c) => (out += ON[c.t] ?? c.t));
  });
  return out.replace(/kss/g, "ks"); // exceso: eksêsso
}
export function phonPt(text) {
  return text.replace(/[¡!¿?…,.()]/g, " ").trim().split(/\s+/).map(one).join(" ");
}

if (process.argv[1]?.endsWith("phon-pt-es.mjs")) {
  if (process.argv[2] === "--check") {
    const words = (await import("../src/locales/pt-es/words.js")).default;
    const bad = Object.values(words).filter((w) => phonPt(w[0]) !== w[1]);
    bad.slice(0, 40).forEach((w) => console.log(w[0], "|", w[1], "→", phonPt(w[0])));
    console.log(bad.length ? `${bad.length} distintas` : `${Object.keys(words).length} iguales ✓`);
  } else if (process.argv[2]) console.log(phonPt(process.argv.slice(2).join(" ")));
}
