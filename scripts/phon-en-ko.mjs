// Curso inglés → coreano: romanización oficial (según cómo suena) a partir del hangul.
// Uso: node scripts/phon-en-ko.mjs "texto" · node scripts/phon-en-ko.mjs --check (revisa todo el paquete)
import { INITIAL, VOWEL, FINAL, isHangul, jamo } from "../src/lib/hangul.js";

const F = " ㄱ ㄲ ㄳ ㄴ ㄵ ㄶ ㄷ ㄹ ㄺ ㄻ ㄼ ㄽ ㄾ ㄿ ㅀ ㅁ ㅂ ㅄ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");
const I = "ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");
const SPLIT = { ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ" };
const ASPIRATE = { ㄱ: "ㅋ", ㄷ: "ㅌ", ㅂ: "ㅍ", ㅈ: "ㅊ" };
const OPEN = { k: "ㄱ", t: "ㄷ", p: "ㅂ" };
// Palabras compuestas que no suenan como se escriben (se añade una ㄴ o no se une la consonante): escritas como suenan.
const FIX = Object.entries({
  꽃잎: "꼰닙", 나뭇잎: "나문닙", 색연필: "생년필", 식용유: "시굥뉴", 담요: "담뇨", 두통약: "두통냑", 알약: "알략", 염색약: "염생냑", 맛없: "마덥", 첫인상: "처딘상", 생산량: "생산냥", 판단력: "판단녁",
  상상력: "상상녁", 못생: "몯생", 물약: "물략", 서울역: "서울력", 밟: "밥", 휘발유: "휘발류", 한여름: "한녀름", 깻잎: "깬닙", 숲인: "숩인", 옷입: "온닙", 헛웃음: "허두슴",
  지하철역: "지하철력", 스물여섯: "스물려섯", 집안일: "지반닐", 할일: "할릴", 솔잎: "솔립", 웃어른: "우더른", 열여덟: "열려덜", 백육: "뱅뉵", 여덟: "여덜", 넓: "널", 짧: "짤", 못해: "모태", 못하: "모타", 못했: "모탰",
});

function run(word) {
  for (const [a, b] of FIX) word = word.replaceAll(a, b);
  const s = [...word].map((c) => { const [i, v, f] = jamo(c); return { i: I[i], v, f: F[f], n: false }; });
  s.forEach((x, k) => {
    const y = s[k + 1];
    if (!y || !x.f) return;
    const last = SPLIT[x.f]?.[1] || x.f, first = SPLIT[x.f] ? SPLIT[x.f][0] : "";
    if (y.i === "ㅇ") {
      if (x.f === "ㅇ") return;
      if (last === "ㅎ") { x.f = ""; if (first) y.i = first; return; } // 좋아 → joa, 많이 → mani
      x.f = first;
      y.i = last;
      if ((y.v === 20 || y.v === 6) && (last === "ㄷ" || last === "ㅌ")) y.i = last === "ㄷ" ? "ㅈ" : "ㅊ"; // 같이 → gachi
      return;
    }
    if (last === "ㅎ") { // 좋다 → jota
      x.f = first;
      if (ASPIRATE[y.i]) y.i = ASPIRATE[y.i];
      else if (y.i === "ㄴ" && !first) x.f = "ㄴ";
      else if (y.i === "ㅅ") y.i = "ㅆ";
      return;
    }
    if (y.i === "ㅎ") { // 축하 → chuka, 못하다 → motada
      const plain = last === "ㅈ" ? "ㅈ" : OPEN[FINAL[F.indexOf(last)]];
      if (plain) { x.f = first; y.i = ASPIRATE[plain]; if (last === "ㄷ" && y.v === 20) y.i = "ㅊ"; return; }
    }
    if (x.f === "ㄺ" && y.i === "ㄱ") { x.f = "ㄹ"; return; }
    let end = FINAL[F.indexOf(x.f)];
    if (y.i === "ㄹ" && end !== "l" && end !== "n") y.i = "ㄴ"; // 음료 → eumnyo
    if (end === "n" && y.i === "ㄹ") x.f = "ㄹ"; // 신라 → silla
    if (end === "l" && y.i === "ㄴ") y.i = "ㄹ"; // 설날 → seollal
    if (OPEN[end] && /[ㄴㅁ]/.test(y.i)) x.f = { k: "ㅇ", t: "ㄴ", p: "ㅁ" }[end]; // 합니다 → hamnida
  });
  return s.map((x, k) => {
    const prev = k && FINAL[F.indexOf(s[k - 1].f)];
    return (x.i === "ㄹ" && prev === "l" ? "l" : INITIAL[I.indexOf(x.i)]) + VOWEL[x.v] + FINAL[F.indexOf(x.f)];
  }).join("");
}
export const phon = (text) => text.replace(/[가-힣]+/g, run).replace(/\bCD\b/g, "ssidi");
export const phonSentence = (text) => phon(text).replace(/(^|[.!?…] +|“)([a-z])/g, (_, a, b) => a + b.toUpperCase());

if (process.argv[1]?.endsWith("phon-en-ko.mjs")) {
  if (process.argv[2] !== "--check") console.log(phon(process.argv.slice(2).join(" ")));
  else {
    const load = async (f) => (await import(`../src/locales/en-ko/${f}.js`)).default;
    let bad = 0;
    const say = (...a) => { bad++; console.log(...a); };
    const words = await load("words");
    for (const [key, v] of Object.entries(words)) {
      if (v.length !== 7) say(key, "debe tener 7 columnas");
      if (v[1] !== phon(v[0]).replace("3D", "seuridi")) say(key, v[0], v[1], "→", phon(v[0]));
      if (v[6] !== phonSentence(v[4]).replace("3D", "Seuridi")) say(key, v[4], v[6]);
      if (![...v[4]].some(isHangul) || /\d/.test(v[4].replace("3D", ""))) say(key, "frase:", v[4]);
    }
    Object.entries(await load("tricks")).forEach(([k, [v]]) => { const [a, b] = v.split(" · "); if (phon(a) !== b) say("truco", k, v, phon(a)); });
    Object.entries(await load("tips")).forEach(([k, t]) => t.screens.forEach((s) => s.examples.forEach(([ko, en]) => { if (en.split(" — ")[0] !== phonSentence(ko)) say("tip", k, ko, en); })));
    console.log(bad ? `${bad} por revisar` : `Todo bien: ${Object.keys(words).length} palabras ✓`);
    process.exitCode = bad ? 1 : 0;
  }
}
