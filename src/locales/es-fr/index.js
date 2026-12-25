// Paquete del curso español → francés. La app ya está en español: aquí solo van los textos que nombran el idioma
// (npm run i18n avisa si falta alguno), y se ven con "francés" en lugar de "inglés".
import words from "./words.js";
import tips from "./tips.js";
import tricks from "./tricks.js";

const NAMES = [
  "Aprende inglés, una palabra a la vez",
  "Arma la palabra en inglés",
  "Cada truco es un verbo en inglés. Al subir de nivel aprende trucos nuevos.",
  "Elige la palabra en inglés",
  "En la cima nevada aúlla un lobo blanco. Solo deja pasar a quien sabe hablar de la vida diaria en inglés.",
  "Escribe en inglés · {0} de {1}",
  "Escribe en inglés",
  "Escucha y escribe cada palabra en inglés",
  "Escucha y escribe en inglés",
  "¡Completé el capítulo {0} ({1}) de inglés en VocaFlow y vencí {2}!",
  "¡Hola! Soy Axo, un ajolote del Gran Lago. Te voy a ayudar a aprender inglés, una palabra a la vez.",
  "¡Hora de cenar! Axo pide su primera comida en inglés.",
  "¡Quiero aprender inglés!",
  "¡Ya domino {0} palabras en inglés con VocaFlow!",
  "¿Cómo se dice en inglés?",
  "¿Me ganas? · Aprende inglés con VocaFlow",
  "¿Para qué quieres aprender inglés?",
];
const ui = {
  ...Object.fromEntries(NAMES.map((k) => [k, k.replace(/inglés/g, "francés")])),
  "Mira la pronunciación escrita: te ayuda a decirla bien.": "Pronunciación: ü = i con labios de u; ö = e con labios de o; ⁿ = el aire sale por la nariz.",
};
export default { ui, words, tips, tricks, grammar: null };
