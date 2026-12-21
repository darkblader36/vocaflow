import { CATEGORIES, CHUNK_SIZE, wordsInCategory } from "./words";

// El mapa del lago: cada región es una categoría temática.
export const CHAPTERS = [
  { id: 1, title: "El Gran Lago", premium: false },
  { id: 2, title: "Más allá del lago", premium: true },
];

export const REGIONS = [
  { cat: "Saludos", name: "Muelle de los Saludos", emoji: "👋", chapter: 1 },
  { cat: "Familia", name: "Barrio de las Familias", emoji: "🏡", chapter: 1 },
  { cat: "Comida", name: "Mercado Flotante", emoji: "🍎", chapter: 1 },
  { cat: "Casa", name: "Casa del Lago", emoji: "🛖", chapter: 1 },
  { cat: "Colores", name: "Jardín de Colores", emoji: "🎨", chapter: 1 },
  { cat: "Números", name: "Plaza de los Números", emoji: "🔢", chapter: 2 },
  { cat: "Tiempo", name: "Torre del Reloj", emoji: "⏰", chapter: 2 },
  { cat: "Cuerpo", name: "Isla del Corazón", emoji: "❤️", chapter: 2 },
  { cat: "Trabajo", name: "Puerto de Viajes", emoji: "🚢", chapter: 2 },
  { cat: "Verbos", name: "Bosque de los Verbos", emoji: "🌳", chapter: 2 },
].map((r) => ({ ...r, category: CATEGORIES.find((c) => c.key === r.cat) }));

export const PASS_PCT = 80;

export const chunksOf = (words) => {
  const chunks = [];
  for (let i = 0; i < words.length; i += CHUNK_SIZE) chunks.push(words.slice(i, i + CHUNK_SIZE));
  return chunks;
};

// Estado de cada región: done | current | open | locked | premium
export function regionStates({ cards, examResults, isPremium }) {
  let foundCurrent = false;
  return REGIONS.map((r, i) => {
    const words = wordsInCategory(r.cat);
    const chunks = chunksOf(words);
    const lessonsDone = chunks.filter((ch) => ch.every((w) => cards[w.id].stage !== "new")).length;
    const best = examResults[r.cat] ?? null;
    const passed = best !== null && best >= PASS_PCT;
    const prevPassed = i === 0 || (examResults[REGIONS[i - 1].cat] ?? 0) >= PASS_PCT;
    const premiumLocked = !isPremium && CHAPTERS.find((c) => c.id === r.chapter).premium;
    let state;
    if (passed) state = "done";
    else if (premiumLocked) state = "premium";
    else if (!prevPassed) state = "locked";
    else if (!foundCurrent) { state = "current"; foundCurrent = true; }
    else state = "open";
    return { ...r, words, chunks, lessonsDone, totalLessons: chunks.length, best, state };
  });
}

export const regionForCat = (catKey) => REGIONS.find((r) => r.cat === catKey);
