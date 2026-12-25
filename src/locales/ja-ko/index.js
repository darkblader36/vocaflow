// Paquete de japonés (curso japonés → coreano). Los textos de la app son los de ../ja con el nombre del idioma cambiado.
import ja from "../ja/index.js";
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";

const ui = Object.fromEntries(Object.entries(ja.ui).map(([k, v]) => [k, v.replace(/英単語/g, "韓国語の単語").replace(/英語/g, "韓国語")]));
// Se puede contestar en hangul, en kana o con letras normales: el recuadro del examen lo dice.
ui["Escribe aquí…"] = "물 / ムル / mul";
export default { ui, words, tips, tricks, grammar: ja.grammar };
