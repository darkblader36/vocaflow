// Catálogo de Axo: colores (por nivel) y accesorios (tienda de conchas, nivel o cofre semanal).
// Todo es estético y se gana jugando: no hay compras con dinero real ni premios al azar.

export const MORPH_UNLOCKS = [
  { id: "leucistico", level: 1 },
  { id: "dorado", level: 2 },
  { id: "cobre", level: 3 },
  { id: "salvaje", level: 5 },
  { id: "melanoide", level: 7 },
  { id: "lavanda", level: 10 },
];

export const SLOTS = { head: "Cabeza", face: "Cara", neck: "Cuello", body: "Pecho", legs: "Abajo", tail: "Cola", costume: "Disfraces" };
// Un disfraz cubre la cabeza, el pecho, la parte de abajo y la cola: ponerlo quita esas prendas (y al revés).
export const COSTUME_COVERS = ["head", "body", "legs", "tail"];

export const ITEMS = [
  { id: "hat", name: "Sombrero de paja", slot: "head", unlock: { type: "shop", price: 60 } },
  { id: "glasses", name: "Lentes redondos", slot: "face", unlock: { type: "shop", price: 90 } },
  { id: "cap", name: "Gorra", slot: "head", unlock: { type: "level", level: 4 } },
  { id: "scarf", name: "Bufanda jade", slot: "neck", unlock: { type: "chest" } },
  { id: "headphones", name: "Audífonos", slot: "head", unlock: { type: "shop", price: 150 } },
  { id: "flowers", name: "Corona de flores", slot: "head", unlock: { type: "level", level: 8 } },
  // Pecho
  { id: "tshirt", name: "Playera jade", slot: "body", unlock: { type: "shop", price: 70 } },
  { id: "stripes", name: "Playera marinera", slot: "body", unlock: { type: "shop", price: 110 } },
  { id: "sport", name: "Camiseta del 10", slot: "body", unlock: { type: "shop", price: 140 } },
  { id: "hoodie", name: "Sudadera rosa", slot: "body", unlock: { type: "shop", price: 180 } },
  { id: "vest", name: "Chaleco explorador", slot: "body", unlock: { type: "level", level: 6 } },
  // Abajo
  { id: "shorts", name: "Shorts de mezclilla", slot: "legs", unlock: { type: "shop", price: 70 } },
  { id: "skirt", name: "Falda de flores", slot: "legs", unlock: { type: "shop", price: 110 } },
  { id: "boots", name: "Botas de lluvia", slot: "legs", unlock: { type: "shop", price: 150 } },
  // Cola
  { id: "tailbow", name: "Moño en la cola", slot: "tail", unlock: { type: "shop", price: 50 } },
  { id: "tailrings", name: "Anillos de colores", slot: "tail", unlock: { type: "shop", price: 90 } },
  { id: "tailstars", name: "Cola de estrellas", slot: "tail", unlock: { type: "level", level: 9 } },
  // Disfraces completos: los premios más caros
  { id: "cat", name: "Disfraz de gato", slot: "costume", unlock: { type: "shop", price: 500 } },
  { id: "cow", name: "Disfraz de vaca", slot: "costume", unlock: { type: "shop", price: 600 } },
  { id: "bee", name: "Disfraz de abeja", slot: "costume", unlock: { type: "shop", price: 700 } },
  { id: "dino", name: "Disfraz de dinosaurio", slot: "costume", unlock: { type: "shop", price: 900 } },
  // Exclusivos: se ganan al vencer el examen final de cada capítulo.
  { id: "medal", name: "Medalla del Lago", slot: "neck", unlock: { type: "boss", chapter: 1 } },
  { id: "crown", name: "Corona de la Cumbre", slot: "head", unlock: { type: "boss", chapter: 2 } },
  { id: "starglasses", name: "Lentes de estrella", slot: "face", unlock: { type: "boss", chapter: 3 } },
  { id: "captain", name: "Gorra de capitán", slot: "head", unlock: { type: "boss", chapter: 4 } },
  { id: "explorer", name: "Sombrero de explorador", slot: "head", unlock: { type: "boss", chapter: 5 } },
  { id: "aviator", name: "Lentes de aviador", slot: "face", unlock: { type: "boss", chapter: 6 } },
  { id: "visor", name: "Visor del futuro", slot: "face", unlock: { type: "boss", chapter: 7 } },
  { id: "laurel", name: "Corona de laurel", slot: "head", unlock: { type: "boss", chapter: 8 } },
  { id: "beanie", name: "Gorro de las nieves", slot: "head", unlock: { type: "boss", chapter: 9 } },
  { id: "sandgoggles", name: "Gafas del desierto", slot: "face", unlock: { type: "boss", chapter: 10 } },
  { id: "hibiscus", name: "Flor de la selva", slot: "head", unlock: { type: "boss", chapter: 11 } },
  { id: "brassgoggles", name: "Lentes de inventor", slot: "face", unlock: { type: "boss", chapter: 12 } },
  { id: "strawhat", name: "Sombrero de paja", slot: "head", unlock: { type: "boss", chapter: 13 } },
  { id: "gradcap", name: "Birrete de sabio", slot: "head", unlock: { type: "boss", chapter: 14 } },
  { id: "starhalo", name: "Aureola de estrellas", slot: "head", unlock: { type: "boss", chapter: 15 } },
];

export const itemById = (id) => ITEMS.find((i) => i.id === id);

// Lo que lleva puesto Axo al ponerse un accesorio: uno por zona, y el disfraz no se combina con cabeza, pecho, abajo ni cola.
export function equip(acc, id) {
  const item = itemById(id);
  if (!item) return acc;
  const clash = (a) => {
    const other = itemById(a);
    if (!other) return true;
    if (other.slot === item.slot) return true;
    if (item.slot === "costume" && COSTUME_COVERS.includes(other.slot)) return true;
    if (other.slot === "costume" && COSTUME_COVERS.includes(item.slot)) return true;
    return false;
  };
  return [...acc.filter((a) => !clash(a)), id];
}

// ¿Lo tiene el usuario? Los de nivel se obtienen solos al llegar al nivel.
export function isOwned(item, { owned, level }) {
  if (item.unlock.type === "level") return level >= item.unlock.level;
  return owned.includes(item.id);
}

// Premio del cofre semanal: el primer accesorio de cofre que aún no tiene; si ya los tiene todos, conchas.
export const CHEST_SHELLS = 100;
export function chestReward(owned) {
  const item = ITEMS.find((i) => i.unlock.type === "chest" && !owned.includes(i.id));
  return item ? { item } : { shells: CHEST_SHELLS };
}
