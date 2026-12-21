// Trucos de Axo: animaciones que se desbloquean al subir de nivel.
// Cada truco es un verbo en inglés: Axo lo dice en voz alta y muestra su traducción.
export const TRICKS = [
  { id: "wave", en: "wave", es: "saludar", say: "Hello!", level: 1, ms: 1900, expr: "happy", fx: "👋" },
  { id: "jump", en: "jump", es: "saltar", say: "Jump!", level: 1, ms: 1600, expr: "celebrate", fx: "" },
  { id: "spin", en: "spin", es: "girar", say: "Spin!", level: 2, ms: 1200, expr: "celebrate", fx: "🌀" },
  { id: "dance", en: "dance", es: "bailar", say: "Let's dance!", level: 3, ms: 2500, expr: "celebrate", fx: "🎵" },
  { id: "swim", en: "swim", es: "nadar", say: "I can swim!", level: 4, ms: 2400, expr: "happy", fx: "🫧" },
  { id: "wink", en: "wink", es: "guiñar el ojo", say: "Hey!", level: 5, ms: 1500, expr: "wink", fx: "✨" },
  { id: "laugh", en: "laugh", es: "reír", say: "Ha ha ha!", level: 6, ms: 1600, expr: "celebrate", fx: "😂" },
  { id: "surprise", en: "surprise", es: "sorprenderse", say: "Wow!", level: 8, ms: 1400, expr: "surprised", fx: "❗" },
  { id: "sleep", en: "sleep", es: "dormir", say: "Good night!", level: 10, ms: 3200, expr: "sleep", fx: "💤" },
];
export const unlockedTricks = (level) => TRICKS.filter((t) => level >= t.level);
