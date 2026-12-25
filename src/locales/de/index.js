// Paquete de alemán (curso alemán → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

// Todos los jefes son masculinos menos el Mamut (das). Los nombres débiles llevan -n / -en fuera del nominativo.
const NEUTER = /mammut$/;
const WEAK = { Laternendrache: "Laternendrachen", Orakelkrake: "Orakelkraken", Großstadtlöwe: "Großstadtlöwen", "Ur-Eisbär": "Ur-Eisbären" };
const oblique = (name) => WEAK[name] || name;

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: (name) => `${NEUTER.test(name) ? "das" : "den"} ${oblique(name)}`, // "Du hast den Bergadler besiegt!"
    bossEl: (name) => `${NEUTER.test(name) ? "Das" : "Der"} ${name}`,
    bossDe: (name) => `vom ${oblique(name)}`, // "die vom Bergadler"
  },
};
