import { teaches } from "./i18n";
import { hangulKey, isKana, koKanaKey, romanKey, romanize } from "./hangul";
import { kanaKey, romajiKey, toHiragana } from "./kana";
// Revisión de respuestas escritas en el examen.
// "ok": exacta · "almost": un solo error de letra (cuenta como correcta) · "wrong".

// NFKC: el teclado japonés puede escribir letras de ancho completo (ｈｅｌｌｏ); ’ → ' por la puntuación inteligente de iPhone.
export const normalize = (s) =>
  s.normalize("NFKC").replace(/[‘’]/g, "'").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").replace(/[.!?¡¿]/g, "");

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// Parte de la palabra correcta que no coincide (para resaltarla): [inicio, fin).
function diffRange(typed, correct) {
  let p = 0;
  while (p < typed.length && p < correct.length && typed[p] === correct[p]) p++;
  let s = 0;
  while (s < typed.length - p && s < correct.length - p && typed[typed.length - 1 - s] === correct[correct.length - 1 - s]) s++;
  return [p, Math.max(p, correct.length - s)];
}

// Japonés: vale en kanji, en kana (hiragana o katakana) o en letras normales ("mizu", "toukyou", "si" por "shi").
function checkJapanese(typed, word) {
  const raw = (s) => toHiragana(s.normalize("NFKC").toLowerCase().replace(/[\s、。！？!?.,・「」]/g, ""));
  const almost = { result: "almost", range: [0, word.en.length] };
  if (raw(typed) && raw(typed) === raw(word.en)) return { result: "ok" }; // también las siglas: ATM, DNA
  const bare = / (na|no)$/.test(word.roma) ? 1 : 0; // "静かな": también sin la partícula final
  if (/[ぁ-ヿ一-龯々]/.test(typed)) {
    const t = raw(typed), rights = [raw(word.en), raw(word.kana)];
    if (rights.some((r) => t === r || (bare && t === r.slice(0, -1)))) return { result: "ok" };
    return rights[1].length >= 4 && levenshtein(t, rights[1]) === 1 ? almost : { result: "wrong" };
  }
  const t = romajiKey(typed), full = romajiKey(word.roma);
  if (t && (t === full || t === kanaKey(word.kana) || (bare && t === romajiKey(word.roma.slice(0, -3))))) return { result: "ok" };
  return levenshtein(t, full) <= (full.length >= 7 ? 2 : full.length >= 4 ? 1 : 0) ? almost : { result: "wrong" };
}

// Coreano: vale en hangul (con o sin espacios) o en letras normales, aunque no se escriba igual que la oficial ("kimchi", "annyong").
function checkKorean(typed, word) {
  const raw = (s) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const almost = { result: "almost", range: [0, word.en.length] };
  if (/\p{Script=Hangul}/u.test(typed)) {
    const t = raw(typed), right = raw(word.en);
    if (t === right) return { result: "ok" };
    const [a, b] = [t.normalize("NFD"), right.normalize("NFD")];
    return right.length >= 2 && b.length >= 5 && levenshtein(a, b) === 1 ? almost : { result: "wrong" };
  }
  const reading = isKana(word.roma); // curso para japoneses: también vale la lectura en kana (かたかな / カタカナ)
  if (reading && isKana(typed)) {
    const [t, full] = [koKanaKey(typed), koKanaKey(word.roma)];
    if (t && t === full) return { result: "ok" };
    return levenshtein(t, full) <= (full.length >= 7 ? 2 : full.length >= 4 ? 1 : 0) ? almost : { result: "wrong" };
  }
  const t = romanKey(typed), full = romanKey(reading ? romanize(word.en) : word.roma);
  if (raw(typed) === raw(word.en) || (t && (t === full || t === hangulKey(word.en)))) return { result: "ok" };
  return full.length >= 5 && levenshtein(t, full) === 1 ? almost : { result: "wrong" };
}

export function checkAnswer(typed, correct, word) {
  if (teaches() === "ko" && word?.roma) return checkKorean(typed, word);
  if (teaches() === "ja" && word?.roma) return checkJapanese(typed, word);
  let t = normalize(typed);
  let c = normalize(correct);
  if (teaches() === "fr") {
    // Se acepta con artículo y sin él, sin acentos, "oe" por "œ" y espacio por guion.
    const plain = (s) => s.replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/-/g, " ");
    const ART = /^(?:(?:le|la|les|un|une|des) |l' ?)/;
    t = plain(t); c = plain(c);
    if (t !== c && !ART.test(c)) t = t.replace(ART, "");
  }
  if (teaches() === "it") {
    // Se acepta con artículo y sin él ("l'acqua", "un'amica"), sin acentos y espacio por guion.
    const ART = /^(?:(?:il|lo|la|i|gli|le|un|uno|una) |(?:l|un)' ?)/;
    t = t.replace(/-/g, " "); c = c.replace(/-/g, " ");
    if (t !== c && !ART.test(c)) t = t.replace(ART, "");
  }
  if (teaches() === "de") {
    // Se acepta con artículo y sin él, "ae/oe/ue" o "a/o/u" por "ä/ö/ü", "ss" por "ß", espacio por guion y sin "sich".
    const raw = (s) => s.normalize("NFKC").replace(/[‘’]/g, "'").trim().toLowerCase().replace(/ß/g, "ss").replace(/-/g, " ").replace(/\s+/g, " ").replace(/[.!?,…]/g, "").trim();
    const long = (s) => s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
    const ART = /^(?:der|die|das|den|dem|ein|eine|einen|sich) /;
    const bare = (s) => (ART.test(raw(correct)) ? s : s.replace(ART, ""));
    const typedRaw = bare(raw(typed)), right = raw(correct);
    if ([right, right.replace(/^sich /, "")].some((x) => long(x) === long(typedRaw) || normalize(x) === normalize(typedRaw))) return { result: "ok" };
    t = normalize(typedRaw); c = normalize(right);
  }
  if (teaches() === "es") {
    // Se acepta con artículo ("la casa") y sin él. Sin acentos vale; "ano" por "año" cuenta como casi.
    const bare = t.replace(/^(el|la|los|las|un|una|unos|unas) /, "");
    if (t !== c && !/^(el|la|los|las|un|una|unos|unas) /.test(c)) t = bare;
    if (t === c && /ñ/i.test(correct) && !/[ñ\u0303]/i.test(typed)) { const at = correct.toLowerCase().indexOf("ñ"); return { result: "almost", range: [at, at + 1] }; }
  }
  if (t === c) return { result: "ok" };
  // Margen de "casi" solo en palabras de 4+ letras, para no aceptar otra palabra corta.
  if (c.length >= 4 && levenshtein(t, c) === 1) return { result: "almost", range: teaches() !== "de" || c.length === correct.length ? diffRange(t, c) : [0, correct.length] };
  return { result: "wrong" };
}
