// Pronunciación del italiano escrita para quien habla inglés: "bicchiere" → "beek-KYEH-reh".
// Los sonidos y la sílaba fuerte (en MAYÚSCULAS) salen de `espeak-ng`; lo que lee mal va corregido a mano en FIX.
//   node scripts/phon-en-it.mjs "la mela"      muestra una pronunciación
//   node scripts/phon-en-it.mjs --check        compara src/locales/en-it/words.js con las reglas (--list las muestra)
import { execFileSync } from "node:child_process";

const table = (s) => Object.fromEntries(s.trim().split(/\s*\|\s*|\n/).filter(Boolean).map((x) => { const i = x.indexOf(" "); return [x.slice(0, i), x.slice(i + 1).trim()]; }));
// Palabras extranjeras y casos especiales.
const FIX = table(`
ciao chow | dna dee-en-neh-AH | vpn voo-pee-EN-neh | okay oh-KAY | social SOH-shahl | amaca ah-MAH-kah | valuta vah-LOO-tah | persuadere per-swah-DEH-reh | superpotere soo-per-poh-TEH-reh | termite TER-mee-teh | termiti TER-mee-tee
tagliaunghie tah-lyah-OON-gyeh | audioguida ow-dyoh-GWEE-dah | coinquilino koh-een-kwee-LEE-noh | sciistica shee-EES-tee-kah | risorse ree-SOHR-seh | risacca ree-SAHK-kah | fotosintesi foh-toh-SEEN-teh-zee | ecosistema eh-koh-sees-TEH-mah
paella pah-EH-lyah | aloe AH-loh-eh | benefit BEH-neh-feet | becher BEH-ker | tapis tah-PEE | roulant roo-LAHN | streaming STREE-meeng | stretching STRET-cheeng | trainer TRAY-ner | trailer TRAY-ler | jogging JOHG-gheeng
babysitter beh-bee-SEET-ter | baby BEH-bee | shower SHAH-wer | bulldozer bool-DOH-zer | blackout BLEK-owt | collage kohl-LAHZH | airbag AYR-beg | eyeliner ahy-LAHY-ner | pretzel PRET-sel | waffle WAHF-fel | noodles NOO-dohls | look look
canyon KEN-yohn | backup BEK-ahp | burnout BERN-owt | influencer een-floo-EN-ser | newsletter NYOOZ-let-ter | bestseller best-SEL-ler | cloud klowd | scout skowt | account ah-KOWNT | playlist PLAY-leest | reggae REG-geh | spa spah
cookie KOO-kee | cheese cheez | snowboard SNOH-bohrd | igloo EE-gloo | hall ohl | file FAH-eel | beach beech | volley VOHL-lay | cyborg SAHY-bohrg | malware MAHL-wer | firewall FAHY-er-wohl | privacy PRAHY-vah-see | puzzle PAHZ-ohl
roadrunner ROHD-rahn-ner | cowboy KOW-boy | code kohd | duty DYOO-tee | gulasch GOO-lahsh | crêpe krep | marshmallow mahrsh-MEL-loh | wifi WAHY-fahy | wi-fi WAHY-fahy | e-mail ee-MAYL | check-in chek-EEN | part-time pahrt-TAHYM
yo-yo yoh-YOH | go-kart goh-KAHRT | jazz jahz | rock rohk | chef shef | pass pahs | app ahp | stress stres | dress dres | brainstorming BRAYN-stohr-meeng | shopping SHOHP-peeng | franchising fren-CHAHY-zeeng | debug dee-BAHG
sequel SEE-kwel | gilet jee-LEH | manicure mah-nee-KOOR | pedicure peh-dee-KOOR | console kohn-SOHL | mascotte mahs-KOHT | standing STEN-deeng | ovation oh-VAY-shohn | software SOHFT-wer | hardware AHRD-wer | slogan SLOH-gahn
smartwatch SMAHRT-wohch | smartphone SMAHRT-fohn | reception reh-SEP-shohn | receptionist reh-SEP-shoh-neest | lag leg | minigolf MEE-nee-gohlf | robot ROH-boht | ketchup KECH-ahp | hockey OHK-kay | and end | internet EEN-ter-net | leader LEE-der
`);

const IPA = new Map();
const words = (txt) => txt.toLowerCase().replace(/[!?…,.:«»]/g, " ").trim().split(/\s+/);
export function preload(texts) {
  const W = [...new Set(texts.flatMap(words))].filter((w) => !FIX[w] && !IPA.has(w));
  if (!W.length) return;
  const out = execFileSync("espeak-ng", ["-v", "it", "-q", "--ipa"], { input: W.map((w) => w.replace(/’/g, "'")).join("\n\n") + "\n", encoding: "utf8", maxBuffer: 1e8 }).split("\n").map((s) => s.trim()).filter(Boolean);
  if (out.length !== W.length) throw new Error("espeak devolvió otra cantidad de palabras");
  W.forEach((w, i) => IPA.set(w, out[i]));
}

