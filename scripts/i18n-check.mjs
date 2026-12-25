// npm run i18n: revisa que cada idioma tenga todos los textos, palabras y tips. (--missing pt lista lo que falta)
import { execSync } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const LOCALES = ["es-fr", "pt", "pt-es", "en", "en-fr", "en-de", "en-ja", "en-it", "en-ko", "ja", "ja-ko", "zh", "ko", "de", "fr", "fr-es", "it", "hi", "id", "vi"];
const NO_SPACES = ["ja", "ja-ko", "zh"]; // idiomas que no separan con espacios
// Cursos que no enseñan inglés: words.js trae [palabra que se aprende, pronunciación, artículo, significado, frase, frase en inglés].
const ARTICLES = { en: /^(|el|la|los|las)$/, "pt-es": /^(|el|la|los|las)$/, "fr-es": /^(|el|la|los|las)$/, "es-fr": /^(|le|la|les|l’[mf])$/, "en-fr": /^(|le|la|les|l’[mf])$/, "en-de": /^(|der|die|das)$/, "en-ja": /^$/, "en-ko": /^$/, "ja-ko": /^$/, "en-it": /^(|il|lo|la|i|gli|le|l’[mf])$/ };
const files = execSync("git ls-files -co --exclude-standard src").toString().trim().split("\n").filter((f) => /\.jsx?$/.test(f) && !f.includes("locales/") && !f.endsWith("lib/i18n.js"));
const keys = new Set();
for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/\$t\(("(?:[^"\\]|\\.)*")/g)) keys.add(JSON.parse(m[1]));

const dir = mkdtempSync(join(tmpdir(), "i18n-"));
const load = async (entry, name) => {
  const out = join(dir, `${name}.mjs`);
  execSync(`npx esbuild ${entry} --bundle --platform=node --format=esm --outfile=${out} --log-level=error`);
  return import(pathToFileURL(out).href);
};
const { WORDS, CATEGORIES } = await load("src/data/words.js", "words");
const { TRICKS } = await load("src/lib/tricks.js", "tricks");
const { TIPS } = await load("src/data/tips.js", "tips");
CATEGORIES.forEach((c) => keys.add(c.label));

let bad = 0;
const report = (title, list, n = 15) => { if (!list.length) return; bad += list.length; console.log(`  ✗ ${title}: ${list.length}`); list.slice(0, n).forEach((x) => console.log("     ", x)); };
const holes = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join();
for (const l of LOCALES) {
  const pack = (await load(`src/locales/${l}/index.js`, l)).default;
  const all = process.argv.includes("--missing") ? 1e9 : 15;
  console.log(`${l}: ${Object.keys(pack.ui).length} textos, ${Object.keys(pack.words).length} palabras, ${Object.keys(pack.tips).length} tips`);
  report("textos sin traducir", [...keys].filter((k) => !(k in pack.ui) && (!l.startsWith("es-") || /inglés/i.test(k))), all); // es-*: la app ya está en español
  report("textos que ya no se usan", Object.keys(pack.ui).filter((k) => !keys.has(k)), all);
  report("datos {0} distintos", Object.entries(pack.ui).filter(([k, v]) => holes(k) !== holes(v)).map(([k, v]) => `${k} → ${v}`), all);
  if (!NO_SPACES.includes(l)) report("espacios distintos en los bordes", Object.entries(pack.ui).filter(([k, v]) => /^ /.test(k) !== /^ /.test(v)).map(([k]) => k), all);
  report("palabras sin traducir", WORDS.filter((w) => !pack.words[w.en]).map((w) => w.en), all);
  const en = new Set(WORDS.map((w) => w.en));
  report("palabras que no existen", Object.keys(pack.words).filter((w) => !en.has(w)), all);
  const es = !!ARTICLES[l]; // la frase en español puede ser la de la app; en los demás es obligatoria
  report("palabras incompletas", Object.entries(pack.words).filter(([, v]) => es
    ? !v[0]?.trim() || !v[1]?.trim() || !ARTICLES[l].test(v[2]) || /[(/]/.test(v[0]) || (l === "en" ? !!v[4] !== !!v[5] : !v[4])
    : v.length !== 3 || v.some((x) => !x?.trim())).map(([k]) => k), all);
  if (es) report("trucos de Axo sin escribir", TRICKS.filter((t) => !pack.tricks[t.id]).map((t) => t.id), all);
  const seen = {}; // la práctica muestra opciones por significado: no puede haber dos iguales
  for (const [k, v] of Object.entries(pack.words)) (seen[(es ? v[3] || k : v[0]).toLowerCase()] ??= []).push(k);
  report("significados repetidos", Object.entries(seen).filter(([, v]) => v.length > 1).map(([k, v]) => `${k}: ${v.join(", ")}`), all);
  report("tips sin escribir", Object.keys(TIPS).filter((k) => !pack.tips[k]), all);
}
if (process.argv.includes("--keys")) console.log(JSON.stringify([...keys]));
console.log(bad ? `${bad} pendientes` : "Todo completo ✓");
process.exitCode = bad ? 1 : 0;
