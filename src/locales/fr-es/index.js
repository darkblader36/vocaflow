// Paquete de francés (curso francés → español). Los textos de la app son los de ../fr con el nombre del idioma cambiado.
import fr from "../fr/index.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";

const ui = Object.fromEntries(Object.entries(fr.ui).map(([k, v]) => [k, v.replace(/anglais/g, "espagnol")]));
export default { ui, words, tips, tricks, grammar: fr.grammar };
