// Tips de gramática: cortos y opcionales. Empiezan en el capítulo 5 (la app es para aprender palabras;
// la gramática solo acompaña y aumenta poco a poco: 2 en el capítulo 5, 3 en el 6, 4 en el 7, 5 en el 8, y así).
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
  Historia: {
    emoji: "🏺", title: "Was y were: el pasado de \"to be\"",
    screens: [
      { text: "I, he, she, it → was. You, we, they → were.",
        examples: [["The king was very rich.", "El rey era muy rico."], ["They were brave knights.", "Eran caballeros valientes."]] },
      { text: "Para negar se agrega not (wasn't / weren't). Para preguntar, va primero.",
        examples: [["It wasn't a big city.", "No era una ciudad grande."], ["Were you at home?", "¿Estabas en casa?"]] },
    ],
  },
  Mundo: {
    emoji: "🍜", title: "Some y any",
    screens: [
      { text: "some = algunos / un poco, en frases normales.",
        examples: [["I want some noodles.", "Quiero unos fideos."], ["There is some rice.", "Hay un poco de arroz."]] },
      { text: "any = en preguntas y negaciones.",
        examples: [["Do you have any bread?", "¿Tienes pan?"], ["There isn't any milk.", "No hay nada de leche."]] },
    ],
  },
  Participios: {
    emoji: "🗝️", title: "¿Alguna vez has…? (have + participio)",
    screens: [
      { text: "Para experiencias de tu vida: have / has + participio (been, seen, eaten…).",
        examples: [["I have seen the ocean.", "He visto el mar."], ["She has eaten sushi.", "Ella ha comido sushi."]] },
      { text: "Para preguntar: Have you ever…? Para decir nunca: I have never…",
        examples: [["Have you ever been to Spain?", "¿Alguna vez has estado en España?"], ["I have never flown.", "Nunca he volado."]] },
    ],
  },
  Desastres: {
    emoji: "🌋", title: "Lo que estaba pasando (was + -ing)",
    screens: [
      { text: "was / were + verbo con -ing = algo que estaba pasando en el pasado.",
        examples: [["I was sleeping.", "Estaba durmiendo."], ["They were eating dinner.", "Estaban cenando."]] },
      { text: "Se usa con when para contar qué pasó de repente.",
        examples: [["I was sleeping when the earthquake started.", "Estaba durmiendo cuando empezó el terremoto."], ["It was raining when we left.", "Estaba lloviendo cuando salimos."]] },
    ],
  },
  Universidad: {
    emoji: "🎓", title: "If + will: si pasa esto…",
    screens: [
      { text: "Para algo posible en el futuro: if + presente, will + verbo.",
        examples: [["If I study, I will pass.", "Si estudio, voy a aprobar."], ["If it rains, we will stay home.", "Si llueve, nos quedamos en casa."]] },
      { text: "Se puede voltear: will va primero y if después (sin coma).",
        examples: [["I will call you if I have time.", "Te llamo si tengo tiempo."], ["She will be happy if you come.", "Ella estará feliz si vienes."]] },
    ],
  },
};
