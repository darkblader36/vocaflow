// Genera la pronunciación en hangul de una palabra o frase en inglés para hablantes de coreano.
// Parte de los sonidos reales (arpa.mjs) y sigue las reglas coreanas para escribir palabras extranjeras
// (외래어 표기법), con vocales americanas: hot 핫, bag 배그 / back 백, milk 밀크, plate 플레이트.
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-ko.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-ko.mjs --check                  (compara todas las del paquete ko)
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", V = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const syl = ([l, v, t]) => String.fromCharCode(0xac00 + (L.indexOf(l) * 21 + V.indexOf(v)) * 28 + T.indexOf(t || " "));
const ON = { K: "ㅋ", G: "ㄱ", S: "ㅅ", Z: "ㅈ", TH: "ㅅ", DH: "ㄷ", T: "ㅌ", D: "ㄷ", N: "ㄴ", HH: "ㅎ", B: "ㅂ", P: "ㅍ", M: "ㅁ", R: "ㄹ", L: "ㄹ", F: "ㅍ", V: "ㅂ", SH: "ㅅ", CH: "ㅊ", JH: "ㅈ", ZH: "ㅈ", TS: "ㅊ", DZ: "ㅈ", NG: "ㅇ", "": "ㅇ" };
// Vocal → [vocal, segunda sílaba].
const VOW = { AA: ["ㅏ"], AE: ["ㅐ"], AH: ["ㅓ"], AO: ["ㅗ"], AW: ["ㅏ", "ㅜ"], AY: ["ㅏ", "ㅣ"], EH: ["ㅔ"], ER: ["ㅓ"], EY: ["ㅔ", "ㅣ"], IH: ["ㅣ"], IY: ["ㅣ"], OW: ["ㅗ"], OY: ["ㅗ", "ㅣ"], UH: ["ㅜ"], UW: ["ㅜ"] };
const YV = { "ㅏ": "ㅑ", "ㅐ": "ㅒ", "ㅓ": "ㅕ", "ㅔ": "ㅖ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅣ": "ㅣ" };
const WV = { "ㅏ": "ㅘ", "ㅐ": "ㅙ", "ㅓ": "ㅝ", "ㅔ": "ㅞ", "ㅗ": "ㅝ", "ㅜ": "ㅜ", "ㅣ": "ㅟ" };
const isV = (x) => /\d$/.test(x || "");
const STOP = { K: "ㄱ", P: "ㅂ", T: "ㅅ", B: "ㅂ" };
// Palabras cuya escritura habitual se aparta de la regla.
const FIX = { coffee: "커피", hello: "헬로", big: "빅", good: "굿", thirty: "서티", use: "유즈", close: "클로즈", onion: "어니언", necklace: "네클리스", real: "리얼", length: "렝스", outlet: "아웃렛", check: "체크", broken: "브로컨", makeup: "메이크업", alarm: "알람", pizza: "피자", pretzel: "프레첼", pretzels: "프레첼즈", kitchen: "키친", clothes: "클로즈", orange: "오린지", chocolate: "초컬릿", tsunami: "쓰나미", sushi: "스시", goodbye: "굿바이", your: "유어", you: "유", our: "아워", year: "이어", wolf: "울프", id: "아이디", ufo: "유에프오", atm: "에이티엠", usually: "유주얼리", usual: "유주얼", casual: "캐주얼", schedule: "스케줄", towel: "타월", flower: "플라워", shower: "샤워", tower: "타워", power: "파워", hour: "아워", flour: "플라워", sour: "사워", area: "에어리어", business: "비즈니스", restaurant: "레스터런트", a: "어", hundred: "헌드레드", takeoff: "테이크오프", takeout: "테이크아웃", checkout: "체크아웃", burnout: "번아웃", workout: "워크아웃", toothache: "투스에이크", startup: "스타트업", backup: "백업", checkup: "체크업", liftoff: "리프트오프", heatstroke: "히트스트로크", halftime: "하프타임", spacesuit: "스페이스수트", jaguar: "재규어", iguana: "이과나", penguin: "펭귄", figure: "피겨", mercury: "머큐리", valuable: "밸류어블", character: "캐릭터", marathon: "매러손", parallel: "패럴렐", marinate: "매리네이트", clarinet: "클래리넷", carousel: "캐러셀", mascara: "매스캐라", strengths: "스트렝스", waffle: "와플", employee: "엠플로이", exit: "엑싯", news: "뉴스", newspaper: "뉴스페이퍼", newsletter: "뉴스레터", unemployed: "언엠플로이드", unemployment: "언엠플로이먼트", unusual: "언유주얼", system: "시스템", ecosystem: "에코시스템" };

