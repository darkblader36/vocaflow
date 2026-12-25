// Paquete de hindi (curso hindi → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

// Antes de को / ने / का el sustantivo va en caso oblicuo: भेड़िया → भेड़िये, गोरिल्ला → गोरिल्ले.
const oblique = (name) => name.replace(/(भेड़िय|गोरिल्ल)ा$/, "$1े");

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: (name) => `${oblique(name)} को`, // "आपने झील-रक्षक को हरा दिया!"
    bossEl: oblique, // "झील-रक्षक ने इस बार हार नहीं मानी।"
    bossDe: (name) => `${oblique(name)} का बुलबुला`,
  },
};
