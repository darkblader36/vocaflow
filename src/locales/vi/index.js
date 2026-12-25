// Paquete de vietnamita (curso vietnamita → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

export default {
  ui,
  words,
  tips,
  // El vietnamita no tiene artículos.
  grammar: {
    bossAl: (name) => name,
    bossEl: (name) => name,
    bossDe: (name) => name,
  },
};
