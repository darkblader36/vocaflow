import { MORE_WORDS } from "./words2";
import { PREMIUM_WORDS } from "./words3";
import { CHAPTER3_WORDS } from "./words4";
import { CHAPTER4_WORDS } from "./words5";
import { CHAPTER5_WORDS } from "./words6";
import { CHAPTER6_WORDS } from "./words7";
import { CHAPTER7_WORDS } from "./words8";
import { CHAPTER8_WORDS } from "./words9";
import { CHAPTER9_WORDS } from "./words10";
import { CHAPTER10_WORDS } from "./words11";
import { CHAPTER11_WORDS } from "./words12";
import { CHAPTER12_WORDS } from "./words13";
import { CHAPTER13_WORDS } from "./words14";
import { CHAPTER14_WORDS } from "./words15";
import { CHAPTER15_WORDS } from "./words16";
import { $t, wordPack, teaches } from "../lib/i18n";
import { wordIcon } from "../lib/icons";

// Cada palabra: [en, es, phon, cat, exEn, exEs, emoji]
// Pronunciación (phon): sílaba fuerte con tilde; th suave = z (zenks), th sonora = d (móder),
// h = j (jelóu), sonido "ch/dj" de jacket/juice = y (yáket, yús), "ur/er/ir" = ö (wörk).
// Las palabras nuevas se agregan SIEMPRE al final: el id es la posición y el progreso guardado depende de él.
const RAW_WORDS = [
  ["hello", "hola", "jelóu", "Saludos", "Hello! Nice to meet you.", "¡Hola! Mucho gusto.", "👋"],
  ["goodbye", "adiós", "gudbái", "Saludos", "Goodbye, see you soon.", "Adiós, nos vemos pronto.", "🙋"],
  ["please", "por favor", "plíz", "Saludos", "Please, help me.", "Por favor, ayúdame.", "🙏"],
  ["thanks", "gracias", "zenks", "Saludos", "Thanks for your help.", "Gracias por tu ayuda.", "💐"],
  ["yes", "sí", "iés", "Saludos", "Yes, I agree.", "Sí, estoy de acuerdo.", "👍"],
  ["no", "no", "nóu", "Saludos", "No, I don't want that.", "No, no quiero eso.", "🙅"],
  ["sorry", "lo siento", "sóri", "Saludos", "Sorry, I'm late.", "Lo siento, llego tarde.", "😔"],
  ["name", "nombre", "néim", "Saludos", "What is your name?", "¿Cuál es tu nombre?", "🪪"],
  ["morning", "mañana (del día)", "mórning", "Saludos", "Good morning, everyone.", "Buenos días a todos.", "🌅"],
  ["night", "noche", "náit", "Saludos", "See you tonight.", "Nos vemos esta noche.", "🌃"],
  ["family", "familia", "fámili", "Familia", "I love my family.", "Amo a mi familia.", "👨‍👩‍👧"],
  ["mother", "madre", "móder", "Familia", "My mother is kind.", "Mi madre es amable.", "👩"],
  ["father", "padre", "fáder", "Familia", "My father works hard.", "Mi padre trabaja duro.", "👨"],
  ["brother", "hermano", "bróder", "Familia", "My brother is tall.", "Mi hermano es alto.", "👦"],
  ["sister", "hermana", "síster", "Familia", "My sister is funny.", "Mi hermana es graciosa.", "👧"],
  ["son", "hijo", "san", "Familia", "He is my son.", "Él es mi hijo.", "👶"],
  ["daughter", "hija", "dóter", "Familia", "She is my daughter.", "Ella es mi hija.", "👩‍👧"],
  ["baby", "bebé", "béibi", "Familia", "The baby is sleeping.", "El bebé está durmiendo.", "🍼"],
  ["friend", "amigo", "frend", "Familia", "She is my best friend.", "Ella es mi mejor amiga.", "🤝"],
  ["people", "gente", "pípol", "Familia", "There are many people here.", "Hay mucha gente aquí.", "👥"],
  ["water", "agua", "wóter", "Comida", "I drink water every day.", "Bebo agua todos los días.", "💧"],
  ["food", "comida", "fud", "Comida", "The food is delicious.", "La comida está deliciosa.", "🥘"],
  ["bread", "pan", "bred", "Comida", "I eat bread for breakfast.", "Como pan en el desayuno.", "🍞"],
  ["milk", "leche", "mílk", "Comida", "I drink milk in the morning.", "Bebo leche por la mañana.", "🥛"],
  ["coffee", "café", "cófi", "Comida", "I need a coffee.", "Necesito un café.", "☕"],
  ["apple", "manzana", "ápel", "Comida", "She is eating an apple.", "Ella está comiendo una manzana.", "🍎"],
  ["rice", "arroz", "ráis", "Comida", "We had rice for dinner.", "Cenamos arroz.", "🍚"],
  ["meat", "carne", "mit", "Comida", "He doesn't eat meat.", "Él no come carne.", "🥩"],
  ["fruit", "fruta", "frut", "Comida", "Fruit is good for you.", "La fruta es buena para ti.", "🍐"],
  ["breakfast", "desayuno", "brékfast", "Comida", "I have breakfast at seven.", "Desayuno a las siete.", "🍳"],
  ["house", "casa", "jáus", "Casa", "This is my house.", "Esta es mi casa.", "🏠"],
  ["room", "habitación", "rum", "Casa", "My room is small.", "Mi habitación es pequeña.", "🖼️"],
  ["door", "puerta", "dor", "Casa", "Close the door, please.", "Cierra la puerta, por favor.", "🚪"],
  ["window", "ventana", "wíndou", "Casa", "Open the window.", "Abre la ventana.", "🪟"],
  ["kitchen", "cocina", "kítchen", "Casa", "She cooks in the kitchen.", "Ella cocina en la cocina.", "🧑‍🍳"],
  ["bed", "cama", "bed", "Casa", "I sleep in my bed.", "Duermo en mi cama.", "🛏️"],
  ["table", "mesa", "téibol", "Casa", "The food is on the table.", "La comida está en la mesa.", "🍽️"],
  ["chair", "silla", "chér", "Casa", "Sit on the chair.", "Siéntate en la silla.", "🪑"],
  ["key", "llave", "kí", "Casa", "I lost my key.", "Perdí mi llave.", "🔑"],
  ["garden", "jardín", "gárden", "Casa", "The garden is beautiful.", "El jardín es hermoso.", "🌷"],
  ["color", "color", "cólor", "Colores", "What color do you like?", "¿Qué color te gusta?", "🎨"],
  ["red", "rojo", "red", "Colores", "The car is red.", "El auto es rojo.", "🔴"],
  ["blue", "azul", "blú", "Colores", "The sky is blue.", "El cielo es azul.", "🔵"],
  ["green", "verde", "grín", "Colores", "The grass is green.", "El pasto es verde.", "🟢"],
  ["yellow", "amarillo", "iélou", "Colores", "The sun is yellow.", "El sol es amarillo.", "🟡"],
  ["black", "negro", "blak", "Colores", "She has a black bag.", "Ella tiene una bolsa negra.", "⚫"],
  ["white", "blanco", "wáit", "Colores", "He is wearing a white shirt.", "Él lleva una camisa blanca.", "⚪"],
  ["orange", "naranja", "óranch", "Colores", "I like the color orange.", "Me gusta el color naranja.", "🟠"],
  ["pink", "rosado", "pink", "Colores", "She likes pink shoes.", "A ella le gustan los zapatos rosados.", "🩷"],
  ["brown", "café / marrón", "bráun", "Colores", "The dog is brown.", "El perro es café.", "🟤"],
  ["one", "uno", "wán", "Números", "I have one brother.", "Tengo un hermano.", "1️⃣"],
  ["two", "dos", "tú", "Números", "I need two tickets.", "Necesito dos boletos.", "2️⃣"],
  ["three", "tres", "zrí", "Números", "We waited three hours.", "Esperamos tres horas.", "3️⃣"],
  ["four", "cuatro", "fór", "Números", "There are four chairs.", "Hay cuatro sillas.", "4️⃣"],
  ["five", "cinco", "fáiv", "Números", "It's five o'clock.", "Son las cinco.", "5️⃣"],
  ["six", "seis", "síks", "Números", "The store closes at six.", "La tienda cierra a las seis.", "6️⃣"],
  ["seven", "siete", "séven", "Números", "I wake up at seven.", "Me despierto a las siete.", "7️⃣"],
  ["eight", "ocho", "éit", "Números", "Class starts at eight.", "La clase empieza a las ocho.", "8️⃣"],
  ["nine", "nueve", "náin", "Números", "We arrived at nine.", "Llegamos a las nueve.", "9️⃣"],
  ["ten", "diez", "ten", "Números", "I have ten dollars.", "Tengo diez dólares.", "🔟"],
  ["time", "tiempo", "táim", "Tiempo", "I don't have time today.", "No tengo tiempo hoy.", "⏳"],
  ["today", "hoy", "tudéi", "Tiempo", "Today is a good day.", "Hoy es un buen día.", "📅"],
  ["tomorrow", "mañana", "tumórou", "Tiempo", "See you tomorrow.", "Nos vemos mañana.", "🌄"],
  ["yesterday", "ayer", "iésterdei", "Tiempo", "I was busy yesterday.", "Estuve ocupado ayer.", "🗓️"],
  ["week", "semana", "wík", "Tiempo", "I work five days a week.", "Trabajo cinco días a la semana.", "📆"],
  ["month", "mes", "mánz", "Tiempo", "The trip is next month.", "El viaje es el próximo mes.", "🌙"],
  ["year", "año", "íer", "Tiempo", "Happy new year!", "¡Feliz año nuevo!", "🎆"],
  ["hour", "hora", "áuer", "Tiempo", "The movie is one hour long.", "La película dura una hora.", "🕐"],
  ["minute", "minuto", "mínit", "Tiempo", "Wait a minute, please.", "Espera un minuto, por favor.", "⏱️"],
  ["now", "ahora", "náu", "Tiempo", "I need it now.", "Lo necesito ahora.", "⚡"],
  ["body", "cuerpo", "bódi", "Cuerpo", "Exercise is good for your body.", "El ejercicio es bueno para el cuerpo.", "🧍"],
  ["head", "cabeza", "jed", "Cuerpo", "My head hurts.", "Me duele la cabeza.", "🙂"],
  ["hand", "mano", "jand", "Cuerpo", "Give me your hand.", "Dame tu mano.", "✋"],
  ["foot", "pie", "fut", "Cuerpo", "My foot hurts.", "Me duele el pie.", "🦶"],
  ["eye", "ojo", "ái", "Cuerpo", "She has blue eyes.", "Ella tiene ojos azules.", "👁️"],
  ["ear", "oreja", "íer", "Cuerpo", "He has a good ear.", "Él tiene buen oído.", "👂"],
  ["mouth", "boca", "máuz", "Cuerpo", "Open your mouth.", "Abre la boca.", "👄"],
  ["hair", "cabello", "jér", "Cuerpo", "She has long hair.", "Ella tiene el cabello largo.", "💇"],
  ["arm", "brazo", "arm", "Cuerpo", "He broke his arm.", "Él se rompió el brazo.", "💪"],
  ["heart", "corazón", "jart", "Cuerpo", "My heart beats fast.", "Mi corazón late rápido.", "❤️"],
  ["work", "trabajo", "wörk", "Trabajo", "I go to work by bus.", "Voy al trabajo en autobús.", "💼"],
  ["job", "empleo", "yáb", "Trabajo", "She has a new job.", "Ella tiene un empleo nuevo.", "👷"],
  ["money", "dinero", "máni", "Trabajo", "I need more money.", "Necesito más dinero.", "💵"],
  ["airport", "aeropuerto", "érport", "Trabajo", "The airport is far from here.", "El aeropuerto está lejos de aquí.", "🛫"],
  ["hotel", "hotel", "joutél", "Trabajo", "We are staying at a hotel.", "Nos estamos quedando en un hotel.", "🏨"],
  ["ticket", "boleto", "tíket", "Trabajo", "I bought a ticket.", "Compré un boleto.", "🎫"],
  ["car", "auto", "kar", "Trabajo", "He drives a new car.", "Él maneja un auto nuevo.", "🚗"],
  ["bus", "autobús", "bás", "Trabajo", "I take the bus to work.", "Tomo el autobús al trabajo.", "🚌"],
  ["train", "tren", "tréin", "Trabajo", "The train is fast.", "El tren es rápido.", "🚆"],
  ["city", "ciudad", "síti", "Trabajo", "I live in a big city.", "Vivo en una ciudad grande.", "🏙️"],
  ["eat", "comer", "ít", "Verbos", "I eat breakfast at seven.", "Como el desayuno a las siete.", "😋"],
  ["drink", "beber", "drink", "Verbos", "I drink water every day.", "Bebo agua todos los días.", "🥤"],
  ["sleep", "dormir", "slíp", "Verbos", "I sleep eight hours.", "Duermo ocho horas.", "😴"],
  ["walk", "caminar", "wók", "Verbos", "I walk to school.", "Camino a la escuela.", "🚶"],
  ["run", "correr", "rán", "Verbos", "She likes to run.", "A ella le gusta correr.", "🏃"],
  ["speak", "hablar", "spík", "Verbos", "I want to speak English.", "Quiero hablar inglés.", "🗣️"],
  ["listen", "escuchar", "lísen", "Verbos", "Listen to the music.", "Escucha la música.", "🎧"],
  ["read", "leer", "ríd", "Verbos", "I read every night.", "Leo todas las noches.", "📖"],
  ["write", "escribir", "ráit", "Verbos", "I write in my notebook.", "Escribo en mi cuaderno.", "✍️"],
  ["learn", "aprender", "lörn", "Verbos", "I want to learn English.", "Quiero aprender inglés.", "🎓"],
];

