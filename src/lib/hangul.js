// Coreano: sonido de cada sílaba en letras normales (romanización oficial) y comparación flexible de lo que escribe el usuario.
export const INITIAL = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
export const VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
// Sonido de cada consonante final cuando no se une a la sílaba siguiente.
export const FINAL = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];

export const isHangul = (c) => c >= "가" && c <= "힣";
export const isKana = (s) => /[ぁ-ヿㇰ-ㇿｦ-ﾟ]/.test(s);
export const jamo = (c) => { const n = c.charCodeAt(0) - 0xac00; return [Math.floor(n / 588), Math.floor(n / 28) % 21, n % 28]; };

// Una sílaba sola: "물" → "mul".
export const syllableSound = (c) => { if (!isHangul(c)) return c; const [i, v, f] = jamo(c); return INITIAL[i] + VOWEL[v] + FINAL[f]; };

// Deja igual las distintas formas de escribir lo mismo: annyeong/annyong, kimchi/gimchi, seoul/soul, hangug-eo/hangugeo.
export const romanKey = (s) => s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")
  .replace(/oo/g, "u").replace(/ee/g, "i").replace(/sh/g, "s").replace(/eo/g, "o").replace(/eu/g, "u").replace(/ae/g, "e").replace(/oe/g, "we")
  .replace(/r/g, "l").replace(/g/g, "k").replace(/d/g, "t").replace(/b/g, "p").replace(/ch/g, "j").replace(/(.)\1+/g, "$1");

// Lo mismo, leyendo sílaba por sílaba: vale "meok-da" además de "meokda".
export const hangulKey = (s) => romanKey([...s].map(syllableSound).join(""));

// ——— Cómo suena una palabra completa ———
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

// Consonantes y vocales tal como suenan al decir la palabra seguida (한국어 → 한.구.거).
export function sounds(word, fix = FIX) {
  for (const [a, b] of fix) word = word.replaceAll(a, b);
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
  return s;
}

export const romanize = (text, fix) => text.replace(/[가-힣]+/g, (word) => {
  return sounds(word, fix).map((x, k, s) => {
    const prev = k && FINAL[F.indexOf(s[k - 1].f)];
    return (x.i === "ㄹ" && prev === "l" ? "l" : INITIAL[I.indexOf(x.i)]) + VOWEL[x.v] + FINAL[F.indexOf(x.f)];
  }).join("");
});

