// Pronunciación del español escrita para quien habla inglés: "manzana" → "mahn-SAH-nah" (español de México).
// El español se lee como se escribe, así que sale de reglas: se separa en sílabas y se marca la fuerte con mayúsculas.
//   node scripts/phon-en.mjs "la manzana"      muestra una pronunciación
//   node scripts/phon-en.mjs --check           compara src/locales/en/words.js con las reglas
const VOW = "aeiouáéíóúü";
const strongV = (c) => "aeoáéóíú".includes(c); // í y ú con acento rompen el diptongo
const plain = (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u" })[c] || c;

// Palabras de otros idiomas que en México no se leen con las reglas del español.
const FOREIGN = {
  pizza: "PEET-sah", hotel: "oh-TEL", jazz: "yahs", "hip": "heep", hop: "hohp", hot: "hoht", dog: "dohg", rock: "rohk", and: "ahnd", roll: "rohl",
  software: "SOHFT-wehr", hardware: "HAHRD-wehr", hockey: "HOH-kee", jeans: "yeens", sushi: "SOO-shee", spa: "ehs-PAH", baby: "BEH-bee", shower: "SHAH-wehr",
  hacker: "HAH-kehr", hackear: "hah-keh-AHR", wifi: "WEE-fee", internet: "een-tehr-NET", chef: "shef", waffle: "WAH-fleh", pretzel: "PRET-sel", ramen: "RAH-men",
  hummus: "HOO-moos", kebab: "keh-BAHB", tofu: "TOH-foo", bento: "BEN-toh", falafel: "fah-LAH-fel", curry: "KOO-ree", pad: "pahd", thai: "tahee", dim: "deem", sum: "soom",
  fondue: "fohn-DOO", baguette: "bah-GET", risotto: "ree-SOH-toh", karaoke: "kah-rah-OH-keh", yoga: "YOH-gah", kayak: "KAH-yahk", bikini: "bee-KEE-nee", casino: "kah-SEE-noh",
  snowboard: "ehs-NOH-bord", surf: "soorf", zoom: "soom", flash: "flahsh", spray: "ehs-PRAHY", scout: "ehs-KAH-oot", spoiler: "ehs-POY-lehr", influencer: "een-floo-EN-sehr",
  chatbot: "CHAHT-boht", coworking: "koh-WOHR-keen", collage: "koh-LAHSH", app: "ahp", cookies: "KOO-kees", emoji: "eh-MOH-yee", origami: "oh-ree-GAH-mee", reggae: "REH-geh",
  "3d": "trehs-DEH", adn: "ah-deh-EH-neh", vpn: "oo-veh-peh-EH-neh", nip: "neep", clic: "kleek", whisky: "WEES-kee", kit: "keet", sándwich: "SAHND-weech", tsunami: "soo-NAH-mee",
  mexicano: "meh-hee-KAH-noh", méxico: "MEH-hee-koh", hobby: "HOH-bee", chat: "chaht", hámster: "HAHM-stehr", xilófono: "see-LOH-foh-noh", minibar: "mee-nee-BAHR", ex: "eks",
  "go-kart": "goh-KAHRT", lobby: "LOH-bee", goggles: "GOH-glehs", marketing: "MAHR-keh-teen", parka: "PAHR-kah", safari: "sah-FAH-ree", jaguar: "hah-GWAHR", iceberg: "ee-seh-BEHRG", gelato: "heh-LAH-toh", gulash: "goo-LAHSH",
};

export function syllables(word) {
  const w = word.toLowerCase();
  // Marca cada letra: vocal o consonante; "u" muda en que/qui/gue/gui; "y" final es vocal.
  const u = []; // unidades: { t: texto, v: esVocal }
  for (let i = 0; i < w.length; i++) {
    const c = w[i], n = w[i + 1] || "", m = w[i + 2] || "";
    if (c === "h") { u.push({ t: "h", v: false, mute: true }); continue; }
    if (c === "q" && n === "u") { u.push({ t: "k", v: false }); i++; continue; }
    if (c === "g" && n === "u" && "eiéí".includes(m) && m) { u.push({ t: "G", v: false }); i++; continue; }
    if (c === "c" && n === "h") { u.push({ t: "ch", v: false }); i++; continue; }
    if (c === "s" && n === "h" && !w.startsWith("des")) { u.push({ t: "sh", v: false }); i++; continue; }
    if (c === "l" && n === "l") { u.push({ t: "ll", v: false }); i++; continue; }
    if (c === "r" && n === "r") { u.push({ t: "rr", v: false }); i++; continue; }
    if (c === "c") { u.push({ t: n && "eiéí".includes(n) ? "s" : "k", v: false }); continue; }
    if (c === "z") { u.push({ t: "s", v: false }); continue; }
    if (c === "g") { u.push({ t: n && "eiéí".includes(n) ? "j" : "G", v: false }); continue; }
    if (c === "y" && !(n && VOW.includes(n))) { u.push({ t: "i", v: true }); continue; }
    if (c === "x") { u.push({ t: i === 0 ? "s" : "x", v: false }); continue; }
    u.push({ t: c, v: VOW.includes(c) });
  }
  const sil = u.filter((x, i) => !(x.mute && u[i - 1]?.t === "s")); // h muda
  // Núcleos: grupos de vocales, separando dos fuertes (o débil acentuada).
  const nuc = [];
  for (let i = 0; i < sil.length; i++) {
    if (!sil[i].v) continue;
    const g = [i];
    while (sil[i + 1]?.v && !(strongV(sil[i].t) && strongV(sil[i + 1].t)) && sil[i].t !== sil[i + 1].t && !(g.length === 3)) { i++; g.push(i); }
    nuc.push(g);
  }
  if (!nuc.length) return [{ on: sil, nu: [], co: [] }];
  const out = [];
  let start = 0;
  nuc.forEach((g, k) => {
    const next = nuc[k + 1];
    let cut = sil.length;
    if (next) {
      const from = g[g.length - 1] + 1, cons = next[0] - from;
      const pair = cons >= 2 ? sil[next[0] - 2].t + sil[next[0] - 1].t : "";
      const together = /^([pbfkG][lr]|[td]r)$/.test(pair);
      cut = cons === 0 ? next[0] : cons === 1 ? from : together ? next[0] - 2 : next[0] - 1;
    }
    out.push({ on: sil.slice(start, g[0]), nu: g.map((i) => sil[i].t), co: sil.slice(g[g.length - 1] + 1, cut) });
    start = cut;
  });
  return out;
}

export function stressIndex(word, syl) {
  const acc = syl.findIndex((s) => s.nu.some((v) => "áéíóú".includes(v)));
  if (acc >= 0) return acc;
  if (syl.length === 1) return 0;
  return /[aeiouns]$/.test(word.toLowerCase()) ? syl.length - 2 : syl.length - 1;
}

const ON = { b: "b", d: "d", f: "f", G: "g", j: "h", k: "k", l: "l", m: "m", n: "n", ñ: "ny", p: "p", r: "r", rr: "rr", s: "s", t: "t", v: "b", w: "w", x: "ks", ch: "ch", sh: "sh", ll: "y", y: "y", h: "" };
const CO = { ...ON, j: "h", b: "b", G: "g", ñ: "ny", ll: "l", y: "ee" };
function vowels(nu) {
  const v = nu.map(plain);
  const V = { a: "ah", e: "eh", i: "ee", o: "oh", u: "oo" };
  if (v.length === 1) return V[v[0]];
  const s = v.join("");
  const glide = { ia: "yah", ie: "yeh", io: "yoh", iu: "yoo", ua: "wah", ue: "weh", ui: "wee", uo: "woh", ai: "ahy", ei: "ay", oi: "oy", au: "ow", eu: "eh-oo", ou: "oh-oo", uai: "wahy", uei: "way", iai: "yahy", iei: "yay", iau: "yow", uau: "wow" }[s];
  return glide || v.map((x) => V[x]).join("");
}
function one(word) {
  const lw = word.toLowerCase();
  if (FOREIGN[lw]) return FOREIGN[lw];
  if (lw === "y") return "ee";
  const syl = syllables(word), st = stressIndex(word, syl);
  const parts = syl.map((s, i) => {
    let on = s.on.map((c, j) => (c.t === "r" && (j === 0 && (i === 0 || "nls".includes(syl[i - 1].co.at(-1)?.t || "-"))) ? "rr" : ON[c.t] ?? c.t)).join("");
    let co = s.co.map((c) => CO[c.t] ?? c.t).join("");
    let nu = vowels(s.nu);
    if (/^y/.test(on) && /^y/.test(nu)) nu = nu.slice(1);
    // Con "l, n, m, s…" al final, "eh" se lee mejor sin la h: ten, mes, el.
    if (co && nu === "eh" && /^(l|n|m|k|t|d|p|b|g)$/.test(co)) nu = "e";
    let t = on + nu + co;
    // "ge/gi" se leerían con sonido de "j": se escribe "gh".
    t = t.replace(/^g(?=e)/, "gh");
    return i === st && (syl.length > 1) ? t.toUpperCase() : t;
  });
  return parts.join("-").replace(/(.)-ks/gi, (_, a) => { const up = a !== a.toLowerCase(); return `${a}${up ? "K" : "k"}-${/KS$/.test(_) ? "S" : "s"}`; }) // taxi: TAHK-see
    .replace(/hh/gi, (h) => h[0]); // reloj: rreh-LOH
}
export function phon(text) {
  return text.replace(/[¡!¿?…,.()]/g, " ").trim().split(/\s+/).map((w) => one(w)).join(" ");
}

if (process.argv[1]?.endsWith("phon-en.mjs")) {
  if (process.argv[2] === "--check") {
    const words = (await import("../src/locales/en/words.js")).default;
    const bad = Object.values(words).filter((w) => phon(w[0]) !== w[1]);
    bad.slice(0, 40).forEach((w) => console.log(w[0], "|", w[1], "→", phon(w[0])));
    console.log(bad.length ? `${bad.length} distintas` : `${Object.keys(words).length} iguales ✓`);
  } else if (process.argv[2]) console.log(phon(process.argv.slice(2).join(" ")));
}
