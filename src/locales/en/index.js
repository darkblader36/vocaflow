// Paquete de inglés (curso inglés → español).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";

const the = (name) => `the ${name}`;
export default {
  ui,
  words,
  tips,
  tricks,
  grammar: {
    bossAl: the, // "You beat the Lake Guardian…"
    bossEl: (name) => `The ${name}`,
    bossDe: the,
  },
};