// Un signo por sonido: T = ch, D = j, c = ts, Z = dz, S = sh, L = ly, N = ny; "'" antes de la vocal fuerte; doble = letra repetida.
const sounds = (s) => s.replace(/\([a-z]+\)|[ˌ̪ ]/g, "")
  .replace(/tʃ/g, "T").replace(/dʒ/g, "D").replace(/ts/g, "c").replace(/dz/g, "Z").replace(/ʃ/g, "S").replace(/ʒ/g, "D").replace(/ʎ/g, "L").replace(/ɲ/g, "N")
  .replace(/ŋ/g, "n").replace(/ɡ/g, "g").replace(/[ɾɹ]/g, "r").replace(/[ɪ]/g, "i").replace(/ʊ/g, "u").replace(/ɛ/g, "e").replace(/ɔ/g, "o").replace(/ʝ/g, "j")
  .replace(/([aeiou])ː/g, "$1").replace(/([^aeiou'ˈ])ː/g, "$1$1").replace(/ˈ/g, "'").replace(/LL+/g, "L").replace(/NN+/g, "N");
const LET = { T: "ch", D: "j", c: "ts", Z: "dz", S: "sh", L: "ly", N: "ny", j: "y" };
const V = { a: "ah", e: "eh", i: "ee", o: "oh", u: "oo" };
const isV = (c) => "aeiou".includes(c);
const ONSET = /^([pbtdkgfv][rl]|.)?[jw]?$/;

export function word(w) {
  if (FIX[w]) return FIX[w];
  if (!IPA.has(w)) preload([w]);
  let s = sounds(IPA.get(w)), strong = -1;
  const p = [];
  for (const c of s) { if (c === "'") { strong = p.length; continue; } p.push(c); }
  // "i" y "u" sin acento ante vocal se pegan a ella: sedia → SEH-dyah, buono → BWOH-noh (no tras grupos como tr, cl ni en ri-).
  p.forEach((c, i) => {
    const a = p[i - 1], b = p[i - 2];
    if (!"iu".includes(c) || i === strong || !i || !isV(p[i + 1] || "-") || isV(a) || "TDSLNjw".includes(a) || ("rl".includes(a) && b && "pbtdkgfv".includes(b))) return;
    if (c === "i" && !(i === 1 && a === "r")) p[i] = "j";
    if (c === "u" && p[i + 1] === "o") p[i] = "w";
  });
  // Núcleos; i y u sin acento tras a, e, o cierran la sílaba (mai, auto).
  const nuc = [];
  p.forEach((c, i) => { if (!isV(c)) return; const q = nuc.at(-1); if (q && q[1] === i - 1 && q[0] === q[1] && strong !== i && "aeo".includes(p[q[0]]) && "iu".includes(c) && p[q[0]] + c !== "eu") q[1] = i; else nuc.push([i, i]); });
  if (!nuc.length) return p.map((c) => LET[c] || c).join("");
  let st = nuc.findIndex((n) => strong >= 0 && n[0] >= strong);
  if (st < 0) st = Math.max(0, nuc.length - 2);
  let from = 0;
  const syl = nuc.map((n, k) => {
    const next = nuc[k + 1];
    let end = p.length;
    if (next) { end = next[0]; while (end - 1 > n[1] && ONSET.test(p.slice(end - 1, next[0]).join(""))) end--; }
    const on = p.slice(from, n[0]), nu = p.slice(n[0], n[1] + 1).join(""), co = p.slice(n[1] + 1, end);
    from = end;
    // Doble ch, j, ts, dz: solo se alarga la primera parte (FAHT-choh).
    const coda = co.map((c, i) => (i === co.length - 1 && next && p[end] === c ? { T: "t", D: "d", c: "t", Z: "d" }[c] || LET[c] || c : LET[c] || c)).join("");
    let v = { ai: "ahy", ei: "ay", oi: "oy", au: "ow", ou: "oh-oo" }[nu] || V[nu];
    if (coda[0] === "y") { v = { ah: "ahy", eh: "ay", oh: "oy", oo: "ooy" }[v] || v; return join(on, v + coda.slice(1)); }
    if (v === "eh" && coda) v = "e";
    return join(on, v + coda);
  });
  return syl.map((x, i) => (i === st && syl.length > 1 ? x.toUpperCase() : x)).join("-");
}
const join = (on, rest) => on.map((c, i) => (c === "g" && !on[i + 1] && /^[ei]|^a?y/.test(rest) ? "gh" : LET[c] || c)).join("") + rest;

export function phon(txt) {
  return words(txt).map((w) => FIX[w] || w.split("-").map(word).join("-")).join(" ");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2);
  if (a[0] === "--check" || a[0] === "--list") {
    const T = (await import("../src/locales/en-it/words.js")).default;
    preload(Object.values(T).map((v) => v[0].replace(/-/g, " ")));
    let ok = 0;
    for (const [k, v] of Object.entries(T)) { const p = phon(v[0]); if (a[0] === "--list") console.log(`${v[0]} → ${p}`); else if (p === v[1]) ok++; else console.log(`${k}: ${v[0]} → ${v[1]} | ${p}`); }
    if (a[0] === "--check") console.log(ok === Object.keys(T).length ? `${ok} iguales ✓` : `${ok} iguales`);
  } else console.log(phon(a.join(" ")));
}