export const CATEGORIES = [
  { key: "Saludos", label: "Saludos y frases básicas", icon: "👋", color: "emerald" },
  { key: "Familia", label: "Familia y personas", icon: "👨‍👩‍👧", color: "blue" },
  { key: "Comida", label: "Comida y bebida", icon: "🍎", color: "orange" },
  { key: "Casa", label: "Casa y hogar", icon: "🏠", color: "teal" },
  { key: "Colores", label: "Colores y formas", icon: "🎨", color: "purple" },
  { key: "Números", label: "Números y cantidades", icon: "🔢", color: "violet" },
  { key: "Tiempo", label: "Tiempo y calendario", icon: "⏰", color: "amber" },
  { key: "Ropa", label: "Ropa y accesorios", icon: "👕", color: "pink" },
  { key: "Cuerpo", label: "Cuerpo y salud básica", icon: "❤️", color: "rose" },
  { key: "Verbos", label: "Verbos esenciales", icon: "✍️", color: "sky" },
  { key: "Acciones", label: "Más verbos", icon: "🏃", color: "cyan" },
  { key: "Adjetivos", label: "Adjetivos comunes", icon: "✨", color: "yellow" },
  // Premium (capítulo 2)
  { key: "Trabajo", label: "Viajes y ciudad", icon: "✈️", color: "indigo", premium: true },
  { key: "Naturaleza", label: "Naturaleza y clima", icon: "🌳", color: "emerald", premium: true },
  { key: "Animales", label: "Animales", icon: "🐾", color: "orange", premium: true },
  { key: "Compras", label: "Compras y dinero", icon: "🛒", color: "yellow", premium: true },
  { key: "Deportes", label: "Deportes y pasatiempos", icon: "⚽", color: "sky", premium: true },
  { key: "Emociones", label: "Emociones y personalidad", icon: "💗", color: "pink", premium: true },
  { key: "Oficina", label: "Trabajo y oficios", icon: "💼", color: "blue", premium: true },
  { key: "Tecnologia", label: "Tecnología", icon: "💻", color: "cyan", premium: true },
  // Premium (capítulo 3)
  { key: "Lugares", label: "Lugares de la ciudad", icon: "🏙️", color: "violet", premium: true },
  { key: "Escuela", label: "Escuela", icon: "🎒", color: "amber", premium: true },
  { key: "Cocina", label: "En la cocina", icon: "🍳", color: "orange", premium: true },
  { key: "Quehaceres", label: "Quehaceres del hogar", icon: "🧹", color: "teal", premium: true },
  { key: "Salud", label: "Salud y emergencias", icon: "🚑", color: "rose", premium: true },
  { key: "Fiestas", label: "Fiestas y celebraciones", icon: "🎉", color: "pink", premium: true },
  { key: "Herramientas", label: "Herramientas", icon: "🔨", color: "indigo", premium: true },
  { key: "Mente", label: "Verbos de la mente", icon: "💭", color: "purple", premium: true },
  { key: "Conectores", label: "Palabras que conectan", icon: "🔗", color: "sky", premium: true },
  { key: "Ciencia", label: "Ciencia y espacio", icon: "🚀", color: "cyan", premium: true },
  // Premium (capítulo 4)
  { key: "Transporte", label: "Transporte", icon: "🚚", color: "orange", premium: true },
  { key: "Hogar", label: "El hogar en detalle", icon: "🛋️", color: "teal", premium: true },
  { key: "Anatomía", label: "El cuerpo en detalle", icon: "💪", color: "rose", premium: true },
  { key: "Descripciones", label: "Más adjetivos", icon: "🪨", color: "yellow", premium: true },
  { key: "Medidas", label: "Medidas y cantidades", icon: "📏", color: "violet", premium: true },
  { key: "Arte", label: "Música y arte", icon: "🎨", color: "purple", premium: true },
  { key: "Frasales", label: "Verbos frasales", icon: "🔁", color: "pink", premium: true },
  { key: "Mar", label: "El mar", icon: "🌊", color: "sky", premium: true },
  // Premium (capítulo 5)
  { key: "Granja", label: "La granja", icon: "🐓", color: "amber", premium: true },
  { key: "Bichos", label: "Insectos y bichos", icon: "🐞", color: "emerald", premium: true },
  { key: "Cuidado", label: "Cuidado personal", icon: "🪥", color: "sky", premium: true },
  { key: "Moda", label: "Ropa y moda", icon: "👚", color: "pink", premium: true },
  { key: "Momentos", label: "Expresiones de tiempo", icon: "🕰️", color: "violet", premium: true },
  { key: "Pasado", label: "Verbos en pasado", icon: "📜", color: "orange", premium: true },
  { key: "Clima", label: "El clima", icon: "⛈️", color: "indigo", premium: true },
  { key: "Geografía", label: "Geografía", icon: "🧭", color: "teal", premium: true },
  // Premium (capítulo 6)
  { key: "Aeropuerto", label: "Aeropuerto y avión", icon: "🛫", color: "sky", premium: true },
  { key: "Hotel", label: "En el hotel", icon: "🛎️", color: "amber", premium: true },
  { key: "Direcciones", label: "Direcciones", icon: "🪧", color: "emerald", premium: true },
  { key: "Restaurante", label: "En el restaurante", icon: "🍤", color: "orange", premium: true },
  { key: "Comparativos", label: "Comparar cosas", icon: "⚖️", color: "violet", premium: true },
  { key: "Sentimientos", label: "Sentimientos", icon: "🥺", color: "pink", premium: true },
  { key: "Pasado2", label: "Más verbos en pasado", icon: "📓", color: "indigo", premium: true },
  { key: "Negocios", label: "Trabajo y negocios", icon: "📊", color: "blue", premium: true },
  // Premium (capítulo 7)
  { key: "Medios", label: "Medios y noticias", icon: "📻", color: "sky", premium: true },
  { key: "Cine", label: "Cine y series", icon: "🎬", color: "pink", premium: true },
  { key: "Bienestar", label: "Ejercicio y bienestar", icon: "🧘", color: "emerald", premium: true },
  { key: "Planeta", label: "Cuidar el planeta", icon: "♻️", color: "teal", premium: true },
  { key: "Futuro", label: "Futuro y planes", icon: "🔮", color: "violet", premium: true },
  { key: "Adverbios", label: "Adverbios (cómo se hace)", icon: "🏎️", color: "orange", premium: true },
  { key: "Banco", label: "Banco y dinero", icon: "🏦", color: "yellow", premium: true },
  { key: "Leyes", label: "Leyes y gobierno", icon: "⚖️", color: "indigo", premium: true },
  // Premium (capítulo 8)
  { key: "Relaciones", label: "Amor y relaciones", icon: "💞", color: "rose", premium: true },
  { key: "Historia", label: "Historia", icon: "🏺", color: "amber", premium: true },
  { key: "Mundo", label: "Cocina del mundo", icon: "🍜", color: "orange", premium: true },
  { key: "Participios", label: "¿Alguna vez has…? (participios)", icon: "✅", color: "violet", premium: true },
  { key: "Campamento", label: "Campamento", icon: "🏕️", color: "green", premium: true },
  { key: "Desastres", label: "Desastres y seguridad", icon: "🌋", color: "red", premium: true },
  { key: "Universidad", label: "Universidad", icon: "🎓", color: "blue", premium: true },
  { key: "Mitos", label: "Mitos y fantasía", icon: "🐉", color: "purple", premium: true },  // Premium (capítulo 9)
  { key: "Mascotas", label: "Mascotas", icon: "🐶", color: "amber", premium: true },
  { key: "Vivienda", label: "Vivienda y mudanza", icon: "🏘️", color: "teal", premium: true },
  { key: "Modismos", label: "Modismos (frases hechas)", icon: "🍰", color: "pink", premium: true },
  { key: "Manejar", label: "Manejar", icon: "🚗", color: "red", premium: true },
  { key: "Tramites", label: "Trámites y papeles", icon: "📋", color: "slate", premium: true },
  { key: "Bebes", label: "Bebés y crianza", icon: "🍼", color: "sky", premium: true },
  { key: "Manualidades", label: "Manualidades", icon: "🧶", color: "violet", premium: true },
  { key: "Llamadas", label: "Llamadas y mensajes", icon: "📞", color: "emerald", premium: true },
  // Premium (capítulo 10)
  { key: "Museo", label: "Arte y museos", icon: "🖼️", color: "purple", premium: true },
  { key: "Desierto", label: "El desierto", icon: "🌵", color: "amber", premium: true },
  { key: "Frasales2", label: "Más verbos frasales", icon: "🔗", color: "violet", premium: true },
  { key: "Remoto", label: "Trabajo remoto", icon: "💻", color: "blue", premium: true },
  { key: "Caracter", label: "Personalidad", icon: "🎭", color: "pink", premium: true },
  { key: "Nacionalidades", label: "Nacionalidades", icon: "🌎", color: "teal", premium: true },
  { key: "Supermercado", label: "En el supermercado", icon: "🛒", color: "green", premium: true },
  { key: "Dentista", label: "En el dentista", icon: "🦷", color: "sky", premium: true },
  // Premium (capítulo 11)
  { key: "Selva", label: "Selva y safari", icon: "🐆", color: "green", premium: true },
  { key: "Piratas", label: "Piratas", icon: "🏴‍☠️", color: "slate", premium: true },
  { key: "Juegos", label: "Juegos", icon: "🎲", color: "violet", premium: true },
  { key: "Belleza", label: "Belleza y salón", icon: "💅", color: "pink", premium: true },
  { key: "Hospital", label: "En el hospital", icon: "🏥", color: "red", premium: true },
  { key: "Futbol", label: "Fútbol", icon: "⚽", color: "emerald", premium: true },
  { key: "Circo", label: "El circo", icon: "🎪", color: "orange", premium: true },
  { key: "CocinaVerbos", label: "Verbos de cocina", icon: "🍳", color: "amber", premium: true },
  // Premium (capítulo 12)
  { key: "Matematicas", label: "Matemáticas", icon: "➗", color: "blue", premium: true },
  { key: "Biologia", label: "Biología", icon: "🧬", color: "green", premium: true },
  { key: "Quimica", label: "Química", icon: "⚗️", color: "violet", premium: true },
  { key: "Programacion", label: "Programación", icon: "👨‍💻", color: "slate", premium: true },
  { key: "Entrevista", label: "Entrevista de trabajo", icon: "🤝", color: "indigo", premium: true },
  { key: "Economia", label: "Economía", icon: "📈", color: "emerald", premium: true },
  { key: "Marketing", label: "Marketing", icon: "📣", color: "pink", premium: true },
  { key: "Emprender", label: "Emprender un negocio", icon: "🚀", color: "orange", premium: true },
  // Premium (capítulo 13)
  { key: "Playa", label: "En la playa", icon: "🏖️", color: "sky", premium: true },
  { key: "Crucero", label: "De crucero", icon: "🛳️", color: "blue", premium: true },
  { key: "Feria", label: "Parque de diversiones", icon: "🎢", color: "pink", premium: true },
  { key: "Jardineria", label: "Jardinería", icon: "🌷", color: "green", premium: true },
  { key: "Esqui", label: "Deportes de invierno", icon: "⛷️", color: "slate", premium: true },
  { key: "Fotografia", label: "Fotografía", icon: "📷", color: "violet", premium: true },
  { key: "Vacaciones", label: "Vacaciones", icon: "🌴", color: "amber", premium: true },
  { key: "Pesca", label: "La pesca", icon: "🎣", color: "teal", premium: true },
  // Premium (capítulo 14)
  { key: "Opiniones", label: "Dar tu opinión", icon: "🗯️", color: "blue", premium: true },
  { key: "Conectores2", label: "Más palabras que conectan", icon: "🔗", color: "violet", premium: true },
  { key: "Preposiciones", label: "Preposiciones (dónde está)", icon: "📍", color: "teal", premium: true },
  { key: "Verbos3", label: "Verbos útiles", icon: "⚡", color: "orange", premium: true },
  { key: "Adjetivos3", label: "Adjetivos fuertes", icon: "🤩", color: "pink", premium: true },
  { key: "Abstractos", label: "Ideas y valores", icon: "💭", color: "indigo", premium: true },
  { key: "Frasales3", label: "Verbos frasales III", icon: "🧩", color: "amber", premium: true },
  { key: "Sentidos", label: "Los cinco sentidos", icon: "👂", color: "emerald", premium: true },
  // Premium (capítulo 15)
  { key: "IA", label: "Inteligencia artificial", icon: "🤖", color: "cyan", premium: true },
  { key: "Ciberseguridad", label: "Seguridad en internet", icon: "🔐", color: "slate", premium: true },
  { key: "Espacio2", label: "Viaje espacial", icon: "🚀", color: "indigo", premium: true },
  { key: "Medicina", label: "Medicina", icon: "🩺", color: "rose", premium: true },
  { key: "Psicologia", label: "Psicología", icon: "🧠", color: "violet", premium: true },
  { key: "Politica", label: "Política", icon: "🏛️", color: "blue", premium: true },
  { key: "Musica2", label: "Más música", icon: "🎷", color: "amber", premium: true },
  { key: "Arquitectura", label: "Arquitectura", icon: "🏗️", color: "orange", premium: true },
].map((c) => ({ ...c, label: $t(c.label) }));
const PREMIUM_CATS = CATEGORIES.filter((c) => c.premium).map((c) => c.key);

