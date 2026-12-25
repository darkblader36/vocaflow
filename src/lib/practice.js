// Ejercicios de práctica al final de una lección (no cambian el SRS: solo refuerzan).
// Tipos: listen (escucha y elige el significado), choose (elige la palabra en inglés),
// build (arma la palabra con letras), pairs (une inglés con español) y sentence (completa la frase de ejemplo).
import { WORDS, soundOf } from "../data/words";
import { teaches } from "./i18n";
import { morae } from "./kana";

export const PRACTICE_BONUS_XP = 10; // práctica perfecta (solo si la lección sumó XP)
export const MAX_RETRIES = 2; // veces que un ejercicio fallado vuelve al final

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const uniq = (list) => list.filter((w, i) => list.findIndex((x) => x.id === w.id) === i);
// El emoji puede repetirse entre regiones; en un mismo ejercicio nunca se muestran dos iguales.
const emojiKey = (w) => `emoji:${w.emoji.replace(/\uFE0F/g, "")}`;

// Opciones incorrectas: primero de la misma lección, luego de la misma categoría, luego cualquiera gratis.
// Nunca dos opciones con el mismo texto en inglés o en español, ni con el mismo emoji.
export function distractors(word, pool, n = 3) {
  const used = new Set([word.en, word.es, emojiKey(word), `roma:${word.roma}`, `suena:${soundOf(word)}`]); // tampoco dos que suenen igual
  const out = [];
  const sources = [shuffle(pool), shuffle(WORDS.filter((w) => w.cat === word.cat)), shuffle(WORDS.filter((w) => w.free))];
  for (const src of sources) {
    for (const w of src) {
      if (out.length >= n) return out;
      if (used.has(w.en) || used.has(w.es) || used.has(emojiKey(w)) || (w.roma && used.has(`roma:${w.roma}`)) || used.has(`suena:${soundOf(w)}`)) continue;
      used.add(w.en); used.add(w.es); used.add(emojiKey(w)); used.add(`roma:${w.roma}`); used.add(`suena:${soundOf(w)}`);
      out.push(w);
    }
  }
  return out;
}

// Fichas para armar la palabra: sus letras o, en japonés, los sonidos de su lectura (みず → み, ず).
export const unitsOf = (word) => (word.kana ? morae(word.kana) : word.en.split(""));

function scrambled(letters) {
  const en = letters.join("");
  if (new Set(letters).size < 2) return letters;
  let s;
  do { s = shuffle(letters); } while (s.join("") === en);
  return s;
}

// Completa la frase: la palabra debe aparecer tal cual en su frase de ejemplo ("I eat ___ for breakfast").
// Si en la frase va conjugada o en plural ("blue eyes"), esa palabra no usa este ejercicio.
const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function splitSentence(word) {
  if (teaches() === "ko") { // las partículas van pegadas a la palabra: "물을" = 물 + 을
    const m = new RegExp(`(^|[^가-힣])${escapeRe(word.en)}(?=(은|는|이|가|을|를|에|에서|에게|의|도|만|로|으로|와|과|하고|까지|부터|보다|처럼|마다|예요|이에요)?(?![가-힣]))`).exec(word.exEn || "");
    if (!m || word.exEn.split(word.en).length !== 2) return null;
    const at = m.index + m[1].length;
    return { before: word.exEn.slice(0, at), match: word.en, after: word.exEn.slice(at + word.en.length) };
  }
  if (teaches() === "ja") { // sin espacios entre palabras: vale si aparece una sola vez y no es una partícula suelta
    const p = word.exEn.split(word.en);
    return p.length === 2 && (word.en.length > 1 || /[一-龯]/.test(word.en)) ? { before: p[0], match: word.en, after: p[1] } : null;
  }
  const m = (teaches() !== "en"
    ? new RegExp(`(^|[^\\p{L}])(${escapeRe(word.en)})(?!\\p{L})`, "iu")
    : new RegExp(`(^|[^A-Za-z'])(${escapeRe(word.en)})(?![A-Za-z])`, "i")).exec(word.exEn || "");
  if (!m) return null;
  const at = m.index + m[1].length;
  return { before: word.exEn.slice(0, at), match: m[2], after: word.exEn.slice(at + m[2].length) };
}
export const hasSentence = (word) => !!splitSentence(word);

let seq = 0;
export function makeExercise(type, word, pool) {
  const key = `${type}-${word ? word.id : "pairs"}-${seq++}`;
  if (type === "listen" || type === "choose") return { type, key, word, options: shuffle([word, ...distractors(word, pool)]) };
  if (type === "sentence") return { type, key, word, parts: splitSentence(word), options: shuffle([word, ...distractors(word, pool)]) };
  if (type === "build") return { type, key, word, letters: scrambled(unitsOf(word)) };
  return null;
}
export function makePairs(words) {
  const left = shuffle(words).filter((w, i, a) => a.findIndex((x) => emojiKey(x) === emojiKey(w) || x.en === w.en || (w.roma && x.roma === w.roma)) === i).slice(0, 5);
  return { type: "pairs", key: `pairs-${seq++}`, left, right: shuffle(left) };
}
// Rehace un ejercicio fallado con otro orden de opciones/letras.
export function retryOf(ex, pool) {
  const again = ex.type === "pairs" ? makePairs(ex.left) : makeExercise(ex.type, ex.word, pool);
  return { ...again, retries: (ex.retries || 0) + 1 };
}

// Plan para una lección: cada palabra aparece al menos una vez; ~7-9 ejercicios (hasta 2 de completar la frase).
export function buildPractice(words) {
  if (words.length < 3) return [];
  const w = shuffle(words);
  const n = w.length;
  const listen = w.slice(0, 3);
  const choose = uniq([...w.slice(3, 5), ...w]).slice(0, 2);
  // Para armar se prefieren palabras de hasta 9 letras (caben en una fila); nunca las de dos palabras ("next to").
  const buildable = (x) => (x.kana ? /^([ぁ-んァ-ヶー]+|[가-힣]+)$/.test(x.kana) && unitsOf(x).length > 1 : /^\p{L}+$/u.test(x.en));
  const fits = (x) => buildable(x) && unitsOf(x).length <= (x.kana ? 6 : 9);
  const build = uniq([...w.slice(5, 8).filter(fits), ...shuffle(w).filter(fits), ...w.filter(buildable)]).slice(0, n >= 7 ? 3 : 2);
  // Completa la frase: reemplaza el segundo "elige" y el tercer "escucha" cuando su palabra tiene frase.
  const asSentence = (type, x) => makeExercise(x && hasSentence(x) ? "sentence" : type, x, words);
  const L = listen.map((x, i) => (i === 2 ? asSentence("listen", x) : makeExercise("listen", x, words)));
  const C = choose.map((x, i) => (i === 1 ? asSentence("choose", x) : makeExercise("choose", x, words)));
  const B = build.map((x) => makeExercise("build", x, words));
  // Si faltan palabras para armar (p. ej. verbos frasales), se cambian por escuchar/elegir.
  const wanted = n >= 7 ? 3 : 2;
  const spare = shuffle(w).slice(0, wanted - B.length)
    .map((x, i) => makeExercise(i % 2 ? "listen" : "choose", x, words));
  const out = [];
  out.push(L[0], C[0], B[0] || spare.shift(), C[1], makePairs(words), B[1] || spare.shift(), L[1], L[2]);
  out.push(B[2] || spare.shift());
  return out.filter(Boolean);
}
