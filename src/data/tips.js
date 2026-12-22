// Tips de gramática: cortos y opcionales. Empiezan en el capítulo 5 (la app es para aprender palabras;
// la gramática solo acompaña y aumenta poco a poco: 2 en el capítulo 5, 3 en el 6, 4 en el 7, y así).
// Se muestran la primera vez que se abre una lección de su región y quedan en la pantalla de la región.
// Cada tip: 2 pantallas con una idea y ejemplos [inglés, español].
export const TIPS = {
  Momentos: {
    emoji: "🕰️", title: "¿Dónde va \"always\"?",
    screens: [
      { text: "Palabras como always, usually, often, sometimes y never van antes del verbo.",
        examples: [["I always eat breakfast.", "Siempre desayuno."], ["She often goes to the park.", "Ella va al parque a menudo."]] },
      { text: "Pero si el verbo es am, is o are, van después.",
        examples: [["I am always happy.", "Siempre estoy feliz."], ["He is never late.", "Él nunca llega tarde."]] },
    ],
  },
  Pasado: {
    emoji: "📜", title: "El pasado en inglés",
    screens: [
      { text: "La mayoría de los verbos solo agregan -ed. Y es igual para todos: I, you, she, they…",
        examples: [["play → played", "jugar → jugué"], ["We cooked dinner.", "Hicimos la cena."]] },
      { text: "Los verbos más usados son irregulares: cambian por completo. Por eso aquí los aprendes como palabras nuevas.",
        examples: [["go → went", "ir → fui"], ["eat → ate", "comer → comí"]] },
    ],
  },
  Restaurante: {
    emoji: "🍤", title: "Pedir con cortesía",
    screens: [
      { text: "Para pedir algo con educación usa \"I would like…\" (me gustaría) o \"Can I have…?\" (¿me da…?).",
        examples: [["I would like a coffee, please.", "Me gustaría un café, por favor."], ["Can I have the menu?", "¿Me da el menú?"]] },
      { text: "Al elegir tu platillo, se dice \"I'll have…\" (voy a querer…).",
        examples: [["I'll have the fish.", "Voy a querer el pescado."], ["Could I have some water?", "¿Me podría dar agua?"]] },
    ],
  },
  Comparativos: {
    emoji: "⚖️", title: "Comparar en inglés",
    screens: [
      { text: "Palabras cortas: -er para comparar y -est para \"el más\". \"Than\" significa \"que\".",
        examples: [["tall → taller → the tallest", "alto → más alto → el más alto"], ["My car is faster than yours.", "Mi carro es más rápido que el tuyo."]] },
      { text: "Palabras largas usan more y most. Y algunas cambian por completo.",
        examples: [["expensive → more expensive → the most expensive", "caro → más caro → el más caro"], ["good → better → the best", "bueno → mejor → el mejor"]] },
    ],
  },
  Pasado2: {
    emoji: "📓", title: "Negar y preguntar en pasado",
    screens: [
      { text: "Para negar: didn't + el verbo normal (¡no en pasado!).",
        examples: [["I didn't go to school.", "No fui a la escuela."], ["She didn't eat breakfast.", "Ella no desayunó."]] },
      { text: "Para preguntar: Did + persona + el verbo normal. Se responde con did o didn't.",
        examples: [["Did you sleep well?", "¿Dormiste bien?"], ["Yes, I did. / No, I didn't.", "Sí. / No."]] },
    ],
  },
  Bienestar: {
    emoji: "🧘", title: "Dar consejos con \"should\"",
    screens: [
      { text: "Para aconsejar se usa should (debería) + el verbo normal.",
        examples: [["You should drink more water.", "Deberías tomar más agua."], ["We should stretch first.", "Deberíamos estirarnos primero."]] },
      { text: "Para decir lo que no conviene: shouldn't.",
        examples: [["You shouldn't eat so much sugar.", "No deberías comer tanta azúcar."], ["Should I rest today?", "¿Debería descansar hoy?"]] },
    ],
  },
  Futuro: {
    emoji: "🔮", title: "Hablar del futuro",
    screens: [
      { text: "will + verbo: para decisiones en el momento, promesas y predicciones.",
        examples: [["I will call you later.", "Te llamo más tarde."], ["It will rain tomorrow.", "Mañana va a llover."]] },
      { text: "going to + verbo: para planes que ya decidiste.",
        examples: [["I am going to travel in May.", "Voy a viajar en mayo."], ["She is going to study English.", "Ella va a estudiar inglés."]] },
    ],
  },
  Adverbios: {
    emoji: "🏎️", title: "Decir cómo se hace algo",
    screens: [
      { text: "Muchos adverbios se forman agregando -ly al adjetivo (como \"-mente\" en español).",
        examples: [["quick → quickly", "rápido → rápidamente"], ["He drives carefully.", "Él maneja con cuidado."]] },
      { text: "Van después del verbo. Ojo: good cambia a well.",
        examples: [["She sings well.", "Ella canta bien."], ["Speak slowly, please.", "Habla despacio, por favor."]] },
    ],
  },
  Leyes: {
    emoji: "⚖️", title: "Reglas: must, have to, can't",
    screens: [
      { text: "must y have to = obligación. can't = está prohibido.",
        examples: [["You must wear a seatbelt.", "Tienes que usar cinturón."], ["You can't park here.", "No puedes estacionarte aquí."]] },
      { text: "Cuidado: don't have to NO es prohibido; significa \"no es necesario\".",
        examples: [["You don't have to pay.", "No tienes que pagar (es gratis)."], ["I have to vote on Sunday.", "Tengo que votar el domingo."]] },
    ],
  },
};
