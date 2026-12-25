// Coreano: sonido de cada sílaba en letras normales (romanización oficial) y comparación flexible de lo que escribe el usuario.
export const INITIAL = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
export const VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
// Sonido de cada consonante final cuando no se une a la sílaba siguiente.
export const FINAL = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];

export const isHangul = (c) => c >= "가" && c <= "힣";
export const jamo = (c) => { const n = c.charCodeAt(0) - 0xac00; return [Math.floor(n / 588), Math.floor(n / 28) % 21, n % 28]; };

// Una sílaba sola: "물" → "mul".
export const syllableSound = (c) => { if (!isHangul(c)) return c; const [i, v, f] = jamo(c); return INITIAL[i] + VOWEL[v] + FINAL[f]; };

// Deja igual las distintas formas de escribir lo mismo: annyeong/annyong, kimchi/gimchi, seoul/soul, hangug-eo/hangugeo.
export const romanKey = (s) => s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")
  .replace(/oo/g, "u").replace(/ee/g, "i").replace(/sh/g, "s").replace(/eo/g, "o").replace(/eu/g, "u").replace(/ae/g, "e").replace(/oe/g, "we")
  .replace(/r/g, "l").replace(/g/g, "k").replace(/d/g, "t").replace(/b/g, "p").replace(/ch/g, "j").replace(/(.)\1+/g, "$1");

// Lo mismo, leyendo sílaba por sílaba: vale "meok-da" además de "meokda".
export const hangulKey = (s) => romanKey([...s].map(syllableSound).join(""));
