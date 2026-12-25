// Paquete de chino simplificado (curso chino → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

export default {
  ui,
  words,
  tips,
  // El chino no tiene artículos.
  grammar: {
    bossAl: (name) => name,
    bossEl: (name) => name,
    bossDe: (name) => name,
  },
};
