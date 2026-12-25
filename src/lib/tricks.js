import { $t, lang, tricksPack } from "./i18n";
// Trucos de Axo: animaciones que se desbloquean al subir de nivel.
// Cada truco es un verbo en inglés: Axo lo dice en voz alta y se ve su traducción.
// faces: [ms, cara] en orden (caras en lib/axo.js). fx: partículas { e: emoji, x, y: % del escenario, d: retraso ms, n: cuántas }.
// La animación de cada parte del cuerpo vive en index.css (.axo-t-<id>), con la misma duración que ms.
const LIST = [
  { id: "wave", en: "wave", es: $t("saludar"), say: "Hello!", level: 1, ms: 2000,
    faces: [[0, "happy"], [1300, "wink"], [1800, "happy"]], fx: [{ e: "👋", x: 78, y: 18, d: 200 }] },
  { id: "jump", en: "jump", es: $t("saltar"), say: "Jump!", level: 1, ms: 1700,
    faces: [[0, "squint"], [350, "celebrate"], [1300, "happy"]], fx: [{ e: "✨", x: 50, y: 70, d: 1150, n: 3 }] },
  { id: "spin", en: "spin", es: $t("girar"), say: "Spin!", level: 2, ms: 1600,
    faces: [[0, "celebrate"], [1150, "surprised"], [1500, "happy"]], fx: [{ e: "🌀", x: 76, y: 20, d: 1100 }] },
  { id: "clap", en: "clap", es: $t("aplaudir"), say: "Yay!", level: 2, ms: 1900,
    faces: [[0, "celebrate"], [1600, "content"]], fx: [{ e: "👏", x: 50, y: 52, d: 150, n: 3 }] },
  { id: "dance", en: "dance", es: $t("bailar"), say: "Let's dance!", level: 3, ms: 2600,
    faces: [[0, "celebrate"], [650, "wink"], [1300, "celebrate"], [1950, "xd"]], fx: [{ e: "🎵", x: 22, y: 22, d: 0, n: 2 }, { e: "🎶", x: 78, y: 18, d: 650, n: 2 }] },
  { id: "eat", en: "eat", es: $t("comer"), say: "Yummy!", sayAt: 1500, level: 3, ms: 2800,
    faces: [[0, "happy"], [550, "sing"], [750, "chomp"], [1050, "sing"], [1200, "chomp"], [1500, "content"], [2300, "celebrate"]], fx: [{ e: "😋", x: 76, y: 20, d: 1600 }] },
  { id: "swim", en: "swim", es: $t("nadar"), say: "I can swim!", level: 4, ms: 2600,
    faces: [[0, "content"], [1300, "happy"], [2000, "content"]], fx: [{ e: "🫧", x: 30, y: 40, d: 0, n: 4 }] },
  { id: "read", en: "read", es: $t("leer"), say: "I love books!", sayAt: 2200, level: 4, ms: 3000,
    faces: [[0, "happy"], [2200, "content"]], fx: [{ e: "📖", x: 76, y: 22, d: 2300 }] },
  { id: "wink", en: "wink", es: $t("guiñar el ojo"), say: "Hey!", level: 5, ms: 1700,
    faces: [[0, "happy"], [350, "wink"], [1400, "happy"]], fx: [{ e: "✨", x: 70, y: 24, d: 400, n: 2 }] },
  { id: "sing", en: "sing", es: $t("cantar"), say: "La la la!", level: 5, ms: 2800,
    faces: [[0, "sing"], [600, "content"], [800, "sing"], [1500, "celebrate"], [1700, "sing"], [2450, "content"]], fx: [{ e: "🎵", x: 24, y: 18, d: 100, n: 2 }, { e: "🎶", x: 76, y: 14, d: 800, n: 3 }] },
  { id: "laugh", en: "laugh", es: $t("reír"), say: "Ha ha ha!", level: 6, ms: 1900,
    faces: [[0, "celebrate"], [450, "xd"], [800, "celebrate"], [1150, "xd"], [1600, "content"]], fx: [{ e: "😂", x: 76, y: 20, d: 300 }] },
  { id: "think", en: "think", es: $t("pensar"), say: "I have an idea!", sayAt: 1900, level: 6, ms: 2800,
    faces: [[0, "think"], [1900, "celebrate"], [2500, "happy"]], fx: [{ e: "💭", x: 78, y: 12, d: 300 }, { e: "💡", x: 50, y: 0, d: 1900 }] },
  { id: "hug", en: "hug", es: $t("abrazar"), say: "Big hug!", level: 7, ms: 2500,
    faces: [[0, "happy"], [400, "content"], [2200, "happy"]], fx: [{ e: "❤️", x: 50, y: 24, d: 500, n: 3 }] },
  { id: "surprise", en: "surprise", es: $t("sorprenderse"), say: "Wow!", level: 8, ms: 1600,
    faces: [[0, "happy"], [120, "surprised"], [1350, "happy"]], fx: [{ e: "❗", x: 74, y: 12, d: 100 }] },
  { id: "bow", en: "bow", es: $t("hacer una reverencia"), say: "Thank you!", level: 8, ms: 2300,
    faces: [[0, "happy"], [350, "content"], [1900, "happy"]], fx: [{ e: "🌸", x: 50, y: 30, d: 900, n: 3 }] },
  { id: "sneeze", en: "sneeze", es: $t("estornudar"), say: "Achoo!", sayAt: 1100, level: 9, ms: 2400,
    faces: [[0, "happy"], [250, "squint"], [1100, "achoo"], [1550, "squint"], [1950, "content"]], fx: [{ e: "💦", x: 50, y: 44, d: 1150, n: 3 }] },
  { id: "run", en: "run", es: $t("correr"), say: "Let's go!", level: 9, ms: 2400,
    faces: [[0, "squint"], [500, "celebrate"], [2100, "happy"]], fx: [{ e: "💨", x: 24, y: 72, d: 200, n: 4 }] },
  { id: "yawn", en: "yawn", es: $t("bostezar"), say: "I'm so tired!", sayAt: 1300, level: 10, ms: 2500,
    faces: [[0, "happy"], [300, "yawn"], [1500, "sleep"], [2100, "content"]], fx: [] },
  { id: "sleep", en: "sleep", es: $t("dormir"), say: "Good night!", level: 10, ms: 3400,
    faces: [[0, "yawn"], [700, "sleep"]], fx: [{ e: "💤", x: 72, y: 16, d: 800, n: 3 }] },
];
const TP = tricksPack();
export const TRICKS = TP ? LIST.map((t) => ({ ...t, en: TP[t.id][0], say: TP[t.id][1], es: lang.startsWith("en") ? t.en : t.es })) : LIST;
export const unlockedTricks = (level) => TRICKS.filter((t) => level >= t.level);
