// Gramática del inglés para los textos de la app (todos los cursos de quien habla inglés).
const the = (name) => `the ${name}`;
export default {
  bossAl: the, // "You beat the Lake Guardian…"
  bossEl: (name) => `The ${name}`,
  bossDe: the,
};