// Artículo: "l’m" / "l’f" (francés) = "l’" y el género, que con l’ no se nota.
const artOf = (a = "") => (/^l’[mf]$/.test(a) ? { art: "l’", gender: a[2] } : { art: a });
const ALL = [...RAW_WORDS, ...MORE_WORDS, ...PREMIUM_WORDS, ...CHAPTER3_WORDS, ...CHAPTER4_WORDS, ...CHAPTER5_WORDS, ...CHAPTER6_WORDS, ...CHAPTER7_WORDS, ...CHAPTER8_WORDS, ...CHAPTER9_WORDS, ...CHAPTER10_WORDS, ...CHAPTER11_WORDS, ...CHAPTER12_WORDS, ...CHAPTER13_WORDS, ...CHAPTER14_WORDS, ...CHAPTER15_WORDS];
// Palabras de un curso: TR = su paquete (null = español → inglés) y target = idioma que se aprende.
export function buildWords(TR, target) {
  const JA = target === "ja", KO = target === "ko";
  const FLIP = target !== "en"; // curso de otro idioma: "en" es siempre la palabra que se aprende
  return ALL.map((w, i) => ({
    id: i + 1,
    en: w[0], cat: w[3], exEn: w[4], emoji: wordIcon(w[0]) ?? w[6], // dibujo propio de la palabra, si tiene
   
    // es = significado, phon = pronunciación y exEs = frase, en el idioma del usuario.
    es: TR?.[w[0]]?.[0] ?? w[1], phon: TR?.[w[0]]?.[1] ?? w[2], exEs: TR?.[w[0]]?.[2] ?? w[5],
    // Al aprender otro idioma se voltean: la palabra y su frase van en ese idioma y el significado en inglés; art = "el", "la"…
    ...(FLIP && TR[w[0]] ? { en: TR[w[0]][0], phon: TR[w[0]][1], ...artOf(TR[w[0]][2]), es: TR[w[0]][3] || w[0], exEn: TR[w[0]][4] || w[5], exEs: TR[w[0]][5] || w[4] } : null),
    // Japonés: "みず · mizu" → kana, romaji y la frase en romaji (quien empieza aún no lee japonés).
    ...(JA && TR[w[0]] ? { roma: TR[w[0]][1].split(" · ").pop(), kana: TR[w[0]][1].includes(" · ") ? TR[w[0]][1].split(" · ")[0] : TR[w[0]][0], exRoma: TR[w[0]][6] } : null),
    // Coreano: la palabra ya se lee por sílabas (물 → mul); se guarda su romanización y la de la frase.
    ...(KO && TR[w[0]] ? { roma: TR[w[0]][1], kana: TR[w[0]][0], exRoma: TR[w[0]][6] } : null),
    free: !PREMIUM_CATS.includes(w[3]),
  }));
}
export const WORDS = buildWords(wordPack(), teaches());

// La palabra con su artículo, como se dice: "la casa", "l’eau".
export const withArt = (w) => (w.art ? `${w.art}${w.art.endsWith("’") ? "" : " "}${w.en}` : w.en);

// Con su lectura al lado, si la tiene: "水 mizu".
export const withRoma = (w) => (w.roma ? `${w.en} ${w.roma}` : w.en);

export const FREE_WORDS = WORDS.filter((w) => w.free);

// Cómo suena una palabra (sin guiones, acentos de fuerza ni espacios): para no poner dos opciones que suenen igual.
export const soundOf = (w) => String(w.phon || w.en).toLowerCase().replace(/[ˈˌ\s\-·.']/g, "");

export const wordsInCategory = (key) => WORDS.filter((w) => w.cat === key);

export const CHUNK_SIZE = 8; // máximo de palabras por lección
export const CERTIFICATES = [25, 50, 75, 100];
