// Paquete de italiano (curso italiano → inglés).
import ui from "./ui.js";
import words from "./words.js";
import tips from "./tips.js";

// Artículo de cada jefe: l' ante vocal, la para Balena, lo ante s + consonante, il para el resto.
const VOWEL = /^[AEIOU]/;
const LA = /^Balena/;
const LO = /^(S[^AEIOUaeiou]|Z)/;
const il = (name) => (VOWEL.test(name) ? `l’${name}` : LA.test(name) ? `la ${name}` : LO.test(name) ? `lo ${name}` : `il ${name}`);
const del = (name) => (VOWEL.test(name) ? `dell’${name}` : LA.test(name) ? `della ${name}` : LO.test(name) ? `dello ${name}` : `del ${name}`);

export default {
  ui,
  words,
  tips,
  grammar: {
    bossAl: il, // "Hai sconfitto lo Squalo Re!"
    bossEl: (name) => il(name).replace(/^[il]/, (c) => c.toUpperCase()),
    bossDe: del, // "quella del Guardiano del Lago"
  },
};
