// Paquete de inglés (curso inglés → japonés). Los textos de la app son los de ../en/ui.js con el nombre del idioma cambiado.
import base from "../en/ui.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";
import grammar from "../en/grammar.js";

const ui = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v.replace(/\bSpanish\b/g, "Japanese")]));
// En japonés se puede contestar con letras normales: el recuadro del examen lo dice.
ui["Escribe aquí…"] = "mizu or みず";
export default { ui, words, tips, tricks, grammar };
