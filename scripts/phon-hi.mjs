// Genera la pronunciación en devanagari de una palabra o frase en inglés para hablantes de hindi.
// Parte de los sonidos reales (arpa.mjs) y sigue la costumbre de escribir inglés en hindi, con vocales americanas:
// T/D → ट/ड, TH → थ, DH → द, V/W → व, AE → ऐ (cat कैट), AA → ऑ (hot हॉट), F → फ़, Z y ZH → ज़ (television टेलिविज़न), la R siempre suena.
// La schwa va como अ inherente; con dos consonantes juntas se usa virama (school स्कूल).
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-hi.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-hi.mjs --check                  (compara todas las del paquete hi)
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const CONS = { B: "ब", CH: "च", D: "ड", DH: "द", F: "फ़", G: "ग", HH: "ह", JH: "ज", K: "क", L: "ल", M: "म", N: "न", NG: "ंग", P: "प", R: "र", S: "स", SH: "श", T: "ट", TH: "थ", V: "व", W: "व", Y: "य", Z: "ज़", ZH: "ज़" };
// Vocal → [sola, después de consonante]
const V = { a: ["अ", ""], aa: ["आ", "ा"], i: ["इ", "ि"], ii: ["ई", "ी"], u: ["उ", "ु"], uu: ["ऊ", "ू"], e: ["ए", "े"], ai: ["ऐ", "ै"], o: ["ओ", "ो"], au: ["ऑ", "ॉ"], O: ["ऑ", "ॉ"] };
const BASE = { AA: ["O"], AE: ["ai"], AH: ["a"], AX: ["a"], AO: ["O"], AW: ["aa", "u"], AY: ["aa", "i"], EH: ["e"], ER: ["a"], EY: ["e"], IH: ["i"], IY: ["ii"], OW: ["o"], OY: ["O", "i"], UH: ["u"], UW: ["uu"] };
const isV = (x) => /\d$/.test(x || "");
const H = "्";
// Palabras cuya escritura habitual se aparta de la regla.
const FIX = { a: "अ", the: "द", hello: "हेलो", coffee: "कॉफ़ी", wifi: "वाई-फ़ाई", one: "वन", of: "अव", to: "टू", your: "योर", you: "यू", our: "आवर", hour: "आवर", chocolate: "चॉकलेट", pizza: "पीट्सा", id: "आई-डी", atm: "ए-टी-एम", ufo: "यू-एफ़-ओ", vpn: "वी-पी-एन", dna: "डी-एन-ए", diy: "डी-आई-वाई", pin: "पिन", year: "इयर", color: "कलर", orange: "ऑरेंज", today: "टुडे", ticket: "टिकट", police: "पुलिस", clothes: "क्लोज़", use: "यूज़", close: "क्लोज़", report: "रिपोर्ट", sure: "श्योर", poor: "पुअर", tour: "टूर", during: "ड्यूरिंग", what: "वॉट", garage: "गराज", comfortable: "कम्फ़र्टेबल", iron: "आयरन", four: "फ़ोर", fourteen: "फ़ोरटीन", forty: "फ़ोर्टी", tonight: "टुनाइट", tomorrow: "टुमॉरो", "3d": "थ्री-डी",
  "mirror": "मिरर", "earrings": "इयरिंग्ज़", "onion": "अनियन", "vegetables": "वेजटेबल्ज़", "vegetable": "वेजटेबल", "necklace": "नेकलेस", "octopus": "ऑक्टोपस", "triangle": "ट्राइऐंगल", "customer": "कस्टमर", "theater": "थियेटर", "surprise": "सरप्राइज़", "eraser": "इरेज़र", "rainforest": "रेनफ़ोरेस्ट", "shouldn't": "शुडंट", "really": "रियली", "paella": "पाएया", "croissant": "क्वासॉन्ट", "falafel": "फ़लाफ़ल", "ramen": "रामेन", "gelato": "जलाटो", "lasagna": "लज़ान्या", "goulash": "गूलाश", "kebab": "कबाब", "tapas": "टापस", "thai": "थाई", "mirage": "मिराज", "massage": "मसाज", "hyena": "हाईना", "naive": "नाईव", "coyote": "काइओटी", "kayak": "कायैक", "biology": "बायॉलजी", "antibiotic": "ऐंटीबायॉटिक", "cowardly": "कावर्डली", "graduate": "ग्रैजुएट", "graduation": "ग्रैजुएशन", "evacuate": "इवैक्युएट", "punctual": "पंक्चुअल", "actually": "ऐक्चुअली", "eventually": "इवेंचुअली", "unusual": "अनयूज़ुअल", "usually": "यूज़ुअली", "virtual": "वर्चुअल", "tournament": "टूर्नमेंट", "tourist": "टूरिस्ट", "tourism": "टूरिज़म", "lure": "लूर", "yourself": "योरसेल्फ़", "personal": "पर्सनल", "personally": "पर्सनली", "personality": "पर्सनैलिटी", "traditional": "ट्रडिशनल", "commercial": "कमर्शल", "prisoner": "प्रिज़नर", "cyberattack": "साइबरअटैक", "homeowner": "होमओनर", "housewarming": "हाउसवॉर्मिंग", "character": "कैरेक्टर", "takeoff": "टेकऑफ़", "liftoff": "लिफ़्टऑफ़", "takeout": "टेकआउट", "burnout": "बर्नआउट", "workout": "वर्कआउट", "checkout": "चेकआउट", "layover": "लेओवर", "pajamas": "पजामाज़", "piranha": "पिरान्या", "karaoke": "कैरियोकी", "carousel": "कैरसेल", "guatemalan": "ग्वाटेमालन", "venezuelan": "वेनेज़ुएलन", "avocado": "ऐवोकाडो", "parallel": "पैरलेल", "friday": "फ़्राइडे", "birthday": "बर्थडे", "midfielder": "मिडफ़ील्डर", "poem": "पोएम", "poet": "पोएट", "private": "प्राइवेट", "refill": "रीफ़िल", "happiness": "हैपीनेस", "kindness": "काइंडनेस", "sadness": "सैडनेस", "loneliness": "लोनलीनेस", "illness": "इलनेस", "brightness": "ब्राइटनेस", "wellness": "वेलनेस", "weaknesses": "वीकनेसिज़", "wilderness": "विल्डरनेस", "useless": "यूस्लेस", "careless": "केयरलेस", "unless": "अनलेस", "business": "बिज़नेस", "homeless": "होमलेस", "shoulder": "शोल्डर", "soldier": "सोल्जर", "goldfish": "गोल्डफ़िश", "wildlife": "वाइल्डलाइफ़", "building": "बिल्डिंग", "healthy": "हेल्थी", "wealthy": "वेल्थी", "salty": "सॉल्टी", "shelter": "शेल्टर", "filter": "फ़िल्टर", "golden": "गोल्डन", "folder": "फ़ोल्डर", "older": "ओल्डर", "colder": "कोल्डर", "selfie": "सेल्फ़ी", "selfish": "सेल्फ़िश", "milky": "मिल्की", "guilty": "गिल्टी", "penalty": "पेनल्टी", "silver": "सिल्वर", "also": "ऑल्सो", "energy": "एनर्जी", "allergy": "ऐलर्जी", "injury": "इंजरी", "india": "इंडिया", "indian": "इंडियन", "industry": "इंडस्ट्री", "injection": "इंजेक्शन", "question": "क्वेश्चन", "mixture": "मिक्स्चर", "sculpture": "स्कल्प्चर", "architecture": "आर्किटेक्चर", "structure": "स्ट्रक्चर", "lecture": "लेक्चर", "culture": "कल्चर", "vulture": "वल्चर", "agriculture": "ऐग्रिकल्चर", "posture": "पॉस्चर", "signature": "सिग्नेचर", "signal": "सिग्नल", "magnet": "मैग्नेट", "clinical": "क्लिनिकल", "thermometer": "थर्मामीटर", "kilometer": "किलोमीटर", "history": "हिस्ट्री", "oxygen": "ऑक्सीजन", "hydrogen": "हाइड्रोजन", "nitrogen": "नाइट्रोजन", "celebrate": "सेलिब्रेट", "animal": "ऐनिमल", "digital": "डिजिटल", "digit": "डिजिट", "liquid": "लिक्विड", "marketing": "मार्केटिंग", "packaging": "पैकेजिंग", "agency": "एजेंसी", "robot": "रोबोट", "bikini": "बिकिनी", "piano": "पियानो", "elephant": "एलिफ़ंट", "calories": "कैलोरीज़", "safety": "सेफ़्टी", "hotel": "होटेल", "spreadsheet": "स्प्रेडशीट" };

