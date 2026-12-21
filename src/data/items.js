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

export const SLOTS = { head: "Cabeza", face: "Cara", neck: "Cuello" };

export const ITEMS = [
  { id: "hat", name: "Sombrero de paja", slot: "head", unlock: { type: "shop", price: 60 } },
  { id: "glasses", name: "Lentes redondos", slot: "face", unlock: { type: "shop", price: 90 } },
  { id: "cap", name: "Gorra", slot: "head", unlock: { type: "level", level: 4 } },
  { id: "scarf", name: "Bufanda jade", slot: "neck", unlock: { type: "chest" } },
  { id: "headphones", name: "Audífonos", slot: "head", unlock: { type: "shop", price: 150 } },
  { id: "flowers", name: "Corona de flores", slot: "head", unlock: { type: "level", level: 8 } },
  // Exclusivos: se ganan al vencer el examen final de cada capítulo.
  { id: "medal", name: "Medalla del Lago", slot: "neck", unlock: { type: "boss", chapter: 1 } },
  { id: "crown", name: "Corona de la Cumbre", slot: "head", unlock: { type: "boss", chapter: 2 } },
  { id: "starglasses", name: "Lentes de estrella", slot: "face", unlock: { type: "boss", chapter: 3 } },
  { id: "captain", name: "Gorra de capitán", slot: "head", unlock: { type: "boss", chapter: 4 } },
];

export const itemById = (id) => ITEMS.find((i) => i.id === id);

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
