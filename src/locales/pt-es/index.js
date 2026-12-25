// Paquete de portugués de Brasil (curso portugués → español). Los textos de la app son los de ../pt con el nombre del idioma cambiado.
import pt from "../pt/index.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";

const ui = Object.fromEntries(Object.entries(pt.ui).map(([k, v]) => [k, v.replace(/inglês/g, "espanhol")]));
export default { ui, words, tips, tricks, grammar: pt.grammar };