function one(w, spelled, ev) {
  const p = w.split(" ");
  let out = "", open = false, vi = -1; // open: la última letra es una consonante sin vocal escrita
  // Dos consonantes se unen (virama) al principio y al final de la palabra; en medio solo si el hindi las une: doctor डॉक्टर, welcome वेलकम.
  const joined = (i) => {
    const a = p[i - 1], b = p[i];
    if (!p.slice(0, i).some(isV) || !p.slice(i).some(isV)) return true;
    if (a === "R") return !/^(EH|IH|IY|AY)/.test(p[i - 2] || "") && !(/^A[AO]/.test(p[i - 2] || "") && /ore|oor|star|car[^dtepbs]/.test(spelled));
    if (/^ER0/.test(a)) return false;
    if (/^ER/.test(a) || b === "Y") return true;
    if (b === "R") return /^(P|B|T|D|K|G|F|TH|SH)$/.test(a) && !/room|robe|right|ready|rise$/.test(spelled);
    if (/^(up|lap|chop|lip|take|make)/.test(spelled)) return false;
    if (a === "S" && p[i - 2] === "K") return false; // explain एक्सप्लेन
    if (a === "G" && b === "Z") return true;
    if (b === "L") return /^(P|B|K|G|F|S)$/.test(a);
    if (b === "W") return /^(S|T|K|D|G)$/.test(a) && !/walk|war[em]|work|watch|water|word|wich|weed/.test(spelled);
    if (/port$|^class|^off|^half|^house|^voice|^space/.test(spelled)) return false;
    if (a === "S") return /^(T|P|K|M|N|F)$/.test(b);
    return /^(T|S|SH)$/.test(b) && /^(K|P|F)$/.test(a);
  };
  let glue = false; // tras ॉ la nasal va con न् (song सॉन्ग)
  const cons = (c, i) => { out += (open && (glue || joined(i)) ? H : "") + c; open = true; glue = false; };
  const vow = (k) => { out += open ? V[k][1] : V[k][0]; open = false; };
  for (let i = 0; i < p.length; i++) {
    const x = p[i], n = p[i + 1] || "", n2 = p[i + 2] || "", prev = p[i - 1] || "";
    if (!isV(x)) {
      if (x === "NG") { // sing सिंग, singer सिंगर, bank बैंक
        if (/[ऑॉ]$/.test(out)) { cons("न", i); glue = true; } else { out += "ं"; open = false; }
        if (n !== "K" && n !== "G") cons("ग", i);
        continue;
      }
      if (x === "N" && /[ऑॉ]$/.test(out) && /^(T|D|CH|JH|S|Z|SH|TH|K|G)$/.test(n)) { cons("न", i); glue = true; continue; }
      if (x === "N" && isV(prev) && !(/^(sun|rain|moon|down|green|skin|brain|in|un|main|green|town|pan|corn|green)(?!day|do|de|t|c)/.test(spelled) && !isV(n) && vi === 0) && /^(T|D|CH|JH|S|Z|SH|TH|K|G)$/.test(n) && !open) { out += "ं"; continue; } // hand हैंड
      if (x === "M" && /[ऑॉ]$/.test(out) && /^(P|B)$/.test(n)) { cons("म", i); glue = true; continue; } // compost कॉम्पोस्ट
      if (x === "M" && isV(prev) && /^(P|B)$/.test(n)) { out += "ं"; open = false; continue; } // lamp लैंप
      cons(x === "D" && !/d/.test(spelled) && /t|p|s|k/.test(spelled) ? "ट" : CONS[x], i);
      continue;
    }
    vi++;
    const b = x.slice(0, -1), s = x.slice(-1), e = ev?.[vi]?.[0], last = i === p.length - 1;
    let ks = [...BASE[b]];
    if (b === "AA" && n === "R" && !(isV(n2) && /or/.test(spelled))) ks = ["aa"]; // car कार, sorry सॉरी
    else if (b === "AA" && /^(ah|a)$|father|calm|palm|spa$|drama|pasta|llama|taco|lava|saf|guac|pi[nñ]ata|salsa|sushi|koala|panda|iguana|mama|origami|tsunami|karaoke/.test(spelled)) ks = ["aa"]; // father फ़ादर
    else if (/^A[AO]$/.test(b) && n === "R" && /ore|oor|our|oar|port|chor(us|al)|glor|story|stories/.test(spelled)) ks = ["o"]; // door डोर
    else if (b === "EH" && n === "R" && /arr|ara|aro|mari/.test(spelled) && !/pare/.test(spelled)) ks = ["ai"]; // carry कैरी
    else if (b === "EH" && n === "R" && !isV(n2)) ks = ["e", "ya"]; // chair चेयर
    else if (b === "AH" && s === "0") {
      if (last) ks = ["aa"]; // sofa सोफ़ा
      else if (n === "N" && e === "e" && /^(T|D|S|JH|CH|Z)$/.test(n2)) ks = ["e"]; // student स्टूडेंट
      else if ((n === "T" && /et(s|er)?$/.test(spelled) || n === "D" && /ed$/.test(spelled)) && i >= p.length - 3) ks = ["e"]; // market मार्केट
      else if (n === "S" && n2 === "T" && /est$/.test(spelled)) ks = ["e"]; // biggest बिगेस्ट
      else if (n === "Z" && /(s|sh|ch|c|g)es$/.test(spelled) && i === p.length - 2) ks = ["i"]; // dishes डिशिज़
      else if (n === "JH" && /age/.test(spelled)) ks = ["e"]; // village विलेज
      else if (n === "B" && /able$/.test(spelled)) ks = ["e"]; // available अवेलेबल
      else if (n === "L" && /ful(ly)?$/.test(spelled) && i >= p.length - 3) ks = ["u"]; // beautiful ब्यूटिफ़ुल
      else if (e === "o" && (isV(n2) || /micro|astro/.test(spelled)) && !isV(n)) ks = ["o"]; // melody मेलोडी
      else if (/^(T|D|S|Z|JH|K|SH|NG)$/.test(n) && e === "i") ks = ["i"]; // ticket टिकिट
      else if (e === "i" && /^(N|M|L|V|B|F|G|R|P)$/.test(n) && /i/.test(spelled)) ks = ["i"]; // family फ़ैमिली
    } else if (/^I[HY]$/.test(b) && n === "R") ks = isV(n2) ? ["ii"] : ["i", "ya"]; // ear इयर, zero ज़ीरो
    else if (b === "IH" && i === 0 && /^ex/.test(spelled)) ks = ["e"]; // expensive एक्सपेंसिव
    else if (b === "IH" && s === "0" && n === "JH" && /age/.test(spelled)) ks = ["e"]; // message मेसेज
    else if (b === "IH" && s === "0" && (n === "T" && /et$/.test(spelled) || n === "D" && /ed$/.test(spelled) || n === "S" && /est$/.test(spelled))) ks = ["e"];
    else if (b === "IY" && last && /day$/.test(spelled)) ks = ["e"]; // Monday मंडे
    else if (b === "IY" && isV(n)) ks = ["i", "ya"]; // museum म्यूज़ियम
    if (b === "EY" && isV(n)) ks = ["e", "ya"];
    // Vocal: diptongos con la semivocal escrita al final o antes de otra vocal
    if (ks[1] === "ya") { vow(ks[0]); out += "य"; open = isV(n); if (!open) continue; }
    else if (b === "AY") { vow("aa"); if (/^(ER|AH|R$)/.test(n)) { out += "य"; open = isV(n); if (/^AH/.test(n)) p[i + 1] = "AX0"; } else vow(last || isV(n) ? "ii" : "i"); }
    else if (b === "AW") { vow("aa"); if (isV(n)) { out += "व"; open = true; } else vow("u"); } // flower फ़्लावर
    else if (b === "OY") { vow("O"); if (isV(n)) { out += "य"; open = true; } else if (/o[yi]/.test(spelled) && /^(AH|ER|L)/.test(n)) { out += "य"; open = isV(n); } else vow(last ? "ii" : "i"); }
    else if (b === "ER") {
      // Tras vocal: अर; tras consonante: consonante + र (teacher टीचर, bird बर्ड)
      vow("a"); if (out.length) open = false;
      out += "र"; open = !last && !isV(n);
      if (isV(n)) open = true;
      continue;
    } else if (ks[0] === "a") {
      vow("a"); open = false; // la schwa va dentro de la consonante: la siguiente no lleva virama
      continue;
    } else vow(ks[0]);
  }
  // consonantes finales: el hindi ya no pronuncia la अ del final
  return out.normalize("NFC");
}

export const hi = (en) => {
  if (PHRASE[en]) return PHRASE[en];
  const ws = arpa(en), eps = (phonOf[en] || "").split(/[ -]+/), sp = en.toLowerCase().split(/[ -]+/);
  return ws.map((w, i) => (sp[i] === "the" && /^[AEIOU]/.test(ws[i + 1] || "") ? "दी" : FIX[sp[i]]) || one(w, sp[i] || en, eps.length === ws.length ? esV(w, eps[i]) : null)).join(" ");
};

// "close to" (cerca) suena con S.
const PHRASE = { "close to": "क्लोस टू" };

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const words = (await import("../src/locales/hi/words.js")).default;
  const diff = WORDS.filter((w) => words[w.en]?.[1] !== hi(w.en));
  diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", hi(w.en)));
  console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
} else if (args[0] === "--list") console.log(WORDS.map((w) => `${w.en} ${hi(w.en)}`).join(" · "));
else args.forEach((a) => console.log(a, "→", hi(a)));
