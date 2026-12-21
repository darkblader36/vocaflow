import { CATEGORIES, CHUNK_SIZE, wordsInCategory } from "./words";

// El mapa del lago: cada región es una categoría temática.
export const CHAPTERS = [
  { id: 1, title: "El Gran Lago", premium: false },
  { id: 2, title: "Más allá del lago", premium: true },
  { id: 3, title: "La Ciudad del Río", premium: true },
  { id: 4, title: "Rumbo al Mar", premium: true },
];

export const REGIONS = [
  { cat: "Saludos", name: "Muelle de los Saludos", emoji: "👋", chapter: 1, story: "Axo acaba de llegar al lago y quiere saludar a todos en el muelle." },
  { cat: "Familia", name: "Barrio de las Familias", emoji: "🏡", chapter: 1, story: "Hay una fiesta en el barrio y Axo quiere conocer a cada familia." },
  { cat: "Comida", name: "Mercado Flotante", emoji: "🍎", chapter: 1, story: "Axo tiene hambre: hay que aprender a pedir comida en el mercado." },
  { cat: "Casa", name: "Casa del Lago", emoji: "🛖", chapter: 1, story: "Axo encontró una casita vacía y quiere arreglarla para vivir ahí." },
  { cat: "Colores", name: "Jardín de Colores", emoji: "🎨", chapter: 1, story: "El jardín perdió sus colores. ¡Axo debe nombrarlos para devolvérselos!" },
  { cat: "Números", name: "Plaza de los Números", emoji: "🔢", chapter: 1, story: "En la plaza todos cuentan algo. Axo quiere entender los números." },
  { cat: "Tiempo", name: "Torre del Reloj", emoji: "⏰", chapter: 1, story: "El reloj de la torre se detuvo y Axo necesita saber qué hora es." },
  { cat: "Ropa", name: "Bazar de la Bahía", emoji: "👕", chapter: 1, story: "Llega el frío al lago y Axo necesita ropa nueva en el bazar." },
  { cat: "Cuerpo", name: "Isla del Corazón", emoji: "❤️", chapter: 1, story: "Axo se raspó una aleta y debe explicarle al doctor qué le duele." },
  { cat: "Verbos", name: "Bosque de los Verbos", emoji: "🌳", chapter: 1, story: "En el bosque todo se mueve: Axo aprende a decir lo que hace." },
  { cat: "Acciones", name: "Cascada de las Acciones", emoji: "🌊", chapter: 1, story: "Detrás de la cascada hay mucho que hacer. ¡Axo quiere probarlo todo!" },
  { cat: "Adjetivos", name: "Mirador de los Adjetivos", emoji: "🔭", chapter: 1, story: "Desde el mirador Axo describe todo lo que ve: grande, pequeño, bonito…" },
  { cat: "Trabajo", name: "Puerto de Viajes", emoji: "🚢", chapter: 2, story: "Axo quiere viajar más allá del lago. ¡A preparar el viaje!" },
  { cat: "Naturaleza", name: "Valle de las Estaciones", emoji: "⛰️", chapter: 2, story: "Al otro lado del puerto, el clima cambia cada día. Axo aprende a nombrarlo." },
  { cat: "Animales", name: "Reserva Salvaje", emoji: "🐾", chapter: 2, story: "Axo conoce a otros animales del mundo… ¡y descubre que hay más ajolotes!" },
  { cat: "Compras", name: "Gran Mercado del Río", emoji: "🛒", chapter: 2, story: "Para seguir el viaje, Axo necesita comprar provisiones sin gastar de más." },
  { cat: "Deportes", name: "Estadio de la Ribera", emoji: "⚽", chapter: 2, story: "Hay un torneo en la ribera y Axo quiere jugar con su nuevo equipo." },
  { cat: "Emociones", name: "Jardín de los Sentimientos", emoji: "💗", chapter: 2, story: "Axo extraña el lago. Aprende a decir cómo se siente y hace nuevos amigos." },
  { cat: "Oficina", name: "Ciudad de los Oficios", emoji: "🏢", chapter: 2, story: "En la ciudad todos trabajan en algo. Axo busca su primer empleo." },
  { cat: "Tecnologia", name: "Torre Digital", emoji: "📡", chapter: 2, story: "Desde la torre Axo puede enviar mensajes a sus amigos del lago." },
  { cat: "Lugares", name: "Avenida Central", emoji: "🏙️", chapter: 3, story: "Axo llega a la gran ciudad del río. Primero hay que aprender a moverse por sus calles." },
  { cat: "Escuela", name: "Academia del Río", emoji: "🏫", chapter: 3, story: "Axo se inscribe en la academia para seguir aprendiendo. ¡Primer día de clases!" },
  { cat: "Cocina", name: "Fogón de la Abuela", emoji: "🍳", chapter: 3, story: "La abuela ajolote le enseña a Axo sus recetas secretas." },
  { cat: "Quehaceres", name: "Posada del Muelle", emoji: "🧹", chapter: 3, story: "Axo ayuda en la posada para pagar su cuarto. ¡Hay mucho que limpiar!" },
  { cat: "Salud", name: "Clínica del Manantial", emoji: "🚑", chapter: 3, story: "Un amigo de Axo se lastimó. Hay que saber pedir ayuda y explicar qué pasa." },
  { cat: "Fiestas", name: "Feria de las Linternas", emoji: "🏮", chapter: 3, story: "La ciudad celebra su gran feria y Axo está invitado a todas las fiestas." },
  { cat: "Herramientas", name: "Taller del Faro", emoji: "🔨", chapter: 3, story: "El faro de la ciudad se descompuso. Axo consigue las herramientas para repararlo." },
  { cat: "Mente", name: "Biblioteca de las Ideas", emoji: "💭", chapter: 3, story: "En la biblioteca Axo aprende a decir lo que piensa, cree y decide." },
  { cat: "Conectores", name: "Puentes de Palabras", emoji: "🌉", chapter: 3, story: "Los puentes unen la ciudad, y estas palabras unen tus ideas: y, pero, porque…" },
  { cat: "Ciencia", name: "Observatorio Estelar", emoji: "🚀", chapter: 3, story: "Desde lo alto de la ciudad Axo mira las estrellas y sueña con viajar al espacio." },
  { cat: "Transporte", name: "Estación del Río", emoji: "🚂", chapter: 4, story: "Axo sale de la ciudad rumbo al mar. ¡Hay que elegir cómo viajar!" },
  { cat: "Hogar", name: "Casa de la Colina", emoji: "🏡", chapter: 4, story: "Una familia invita a Axo a quedarse en su casa. Axo aprende cada rincón." },
  { cat: "Anatomía", name: "Gimnasio del Valle", emoji: "💪", chapter: 4, story: "Axo entrena para la travesía y aprende cada parte de su cuerpo." },
  { cat: "Descripciones", name: "Mercado de Curiosidades", emoji: "🔮", chapter: 4, story: "Todo en este mercado es raro, suave, pesado o brillante. ¡Axo lo describe todo!" },
  { cat: "Medidas", name: "Puerto de los Comerciantes", emoji: "⚖️", chapter: 4, story: "Para cargar el barco hay que pesar, medir y contar las provisiones." },
  { cat: "Arte", name: "Teatro de la Bahía", emoji: "🎭", chapter: 4, story: "La noche antes de zarpar, Axo va al teatro y al concierto de la bahía." },
  { cat: "Frasales", name: "Muelle de la Partida", emoji: "🚢", chapter: 4, story: "Despertarse temprano, subirse al barco… Axo aprende los verbos del viaje." },
  { cat: "Mar", name: "Mar Abierto", emoji: "🌊", chapter: 4, story: "¡Por fin el mar! Axo explora las olas, los arrecifes y busca un tesoro." },
].map((r) => ({ ...r, category: CATEGORIES.find((c) => c.key === r.cat) }));

export const PASS_PCT = 80;

// Reparte las palabras en lecciones parejas de máximo CHUNK_SIZE (10 → 5+5, 30 → 8+8+7+7),
// para que nunca quede una lección con 1 o 2 palabras sueltas.
export const chunksOf = (words) => {
  const count = Math.ceil(words.length / CHUNK_SIZE);
  const chunks = [];
  let start = 0;
  for (let i = 0; i < count; i++) {
    const size = Math.ceil((words.length - start) / (count - i));
    chunks.push(words.slice(start, start + size));
    start += size;
  }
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

// Número de carta en la colección: sigue el orden del mapa (Saludos = #001…, luego Familia…),
// así las cartas de cada región quedan seguidas aunque sus ids internos no lo estén.
const COLLECTION_NO = new Map();
{
  let n = 0;
  for (const r of REGIONS) for (const w of wordsInCategory(r.cat)) COLLECTION_NO.set(w.id, ++n);
}
export const cardNumber = (word) => `#${String(COLLECTION_NO.get(word.id) ?? word.id).padStart(3, "0")}`;