// Coreano en katakana (para japoneses). Palabras que suenan más fuerte de lo que se escribe (여권 = 여꿘): solo afecta al katakana.
const G = "カキクケコ", ROW = { g: "ガギグゲゴ", k: G, n: "ナニヌネノ", d: "ダディドゥデド", t: "タティトゥテト", r: "ラリルレロ", m: "マミムメモ", b: "バビブベボ", p: "パピプペポ", s: "サシスセソ", h: "ハヒフヘホ", "": "アイウエオ", j: "ジャ ジ ジュ ジェ ジョ", ch: "チャ チ チュ チェ チョ" };
const cells = (r) => (r.includes(" ") ? r.split(" ") : r.match(/.[ィゥ]?/g));
// Vocal → columna (0-4 = a i u e o), con y (ㅑ) o con w (ㅘ).
const VK = { a: "0", ae: "3", ya: "y0", yae: "y3", eo: "4", e: "3", yeo: "y4", ye: "y3", o: "4", wa: "w0", wae: "w3", oe: "w3", yo: "y4", u: "2", wo: "w4", we: "w3", wi: "w1", yu: "y2", eu: "2", ui: "w1", i: "1" };
function kanaOf(cons, vowel, start) {
  const row = cells(ROW[cons]), v = VK[vowel], n = +v.slice(-1);
  if (vowel === "ui" && (cons || !start)) return row[1]; // 희망 = ヒマン, 회의 = フェイ
  if (v[0] === "y") {
    if (n === 3) return cons ? row[3] : start ? "イェ" : "エ"; // 시계 = シゲ, 친구예요 = チングエヨ
    if (!cons) return { 0: "ヤ", 2: "ユ", 4: "ヨ" }[n];
    return /^(j|ch)$/.test(cons) ? row[n] : row[1] + { 0: "ャ", 2: "ュ", 4: "ョ" }[n];
  }
  if (v[0] === "w") return !cons ? ["ワ", "ウィ", "", "ウェ", "ウォ"][n] : cons === "h" ? ["ファ", "フィ", "", "フェ", "フォ"][n] : (cons === "s" && n === 1 ? "シュ" : row[2]) + ["ァ", "ィ", "", "ェ", "ォ"][n];
  return row[n];
}
const TENSE = Object.entries({
  갈게요: "갈께요", 할게요: "할께요", 낼게요: "낼께요", 릴게요: "릴께요", 일게요: "일께요", 올지: "올찌", 날지: "날찌", 강가: "강까", 심장병: "심장뼝", 잇몸병: "인몸뼝", 솔직: "솔찍", 결정: "결쩡", 관점: "관쩜", 강점: "강쩜", 장점: "장쩜", 단점: "단쩜", 초점: "초쩜",
  평점: "평쩜", 글자: "글짜", 문자: "문짜", 철자: "철짜", 별자리: "별짜리", 일자리: "일짜리", 길거리: "길꺼리", 산길: "산낄", 눈덩이: "눈떵이", 물고기: "물꼬기", 물기: "물끼", 물가: "물까", 물그릇: "물끄릇", 물병: "물뼝",
  물질: "물찔", 물결: "물껼", 발가락: "발까락", 손가락: "손까락", 손바닥: "손빠닥", 발뒤꿈치: "발뛰꿈치", 술집: "술찝", 벌집: "벌찝", 산불: "산뿔", 산들바람: "산들빠람", 멸종: "멸쫑", 발작: "발짝", 발전: "발쩐", 밀가루: "밀까루",
  빨대: "빨때", 설정: "설쩡", 설득: "설뜩", 신다: "신따", 실직: "실찍", 엄격: "엄껵", 성격: "성껵", 열대: "열때", 인권: "인꿘", 여권: "여꿘", 탑승권: "탑승꿘", 항공권: "항공꿘", 인기: "인끼", 일정: "일쩡",
  일주일: "일쭈일", 장난감: "장난깜", 절대: "절때", 참고: "참꼬", 평가: "평까", 활동: "활똥", 활주로: "활쭈로", 보름달: "보름딸", 들것: "들껃", 날것: "날껃", 치과: "치꽈", 외과: "외꽈", 사건: "사껀", 조건: "조껀",
  허가증: "허가쯩", 면허증: "면허쯩", 신분증: "신분쯩", 우울증: "우울쯩", 불면증: "불면쯩", 공포증: "공포쯩", 헌법: "헌뻡", 요리법: "요리뻡", 치료법: "치료뻡", 앉다: "안따", 앉고: "안꼬", 앉자: "안짜", 앉지: "안찌", 앉게: "안께",
  넓다: "널따", 넓고: "널꼬", 넓자: "널짜", 넓지: "널찌", 넓게: "널께", 짧다: "짤따", 짧고: "짤꼬", 짧자: "짤짜", 짧지: "짤찌", 짧게: "짤께", 얇다: "얄따", 얇고: "얄꼬", 얇자: "얄짜", 얇지: "얄찌",
  얇게: "얄께", 젊다: "점따", 젊고: "점꼬", 젊자: "점짜", 젊지: "점찌", 젊게: "점께", 닮다: "담따", 닮고: "담꼬", 닮자: "담짜", 닮지: "담찌", 닮게: "담께",
});
const SOFT = { g: "k", d: "t", b: "p", j: "ch" }, HARD = { kk: "k", tt: "t", pp: "p", ss: "s", jj: "ch" };
const END = { k: "ク", t: "ッ", p: "プ", l: "ル", m: "ム", n: "ン", ng: "ン", "": "" };
export const kana = (text) => text.replace(/[가-힣]+/g, (w) => {
  if (/..의$/.test(w) && !/(회|주|강|동|논|문|합|정|예|거|항|건|결|상|하|심)의$/.test(w)) w = w.slice(0, -1) + "에"; // partícula "de"
  for (const [a, b] of TENSE) w = w.replaceAll(a, b);
  return sounds(w).map((x, k, s) => {
    const c = INITIAL[I.indexOf(x.i)], prev = k ? FINAL[F.indexOf(s[k - 1].f)] : null;
    const voiced = k && (prev === "" || /^(l|m|n|ng)$/.test(prev)); // ㄱㄷㅂㅈ se ablandan entre sonidos suaves
    const cons = HARD[c] || (SOFT[c] && !voiced ? SOFT[c] : c);
    const next = s[k + 1], after = next && INITIAL[I.indexOf(next.i)];
    let end = END[FINAL[F.indexOf(x.f)]];
    if (next && /^[kpt]$/.test(FINAL[F.indexOf(x.f)])) { // 학교 = ハッキョ, 식당 = シクタン
      const same = { k: /^(g|kk|k)$/, p: /^(b|pp|p)$/, t: /./ }[FINAL[F.indexOf(x.f)]];
      if (same.test(after)) end = "ッ";
    }
    if (next && !x.f && HARD[after]) end = "ッ"; // 오빠 = オッパ
    return kanaOf(cons, VOWEL[x.v], !k) + end;
  }).join("");
});

// Deja igual las distintas formas de escribir la lectura en kana: con o sin ッ, ガ/カ, ビザ/ビジャ, ハクキョ/ハッキョ, ム/ㇺ, hiragana o katakana.
export const koKanaKey = (s) => s.normalize("NFKC").replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96))
  .replace(/ㇷ゚/g, "プ").replace(/[ㇰㇱㇲㇳㇴㇵㇶㇷㇸㇹㇺㇻㇼㇽㇾㇿ]/g, (c) => "クシストヌハヒフヘホムラリルレロ"["ㇰㇱㇲㇳㇴㇵㇶㇷㇸㇹㇺㇻㇼㇽㇾㇿ".indexOf(c)])
  .replace(/[^ァ-ヶ]/g, "").replace(/ザ/g, "ジャ").replace(/ズ/g, "ジュ").replace(/ゼ/g, "ジェ").replace(/ゾ/g, "ジョ").replace(/[バビブベボ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 1)).replace(/[ヂジ]/g, "チ").replace(/ヅ/g, "チュ")
  .replace(/[ガギグゲゴダデド]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 1)).replace(/シ(?=[ャュョェ])/g, "チ").replace(/ウォ/g, "オ").replace(/イェ/g, "エ").replace(/ッ/g, "").replace(/ク(?=[カ-コ])|プ(?=[パピプペポ])/g, "");
