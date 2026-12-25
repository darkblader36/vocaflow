// Paquete de coreano (curso coreano → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

// La partícula depende de si la última sílaba termina en consonante: 용을 / 문어를, 용이 / 문어가.
const josa = (name, closed, open) => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? closed : open);

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: (name) => josa(name, "을", "를"),
    bossEl: (name) => josa(name, "이", "가"),
    bossDe: (name) => name,
  },
};
