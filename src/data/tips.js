import { tipsPack } from "../lib/i18n";
// Tips de gramática: cortos y opcionales. Empiezan en el capítulo 5 (la app es para aprender palabras;
// la gramática solo acompaña y aumenta poco a poco: 2 en el capítulo 5, 3 en el 6, 4 en el 7, 5 en el 8 y como máximo 5 por capítulo, para que las palabras sigan siendo lo principal).
// Se muestran la primera vez que se abre una lección de su región y quedan en la pantalla de la región.
// Cada tip: 2 pantallas con una idea y ejemplos [inglés, español].
const TIPS_ES = {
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
  Mascotas: {
    emoji: "🐶", title: "De quién es: my, your, his, her…",
    screens: [
      { text: "my (mi), your (tu), his (su, de él), her (su, de ella), its (su, de una cosa o animal), our (nuestro), their (su, de ellos).",
        examples: [["Her cat is white.", "Su gato (de ella) es blanco."], ["The dog wags its tail.", "El perro mueve la cola."]] },
      { text: "Con nombres se usa 's: Ana's dog = el perro de Ana.",
        examples: [["This is Ana's dog.", "Este es el perro de Ana."], ["My brother's hamster is small.", "El hámster de mi hermano es pequeño."]] },
    ],
  },
  Vivienda: {
    emoji: "🏘️", title: "For y since: desde cuándo",
    screens: [
      { text: "for + cuánto tiempo (for three years = desde hace tres años).",
        examples: [["I have lived here for three years.", "Vivo aquí desde hace tres años."], ["We have had this car for a long time.", "Tenemos este carro desde hace mucho."]] },
      { text: "since + el momento en que empezó (since 2020 = desde 2020).",
        examples: [["She has lived in Mexico since 2020.", "Ella vive en México desde 2020."], ["I have known him since school.", "Lo conozco desde la escuela."]] },
    ],
  },
  Modismos: {
    emoji: "🍰", title: "Frases que no se traducen palabra por palabra",
    screens: [
      { text: "Un modismo significa otra cosa. Piece of cake no habla de pastel: significa \"muy fácil\".",
        examples: [["The test was a piece of cake.", "El examen fue pan comido."], ["It's raining cats and dogs.", "Está lloviendo a cántaros."]] },
      { text: "Apréndelos como una sola palabra y busca su equivalente en español.",
        examples: [["Break a leg!", "¡Mucha suerte!"], ["Let's call it a day.", "Dejémoslo por hoy."]] },
    ],
  },
  Manejar: {
    emoji: "🚗", title: "Dar instrucciones",
    screens: [
      { text: "Para dar una instrucción se usa el verbo solo, sin you.",
        examples: [["Turn left.", "Da vuelta a la izquierda."], ["Use your turn signal.", "Usa tu direccional."]] },
      { text: "Para prohibir: Don't + verbo. Para invitar: Let's + verbo.",
        examples: [["Don't drive fast.", "No manejes rápido."], ["Let's stop for gas.", "Paremos a cargar gasolina."]] },
    ],
  },
  Llamadas: {
    emoji: "📞", title: "Hablar por teléfono",
    screens: [
      { text: "Al contestar no se dice \"I am\", se dice This is…",
        examples: [["Hello, this is Ana.", "Hola, habla Ana."], ["Can I speak to Leo?", "¿Puedo hablar con Leo?"]] },
      { text: "Para dejar recado o despedirte:",
        examples: [["Can I leave a message?", "¿Puedo dejar un recado?"], ["I'll call you back.", "Te devuelvo la llamada."]] },
    ],
  },
  Frasales2: {
    emoji: "🔗", title: "Verbos frasales que se separan",
    screens: [
      { text: "Muchos verbos frasales se pueden separar: el objeto va en medio o al final.",
        examples: [["Turn up the music.", "Súbele a la música."], ["Turn the music up.", "Súbele a la música."]] },
      { text: "Con it, them, him o her, el objeto SIEMPRE va en medio.",
        examples: [["Turn it up!", "¡Súbele!"], ["Put them away.", "Guárdalos."]] },
    ],
  },
  Caracter: {
    emoji: "🎭", title: "as … as: igual de…",
    screens: [
      { text: "as + adjetivo + as = tan … como.",
        examples: [["She is as creative as her mom.", "Ella es tan creativa como su mamá."], ["I am as tall as you.", "Soy tan alto como tú."]] },
      { text: "Con not: no tan … como.",
        examples: [["He is not as messy as his brother.", "Él no es tan desordenado como su hermano."], ["It's not as hard as I thought.", "No es tan difícil como pensaba."]] },
    ],
  },
  Nacionalidades: {
    emoji: "🌎", title: "Nacionalidades con mayúscula",
    screens: [
      { text: "En inglés, nacionalidades e idiomas siempre van con mayúscula (en español no).",
        examples: [["I am Mexican.", "Soy mexicano."], ["She speaks French.", "Ella habla francés."]] },
      { text: "País → nacionalidad: Mexico → Mexican, Japan → Japanese.",
        examples: [["I'm from Japan. I'm Japanese.", "Soy de Japón. Soy japonés."], ["He's from Brazil. He's Brazilian.", "Es de Brasil. Es brasileño."]] },
    ],
  },
  Supermercado: {
    emoji: "🛒", title: "How much o how many",
    screens: [
      { text: "how many = cosas que se cuentan (apples, eggs).",
        examples: [["How many eggs do we need?", "¿Cuántos huevos necesitamos?"], ["How many apples are there?", "¿Cuántas manzanas hay?"]] },
      { text: "how much = cosas que no se cuentan (milk, rice) y el precio.",
        examples: [["How much milk do we have?", "¿Cuánta leche tenemos?"], ["How much is the cereal?", "¿Cuánto cuesta el cereal?"]] },
    ],
  },
  Remoto: {
    emoji: "💻", title: "Lo que haces ahora: am / is / are + -ing",
    screens: [
      { text: "Para lo que pasa en este momento: am / is / are + verbo con -ing.",
        examples: [["I am working from home today.", "Hoy estoy trabajando desde casa."], ["She is sharing her screen.", "Ella está compartiendo su pantalla."]] },
      { text: "Para rutinas se usa el verbo normal.",
        examples: [["I work from home on Fridays.", "Trabajo desde casa los viernes."], ["Are you listening?", "¿Estás escuchando?"]] },
    ],
  },
  Juegos: {
    emoji: "🎲", title: "like / love / enjoy + -ing",
    screens: [
      { text: "Después de like, love, enjoy y hate, el verbo va con -ing.",
        examples: [["I enjoy playing chess.", "Disfruto jugar ajedrez."], ["She loves solving riddles.", "A ella le encanta resolver adivinanzas."]] },
      { text: "Con would like se usa to + verbo.",
        examples: [["I would like to play.", "Me gustaría jugar."], ["Do you like flying kites?", "¿Te gusta volar papalotes?"]] },
    ],
  },
  Piratas: {
    emoji: "🏴‍☠️", title: "used to: lo que antes pasaba",
    screens: [
      { text: "used to + verbo = algo que pasaba antes y ya no.",
        examples: [["Pirates used to bury their gold.", "Los piratas solían enterrar su oro."], ["I used to live by the sea.", "Antes vivía junto al mar."]] },
      { text: "Para negar y preguntar: didn't use to / Did you use to…?",
        examples: [["I didn't use to like fish.", "Antes no me gustaba el pescado."], ["Did you use to play here?", "¿Antes jugabas aquí?"]] },
    ],
  },
  Circo: {
    emoji: "🎪", title: "bored o boring",
    screens: [
      { text: "-ed = cómo te sientes. -ing = cómo es la cosa.",
        examples: [["I am bored.", "Estoy aburrido."], ["The show is boring.", "El espectáculo es aburrido."]] },
      { text: "Igual con excited/exciting e interested/interesting.",
        examples: [["The circus is exciting!", "¡El circo es emocionante!"], ["The kids are excited.", "Los niños están emocionados."]] },
    ],
  },
  CocinaVerbos: {
    emoji: "🍳", title: "Contar pasos: first, then, finally",
    screens: [
      { text: "Para explicar una receta: first (primero), then (luego), after that (después).",
        examples: [["First, crack two eggs.", "Primero, rompe dos huevos."], ["Then, beat them.", "Luego, bátelos."]] },
      { text: "Para terminar: finally (por último).",
        examples: [["After that, heat up the pan.", "Después, calienta el sartén."], ["Finally, serve them hot.", "Por último, sírvelos calientes."]] },
    ],
  },
  Futbol: {
    emoji: "⚽", title: "could: podía / pude",
    screens: [
      { text: "could es el pasado de can.",
        examples: [["I could run fast when I was young.", "Podía correr rápido cuando era joven."], ["He could score in the last minute.", "Pudo meter gol en el último minuto."]] },
      { text: "couldn't = no pude / no podía.",
        examples: [["The goalkeeper couldn't stop the ball.", "El portero no pudo parar el balón."], ["We couldn't see the game.", "No pudimos ver el partido."]] },
    ],
  },
  Matematicas: {
    emoji: "➗", title: "Números grandes y decimales",
    screens: [
      { text: "hundred, thousand y million no llevan -s cuando hay un número antes.",
        examples: [["two hundred people", "doscientas personas"], ["five thousand pesos", "cinco mil pesos"]] },
      { text: "El punto decimal se lee point, y se dice cada número.",
        examples: [["3.5 = three point five", "3.5 = tres punto cinco"], ["0.25 = zero point two five", "0.25 = cero punto dos cinco"]] },
    ],
  },
  Quimica: {
    emoji: "⚗️", title: "is made of / is used for",
    screens: [
      { text: "Para decir de qué está hecho algo: is made of.",
        examples: [["The can is made of aluminum.", "La lata está hecha de aluminio."], ["Water is made of hydrogen and oxygen.", "El agua está hecha de hidrógeno y oxígeno."]] },
      { text: "Para decir para qué sirve: is used for + -ing.",
        examples: [["A beaker is used for mixing liquids.", "El vaso de precipitados se usa para mezclar líquidos."], ["Copper is used for making wires.", "El cobre se usa para hacer cables."]] },
    ],
  },
  Entrevista: {
    emoji: "🤝", title: "Preguntas con What, Where, How…",
    screens: [
      { text: "Pregunta + do/does + persona + verbo.",
        examples: [["What do you do?", "¿A qué te dedicas?"], ["Where do you work?", "¿Dónde trabajas?"]] },
      { text: "How long = cuánto tiempo. Why = por qué.",
        examples: [["How long have you worked there?", "¿Cuánto tiempo has trabajado ahí?"], ["Why do you want this job?", "¿Por qué quieres este trabajo?"]] },
    ],
  },
  Marketing: {
    emoji: "📣", title: "If I had…, I would…",
    screens: [
      { text: "Para imaginar algo que no es real: if + pasado, would + verbo.",
        examples: [["If I had money, I would start a business.", "Si tuviera dinero, pondría un negocio."], ["If I were famous, I would be an influencer.", "Si fuera famoso, sería influencer."]] },
      { text: "Con I, he y she se dice were (no was) en estas frases.",
        examples: [["If I were you, I would call him.", "Yo que tú, le llamaría."], ["What would you do if you won?", "¿Qué harías si ganaras?"]] },
    ],
  },
  Emprender: {
    emoji: "🚀", title: "want / plan / decide + to",
    screens: [
      { text: "Después de want, plan, decide, hope y need, el verbo lleva to.",
        examples: [["I want to open a store.", "Quiero abrir una tienda."], ["We plan to sell online.", "Planeamos vender en línea."]] },
      { text: "En español no hay to, pero en inglés no se puede quitar.",
        examples: [["She decided to quit her job.", "Ella decidió dejar su trabajo."], ["I hope to break even.", "Espero salir tablas."]] },
    ],
  },
  Playa: {
    emoji: "🏖️", title: "too y enough",
    screens: [
      { text: "too + adjetivo = demasiado (y eso es un problema).",
        examples: [["The water is too cold.", "El agua está demasiado fría."], ["It's too hot to walk.", "Hace demasiado calor para caminar."]] },
      { text: "adjetivo + enough = suficiente. Ojo: enough va después.",
        examples: [["The water is warm enough.", "El agua está lo bastante tibia."], ["He isn't tall enough.", "No es lo bastante alto."]] },
    ],
  },
  Feria: {
    emoji: "🎢", title: "¡Qué…! en inglés",
    screens: [
      { text: "What a + adjetivo + cosa = ¡Qué…!",
        examples: [["What a fun ride!", "¡Qué juego tan divertido!"], ["What a big roller coaster!", "¡Qué montaña rusa tan grande!"]] },
      { text: "How + adjetivo = ¡Qué…! (sin cosa).",
        examples: [["How scary!", "¡Qué miedo!"], ["How cool!", "¡Qué padre!"]] },
    ],
  },
  Esqui: {
    emoji: "⛷️", title: "myself, yourself…",
    screens: [
      { text: "myself, yourself, himself, herself = a mí mismo, a ti mismo…",
        examples: [["I hurt myself.", "Me lastimé."], ["She made it herself.", "Ella lo hizo sola."]] },
      { text: "by myself = solo, sin ayuda.",
        examples: [["I learned to ski by myself.", "Aprendí a esquiar solo."], ["Enjoy yourself!", "¡Diviértete!"]] },
    ],
  },
  Fotografia: {
    emoji: "📷", title: "look, look at, look like",
    screens: [
      { text: "look + adjetivo = verse. look at = mirar algo.",
        examples: [["You look happy.", "Te ves feliz."], ["Look at the camera!", "¡Mira a la cámara!"]] },
      { text: "look like = parecerse a.",
        examples: [["You look like your dad.", "Te pareces a tu papá."], ["It looks like rain.", "Parece que va a llover."]] },
    ],
  },
  Vacaciones: {
    emoji: "🌴", title: "in, on, at para el tiempo",
    screens: [
      { text: "in = meses, años y estaciones. on = días y fechas.",
        examples: [["We travel in July.", "Viajamos en julio."], ["I leave on Friday.", "Me voy el viernes."]] },
      { text: "at = horas y momentos exactos.",
        examples: [["The bus leaves at eight.", "El camión sale a las ocho."], ["See you at night!", "¡Nos vemos en la noche!"]] },
    ],
  },
  Opiniones: {
    emoji: "🗯️", title: "Dar tu opinión",
    screens: [
      { text: "Para opinar: I think…, In my opinion…, I don't think…",
        examples: [["I think it's expensive.", "Creo que es caro."], ["I don't think he's coming.", "No creo que venga."]] },
      { text: "Para responder: I agree / I disagree. Ojo: no se dice \"I am agree\".",
        examples: [["I agree with you.", "Estoy de acuerdo contigo."], ["I disagree, it's too far.", "No estoy de acuerdo, está muy lejos."]] },
    ],
  },
  Conectores2: {
    emoji: "🔗", title: "although y however",
    screens: [
      { text: "although (aunque) une dos ideas en la misma frase.",
        examples: [["Although it was late, we went out.", "Aunque era tarde, salimos."], ["I like him, although he's rude.", "Me cae bien, aunque es grosero."]] },
      { text: "however (sin embargo) empieza una frase nueva, con coma.",
        examples: [["It was late. However, we went out.", "Era tarde. Sin embargo, salimos."], ["It's cheap. However, it's slow.", "Es barato. Sin embargo, es lento."]] },
    ],
  },
  Preposiciones: {
    emoji: "📍", title: "in, on, at para lugares",
    screens: [
      { text: "in = dentro. on = sobre una superficie.",
        examples: [["The milk is in the fridge.", "La leche está en el refri."], ["The phone is on the table.", "El teléfono está en la mesa."]] },
      { text: "at = en un punto o lugar concreto.",
        examples: [["I'm at school.", "Estoy en la escuela."], ["Meet me at the door.", "Te veo en la puerta."]] },
    ],
  },
  Verbos3: {
    emoji: "⚡", title: "make o do",
    screens: [
      { text: "make = crear o fabricar algo.",
        examples: [["I make dinner.", "Hago la cena."], ["Don't make noise.", "No hagas ruido."]] },
      { text: "do = tareas y actividades.",
        examples: [["I do my homework.", "Hago mi tarea."], ["She does yoga.", "Ella hace yoga."]] },
    ],
  },
  Adjetivos3: {
    emoji: "🤩", title: "very o absolutely",
    screens: [
      { text: "Con adjetivos normales se usa very.",
        examples: [["It's very good.", "Está muy bueno."], ["I'm very tired.", "Estoy muy cansado."]] },
      { text: "Con adjetivos fuertes (amazing, awful, huge) se usa absolutely o really, no very.",
        examples: [["It's absolutely amazing!", "¡Es absolutamente asombroso!"], ["The food was really awful.", "La comida estuvo realmente espantosa."]] },
    ],
  },
  IA: {
    emoji: "🤖", title: "will be able to",
    screens: [
      { text: "can = poder ahora. En futuro se dice will be able to.",
        examples: [["Robots can talk.", "Los robots pueden hablar."], ["Robots will be able to cook.", "Los robots podrán cocinar."]] },
      { text: "En negativo: won't be able to.",
        examples: [["I won't be able to come.", "No podré venir."], ["Will you be able to help me?", "¿Podrás ayudarme?"]] },
    ],
  },
  Ciberseguridad: {
    emoji: "🔐", title: "was + participio (pasiva)",
    screens: [
      { text: "Cuando importa lo que pasó, no quién lo hizo: was/were + participio.",
        examples: [["My account was hacked.", "Hackearon mi cuenta."], ["The data was stolen.", "Robaron los datos."]] },
      { text: "Para decir quién, usa by.",
        examples: [["It was fixed by the team.", "Lo arregló el equipo."], ["The bank was attacked by hackers.", "Unos hackers atacaron el banco."]] },
    ],
  },
  Medicina: {
    emoji: "🩺", title: "said that…",
    screens: [
      { text: "Para contar lo que alguien dijo: said (that) + frase.",
        examples: [["The doctor said that I'm fine.", "El doctor dijo que estoy bien."], ["She said she has a headache.", "Ella dijo que le duele la cabeza."]] },
      { text: "Con told se dice a quién: told me, told him…",
        examples: [["He told me to rest.", "Me dijo que descansara."], ["The nurse told us to wait.", "La enfermera nos dijo que esperáramos."]] },
    ],
  },
  Psicologia: {
    emoji: "🧠", title: "who, which, that",
    screens: [
      { text: "who = personas. which = cosas. Unen dos ideas.",
        examples: [["She is the doctor who helped me.", "Ella es la doctora que me ayudó."], ["This is the book which I love.", "Este es el libro que me encanta."]] },
      { text: "that sirve para las dos (personas y cosas).",
        examples: [["The man that called is my uncle.", "El hombre que llamó es mi tío."], ["The movie that we saw was sad.", "La película que vimos era triste."]] },
    ],
  },
  Musica2: {
    emoji: "🎷", title: "play the…",
    screens: [
      { text: "Para instrumentos se usa play the + instrumento.",
        examples: [["I play the guitar.", "Toco la guitarra."], ["She plays the cello.", "Ella toca el violonchelo."]] },
      { text: "Para deportes, sin the.",
        examples: [["We play soccer.", "Jugamos futbol."], ["He plays the piano and tennis.", "Él toca el piano y juega tenis."]] },
    ],
  },
};

// Cada idioma trae sus propios tips (reescritos para sus hablantes, no traducidos).
export const TIPS = tipsPack() || TIPS_ES;
