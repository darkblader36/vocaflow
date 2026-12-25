// Paquete de inglés (curso inglés → italiano). Los textos de la app son los de ../en/ui.js con el nombre del idioma cambiado.
import base from "../en/ui.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";
import grammar from "../en/grammar.js";

const ui = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v.replace(/\b([Aa]) Spanish\b/g, "$1n Spanish").replace(/\bSpanish\b/g, "Italian")]));
export default { ui, words, tips, tricks, grammar };
