// Genera la pronunciación en katakana de una palabra o frase en inglés para hablantes de japonés.
// Parte de los sonidos reales (arpa.mjs); de la escritura y de la pronunciación en español solo toma las
// vocales débiles. Distingue lo que el katakana permite: si/shi (スィ/シ), ti (ティ), tu (トゥ), fa (ファ), va (ヴァ).
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-ja.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-ja.mjs --check                  (compara todas las del paquete ja)
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

// Filas a-i-u-e-o de cada consonante.
const ROW = {
  "": "ア イ ウ エ オ", K: "カ キ ク ケ コ", G: "ガ ギ グ ゲ ゴ", S: "サ スィ ス セ ソ", Z: "ザ ズィ ズ ゼ ゾ", TH: "サ スィ ス セ ソ", DH: "ザ ズィ ズ ゼ ゾ",
  T: "タ ティ トゥ テ ト", D: "ダ ディ ドゥ デ ド", N: "ナ ニ ヌ ネ ノ", HH: "ハ ヒ フ ヘ ホ", B: "バ ビ ブ ベ ボ", P: "パ ピ プ ペ ポ", M: "マ ミ ム メ モ",
  Y: "ヤ イ ユ イェ ヨ", R: "ラ リ ル レ ロ", L: "ラ リ ル レ ロ", W: "ワ ウィ ウ ウェ ウォ", F: "ファ フィ フ フェ フォ", V: "ヴァ ヴィ ヴ ヴェ ヴォ",
  SH: "シャ シ シュ シェ ショ", CH: "チャ チ チュ チェ チョ", JH: "ジャ ジ ジュ ジェ ジョ", ZH: "ジャ ジ ジュ ジェ ジョ", TS: "ツァ ツィ ツ ツェ ツォ",
};
const row = Object.fromEntries(Object.entries(ROW).map(([k, v]) => [k, Object.fromEntries(v.split(" ").map((x, i) => ["aiueo"[i], x]))]));
const YROW = { K: "キ", G: "ギ", N: "ニ", HH: "ヒ", B: "ビ", P: "ピ", M: "ミ", R: "リ", L: "リ", F: "フ", V: "ヴ", T: "テ", D: "デ", S: "ス" };
const SMALL = { a: "ャ", u: "ュ", o: "ョ" };
// Consonante sin vocal.
const SOLO = { K: "ク", G: "グ", S: "ス", Z: "ズ", TH: "ス", DH: "ズ", T: "ト", D: "ド", N: "ン", HH: "フ", B: "ブ", P: "プ", M: "ム", Y: "イ", R: "ル", L: "ル", W: "ウ", F: "フ", V: "ヴ", SH: "シュ", CH: "チ", JH: "ジ", ZH: "ジュ", NG: "ング", TS: "ツ" };
// Vocal → [fila, lo que sigue].
const VOW = { AA: ["a", ""], AE: ["a", ""], AH: ["a", ""], AO: ["o", "ー"], AW: ["a", "ウ"], AY: ["a", "イ"], EH: ["e", ""], ER: ["a", "ー"], EY: ["e", "イ"], IH: ["i", ""], IY: ["i", "ー"], OW: ["o", "ウ"], OY: ["o", "イ"], UH: ["u", ""], UW: ["u", "ー"] };
const isV = (x) => /\d$/.test(x || "");
// Palabras cuyo katakana usual se aparta de la regla.
const FIX = { year: "イヤー", orange: "オレンジ", goodbye: "グッドバイ", clothes: "クローズ", earrings: "イアリングズ", parents: "ペアレンツ", half: "ハーフ", forget: "フォーゲット", chocolate: "チョコレート", bedroom: "ベッドルーム", midnight: "ミッドナイト", towel: "タオル", usually: "ユージュアリー", lasagna: "ラザニア", paella: "パエリア", tsunami: "ツナミ", sushi: "スシ", business: "ビジネス", schedule: "スケジュール", copy: "コピー", lettuce: "レタス", wetsuit: "ウェットスート", id: "アイディー", ufo: "ユーエフオウ", atm: "エイティーエム", tissue: "ティシュー", mascara: "マスカラ", manicure: "マニキュア", cause: "コーズ", region: "リージョン", minibar: "ミニバー", penguin: "ペングウィン", pocketknife: "ポケットナイフ", heatstroke: "ヒートストロウク" };

