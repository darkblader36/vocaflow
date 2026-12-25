// Paquete de francés (curso francés → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

// Femeninos: Baleine y Pieuvre. Ante vocal, el artículo se une: "l’Aigle", "l’Ours".
const LA = /^(Baleine|Pieuvre)/;
const VOWEL = /^[AEIOUÉ]/;
const le = (name) => (VOWEL.test(name) ? `l’${name}` : LA.test(name) ? `la ${name}` : `le ${name}`);

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: le, // "Tu as vaincu le Gardien du Lac !"
    bossEl: (name) => le(name).replace(/^l/, "L"),
    bossDe: (name) => (VOWEL.test(name) || LA.test(name) ? `de ${le(name)}` : `du ${name}`), // "celle du Gardien du Lac"
  },
};