function one(w, spelled, ev) {
  // million 밀리언, failure 페일리어, opinion 어피니언
  if (!/[nl]u/.test(spelled)) w = w.replace(/\b(L|N|V) Y (?=ER0|AH0 \w)/g, "$1 IY0 ");
  else w = w.replace(/\b(L|V) Y (?=ER0)/g, "$1 IY0 ");
  if (/arr/.test(spelled)) w = w.replace(/EH(\d)(?= R \w+\d)/, "AE$1"); // carry 캐리
  const p = w.split(" "), o = [];
  let vi = -1;
  const last = () => o[o.length - 1];
  const open = () => o.length && !last()[2];
  const add = (l, v) => o.push([l, v, ""]);
  for (let i = 0; i < p.length; i++) {
    const x = p[i], n = p[i + 1], n2 = p[i + 2], prev = p[i - 1];
    let c = "", glide = "";
    if (!isV(x)) {
      if (x === "T" && n === "S" && !isV(n2)) { p[i + 1] = "TS"; continue; }
      if (x === "D" && n === "Z" && !isV(n2)) { p[i + 1] = "DZ"; continue; }
      if (x === "W" || x === "Y") { if (!isV(n)) continue; glide = x; i++; }
      else if (isV(n)) { c = x; i++; }
      else if (n === "Y" && isV(n2)) { c = x; glide = "Y"; i += 2; }
      else if (n === "W" && isV(n2) && /^(K|G)$/.test(x)) { c = x; glide = "W"; i += 2; }
      else {
        // Consonante sin vocal
        if (/^(M|N|NG)$/.test(x)) {
          const j = { M: "ㅁ", N: "ㄴ", NG: "ㅇ" }[x];
          if (open()) last()[2] = j; else o.push([last()?.[2] === "ㄹ" ? "ㄹ" : "ㅇ", "ㅡ", j]);
        } else if (x === "L") { if (open()) last()[2] = "ㄹ"; else add("ㄹ", "ㅡ"); }
        else if (x === "R") {
          if (/^(EH|IH|UH|AE|EY|IY|UW|AY)/.test(prev) || (/^AO/.test(prev) && !n && p[i - 2] !== "W" && !/^(four|for|your)$/.test(spelled))) add("ㅇ", "ㅓ"); // hair 헤어, ear 이어, door 도어
        } else if (STOP[x] && open() && !(/^AA/.test(prev || "") && last()[1] === "ㅗ") && (/^(AE|EH|IH|AH|UH|AA|AW)\d/.test(prev || "") || (x === "K" && n === "S" && /^AO/.test(prev || ""))) && !/^(L|R|M|N|W|Y)$/.test(n || "") ) last()[2] = STOP[x];
        else if (x === "SH") add("ㅅ", n === "R" ? "ㅠ" : "ㅣ");
        else if (/^(CH|JH|ZH)$/.test(x)) add(ON[x], "ㅣ");
        else add(ON[x], "ㅡ");
        continue;
      }
    }
    const v = p[i], b = v.slice(0, -1), s = v.slice(-1), nx = p[i + 1] || "", nx2 = p[i + 2] || "";
    vi++;
    const e = ev?.[vi]?.[0];
    let [r, r2] = VOW[b], t = "";
    // L entre vocales o tras consonante: ㄹㄹ (hello 헬로, plate 플레이트)
    if (c === "L" && open() && i !== 1 && p[i - 2] !== "SH" && !(p[i - 2] === "R" && last()[1] === "ㅓ" && last()[0] === "ㅇ")) last()[2] = "ㄹ";
    if (b === "AA" && /[ao]ugh|aw|au/.test(spelled) && nx !== "R") r = "ㅗ"; // caught 코트, laundry 론드리
    if (b === "AA" && nx === "R" && isV(nx2) && /o/.test(spelled)) r = "ㅗ"; // sorry, tomorrow
    if (b === "AA" && /^(S|F|G|TH)$/.test(nx) && /o/.test(spelled)) r = "ㅗ"; // soft, boss, frog
    if (b === "AA" && glide === "W" && /wa|qua/.test(spelled)) r = "ㅓ"; // watch 워치
    if (b === "IY" && s !== "1" && !nx && /day$/.test(spelled)) [r, r2] = VOW.EY; // Monday
    if (b === "AW" && /^ER/.test(nx)) { o.push([ON[c], "ㅏ", ""], ["ㅇ", "ㅝ", ""]); i++; vi++; continue; } // flower 플라워
    if (glide === "Y" && c && b === "ER") { o.push([ON[c], "ㅠ", ""], ["ㅇ", "ㅓ", ""]); continue; } // manicure 매니큐어
    if (glide === "W" && b === "OW") r2 = "ㅜ"; // woke 워우크
    if (b === "AH" && s === "0") {
      const le = /(le|el)([sdbw]|$)/.test(spelled);
      if (!nx && c && /a$/.test(spelled)) r = "ㅏ"; // sofa 소파
      else if (nx === "L" && c && (!nx2 || (le && !isV(nx2))) && (le || /^(T|D)$/.test(c)) && !/^(SH|CH|JH|ZH|R|L|N|M)$/.test(c)) r = "ㅡ"; // apple 애플
      else if (nx === "L" && /ful/.test(spelled) && c === "F") r = "ㅜ"; // beautiful 뷰티풀
      else if (glide === "Y" && c && /u/.test(spelled)) r = "ㅜ"; // ambulance 앰뷸런스
      else if (nx === "N" && (!nx2 || nx2 === "L") && (/^(T|D|S|Z|V)$/.test(c) || (c === "P" && /pen$/.test(spelled)))) r = "ㅡ"; // lesson 레슨
      else if (nx === "N" && !nx2 && /^(K|CH)$/.test(c) && /en$/.test(spelled)) r = "ㅣ"; // chicken 치킨
      else if (nx === "T" && c && /(et|it)(s|ball)?$/.test(spelled)) r = "ㅣ"; // ticket 티킷
      else if (nx === "JH" && !nx2 && /[ae]ge$/.test(spelled)) r = "ㅣ"; // message 메시지
      else if (nx === "Z" && !nx2 && /es$/.test(spelled)) r = "ㅣ"; // wages 웨이지즈
      else if (nx === "D" && !nx2 && /ed$/.test(spelled)) r = "ㅣ"; // excited 익사이티드
      else if (nx === "S" && /([lnr]ess|ace|est)(es)?$/.test(spelled)) r = "ㅣ"; // happiness 해피니스
      else if (nx === "M" && !nx2 && /(s|th)m$/.test(spelled)) r = "ㅡ"; // rhythm 리듬
      else if (e === "i") r = "ㅣ"; // family 패밀리
    }
    if (b === "UW" && ((c === "N" && /n(ew|u|eu)/.test(spelled)) || (c === "T" && /t(u|ew)/.test(spelled)) || (c === "D" && /d(u|ew)/.test(spelled) && !/doo/.test(spelled)))) glide = "Y"; // news 뉴스
    if (c === "SH") glide = "Y"; // sha 샤, she 시
    if (c === "SH" && r === "ㅐ") r = "ㅑ"; // shampoo 샴푸
    else if (glide === "Y") r = YV[r];
    if (glide === "W") r = WV[r];
    if (c === "NG") { if (open()) last()[2] = "ㅇ"; c = ""; }
    if (c === "" && !glide && /^ER/.test(p[i - 1] || "")) c = "R"; // battery 배터리
    o.push([ON[c], r, t]);
    if (b === "EH" && s === "1" && nx === "R" && isV(nx2) && /ear|air|are|ar[iy]/.test(spelled)) add("ㅇ", "ㅓ"); // scary 스케어리
    if (/^I[HY]/.test(b) && nx === "R" && isV(nx2) && /ear|eer/.test(spelled)) add("ㅇ", "ㅓ"); // hearing 히어링
    if (r2) add("ㅇ", r2);
  }
  return o.map(syl).join("");
}

export const ko = (en) => {
  const ws = arpa(en), eps = (phonOf[en] || "").split(/[ -]+/), sp = en.toLowerCase().split(/[ -]+/);
  return ws.map((w, i) => (sp[i] === "the" ? (/^[AEIOU]/.test(ws[i + 1] || "") ? "디" : "더") : FIX[sp[i]]) || one(w, sp[i] || en, eps.length === ws.length ? esV(w, eps[i]) : null)).join(" ");
};

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const words = (await import("../src/locales/ko/words.js")).default;
  const diff = WORDS.filter((w) => words[w.en]?.[1] !== ko(w.en));
  diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", ko(w.en)));
  console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
} else if (args[0] === "--list") console.log(WORDS.map((w) => `${w.en} ${ko(w.en)}`).join(" · "));
else args.forEach((a) => console.log(a, "→", ko(a)));
