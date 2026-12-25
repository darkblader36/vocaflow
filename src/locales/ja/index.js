// Paquete de japonés (curso japonés → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

export default {
  ui,
  words,
  tips,
  // El japonés no tiene artículos: las partículas (を, に, が) van en cada texto.
  grammar: {
    bossAl: (name) => name,
    bossEl: (name) => name,
    bossDe: (name) => name,
  },
};
