import tips from "./tips.js";
import words from "./words.js";
// Paquete de portugués de Brasil (curso portugués → inglés).
import ui from "./ui.js";

const FEMININE = /^(Águia|Baleia)/;
const art = (name) => (FEMININE.test(name) ? "a" : "o");

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: (name) => `${art(name)} ${name}`, // "Você venceu o Leão…"
    bossEl: (name) => `${art(name).toUpperCase()} ${name}`,
    bossDe: (name) => `d${art(name)} ${name}`,
  },
};