function one(w, spelled, ev) {
  // ER ante vocal = vocal débil + R (battery バタリー); "arr" suena con ア (carry キャリー).
  let g = w.replace(/ER(\d)(?= [A-Z]+\d)/g, "AH$1 R");
  if (/arr/.test(spelled)) g = g.replace(/EH(\d)(?= R [A-Z]+\d)/, "AE$1");
  const p = g.split(" ");
  const nv = p.filter(isV).length;
  let o = "", vi = -1;
  for (let i = 0; i < p.length; i++) {
    let c = "", yod = false;
    const x = p[i];
    if (!isV(x)) {
      const n = p[i + 1], n2 = p[i + 2];
      if (x === "T" && n === "S" ) { p[i + 1] = "TS"; continue; }
      if (x === "D" && n === "Z") continue;
      if (isV(n)) c = x;
      else if (n === "Y" && isV(n2) && YROW[x]) { c = x; yod = true; i++; }
      else {
        if (x === "M" && /^[PB]$/.test(n)) o += "ン";
        else if (x === "NG" && /^[KG]$/.test(n)) o += "ン";
        else if (x === "R" && isV(p[i - 1]) && /^(AA|AO|ER)/.test(p[i - 1])) { /* ya alargó la vocal */ }
        else if (x === "R" && isV(p[i - 1])) o += "ア";
        else o += SOLO[x];
        continue;
      }
      i++;
    }
    const v = p[i], b = v.slice(0, -1), s = v.slice(-1), n = p[i + 1] || "", n2 = p[i + 2] || "";
    vi++;
    const e = ev?.[vi]?.[0];
    let [r, tail] = VOW[b];
    if (c === "NG") { o += "ング"; c = ""; }
    if (b === "AA") { if (n === "R" && !isV(n2)) tail = "ー"; else if (/o/.test(spelled) && e !== "a" || /o/.test(spelled) && !/a/.test(spelled) || /wa/.test(spelled) && c === "W") { r = "o"; if (/au|aw|oa/.test(spelled)) tail = "ー"; } else if (s !== "0" && /^(DH|M|L)$/.test(n) && /a/.test(spelled)) tail = "ー"; }
    if (b === "AO" && n === "R" && !n2 && !/^fo(u)?r$/.test(spelled)) tail = "ア"; // door ドア
    if (b === "AW" && /^ER/.test(n)) { o += row[c][r] + "ワー"; i++; vi++; continue; } // shower シャワー
    if (b === "IY" && n === "R" && !isV(n2)) tail = ""; // ear イア
    if (b === "AO" && c === "W" && n === "L" && isV(n2)) tail = "";
    if (b === "AO" && /^[TKPDGSNFLZ]|^NG|^TH|^SH/.test(n) && /o/.test(spelled) && !/ough|aw|au|oa/.test(spelled) && !(n === "L" && !n2)) tail = "";
    if (b === "AH" && s === "0") {
      if (n === "L" && !isV(n2) && c && (!e || /[eo]/.test(e) || !n2)) { if (/^[TD]$/.test(c)) o += SOLO[c]; else o += /^(SH|CH|JH|ZH)$/.test(c) ? row[c][c === "SH" || c === "ZH" ? "a" : "e"] : SOLO[c] === "ン" ? "ナ" : SOLO[c]; continue; }
      r = n === "S" && !n2 && /ous$/.test(spelled) ? "a" : c === "SH" || c === "ZH" ? (n === "N" ? "o" : e || "a") : (c === "JH" && n === "N") ? "e" : (n === "JH" && !n2) ? "i" : n === "S" && !n2 && /ous$/.test(spelled) ? "a" : n === "M" && !n2 && /um$/.test(spelled) ? "a" : e || "a";
      if (n === "N" && !n2) r = /^(S|Z)$/.test(c) ? "u" : c === "CH" ? "i" : r; // lesson レッスン, kitchen キッチン
    }
    if (b === "IH" && s !== "1" && e === "e" && n !== "JH") r = "e";
    if (b === "AE" && s === "0") r = e || "a";
    if (b === "IY" && s !== "1" && isV(n)) tail = "";
    if (b === "IY" && !n && /day$/.test(spelled)) { r = "e"; tail = "イ"; }
    if (b === "UW" && c === "N" && /n(ew|u|eu)/.test(spelled)) yod = true;
    if (/^(UH|IH|EH)$/.test(b) && n === "R" && !isV(n2)) { /* エア, イア, ウア: la R pone la ア */ }
    if (b === "AE" && /^[KG]$/.test(c) && r === "a") o += YROW[c] + "ャ";
    else if (yod) o += c === "T" || c === "D" || c === "S" ? YROW[c] + "ュ" : YROW[c] + (SMALL[r] || { i: "ィ", e: "ェ" }[r]);
    else if (r === "u" && c === "HH" ) o += "フ";
    else o += row[c][r];
    o += tail;
    // Consonante doble (ッ) tras vocal corta acentuada: アップル, ベッド, フィッシュ.
    const short = /^(AE|EH|IH|UH|AH)[12]$/.test(v) || (r === "o" && tail === "" && s !== "0" && b !== "OW");
    if (/^I[HY]\d$/.test(v) && n === "R" && isV(n2) && /ear|eer/.test(spelled)) o += "ア"; // hearing ヒアリング
    if (/^(AH|IH)0$/.test(v) && /^(T|K|SH|JH)$/.test(n) && !n2 && !/^(ei|ai)/.test(tail)) o += "ッ"; // ticket, music, finish
    if (short && n) {
      const end = !n2 || (/^(S|TS)$/.test(n2) && !p[i + 3]);
      const weak = /^(IY0|ER0)$/.test(n2) && !p[i + 3] || (n2 === "AH0" && /^[LN]$/.test(p[i + 3]) && !p[i + 4]);
      const ing = n2 === "IH0" && p[i + 3] === "NG" && !p[i + 4] && /^(K|P|SH)$/.test(n); // shopping ショッピング
      if (ing || (/^(K|P|CH)$/.test(n) && (end || weak)) || (/^(T|D|G|SH|JH)$/.test(n) && end)) o += "ッ";
    }
  }
  return o.replace(/ーー+/g, "ー").replace(/アアー/g, "アー").replace(/ッン/g, "ン");
}

export const ja = (en) => {
  const ws = arpa(en), eps = (phonOf[en] || "").split(/[ -]+/), sp = en.toLowerCase().split(/[ -]+/);
  return ws.map((w, i) => (sp[i] === "the" ? (/^[AEIOU]/.test(ws[i + 1] || "") ? "ズィ" : "ザ") : FIX[sp[i]]) || one(w, sp[i] || en, eps.length === ws.length ? esV(w, eps[i]) : null)).join(" ");
};

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const words = (await import("../src/locales/ja/words.js")).default;
  const diff = WORDS.filter((w) => words[w.en]?.[1] !== ja(w.en));
  diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", ja(w.en)));
  console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
} else args.forEach((a) => console.log(a, "→", ja(a)));
