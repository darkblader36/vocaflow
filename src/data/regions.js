import { CATEGORIES, CHUNK_SIZE, wordsInCategory } from "./words";
import { isDue } from "../lib/srs";

// El mapa del lago: cada región es una categoría temática.
// Cada capítulo termina con un examen final ("jefe"): hay que aprobarlo con 80% para abrir el siguiente.
export const CHAPTERS = [
  { id: 1, title: "El Gran Lago", premium: false,
    boss: { name: "Guardián del Lago", emoji: "🐢", item: "medal", story: "La vieja tortuga cuida la salida del lago. Solo deja pasar a quien recuerda todo lo que aprendió." } },
  { id: 2, title: "Más allá del lago", premium: true,
    boss: { name: "Águila de la Montaña", emoji: "🦅", item: "crown", story: "Desde lo alto, el águila vigila el camino a la ciudad. Hay que demostrarle todo lo aprendido en el viaje." } },
  { id: 3, title: "La Ciudad del Río", premium: true,
    boss: { name: "Dragón de las Linternas", emoji: "🐉", item: "starglasses", story: "El dragón de la feria guarda la puerta de la ciudad. Solo cruza quien domina todo el capítulo." } },
  { id: 4, title: "Rumbo al Mar", premium: true,
    boss: { name: "Ballena Guardiana", emoji: "🐋", item: "captain", story: "La gran ballena reta a Axo antes de dejarlo navegar por todos los mares." } },
  { id: 5, title: "Las Islas Lejanas", premium: true,
    boss: { name: "Pulpo Sabio", emoji: "🐙", item: "explorer", story: "En la isla más alta vive el pulpo sabio. Con sus ocho brazos le hace a Axo preguntas de todo el capítulo." } },
  { id: 6, title: "Viaje al Extranjero", premium: true,
    boss: { name: "León de la Gran Ciudad", emoji: "🦁", item: "aviator", story: "El león dorado cuida las puertas de la gran ciudad. Solo deja quedarse a los viajeros que dominan el idioma." } },
  { id: 7, title: "La Ciudad del Futuro", premium: true,
    boss: { name: "Robot Guardián", emoji: "🤖", item: "visor", story: "En lo alto de la torre del futuro, un robot gigante pone a prueba todo lo que Axo aprendió en la ciudad." } },
  { id: 8, title: "El Reino Antiguo", premium: true,
    boss: { name: "Mamut de las Ruinas", emoji: "🦣", item: "laurel", story: "Entre las ruinas del reino duerme un mamut sabio. Solo despierta para retar a quien conoce las historias del pasado." } },
  { id: 9, title: "Las Montañas Nevadas", premium: true,
    boss: { name: "Lobo de las Nieves", emoji: "🐺", item: "beanie", story: "En la cima nevada aúlla un lobo blanco. Solo deja pasar a quien sabe hablar de la vida diaria en inglés." } },
  { id: 10, title: "El Desierto Dorado", premium: true,
    boss: { name: "Escorpión del Oasis", emoji: "🦂", item: "sandgoggles", story: "En el corazón del desierto, un escorpión gigante cuida el último oasis. Solo deja beber a quien domina sus palabras." } },
  { id: 11, title: "La Selva Esmeralda", premium: true,
    boss: { name: "Jaguar Esmeralda", emoji: "🐆", item: "hibiscus", story: "Entre las lianas de la selva vive un jaguar de ojos verdes. Solo deja salir de la selva a quien recuerda todo lo aprendido." } },
  { id: 12, title: "La Isla de los Inventos", premium: true,
    boss: { name: "Castor Inventor", emoji: "🦫", item: "brassgoggles", story: "En su taller lleno de engranes, un castor inventor reta a Axo con preguntas de todo lo que aprendió en la isla." } },
  { id: 13, title: "La Costa del Sol", premium: true,
    boss: { name: "Tiburón Rey", emoji: "🦈", item: "strawhat", story: "En las aguas de la costa nada un tiburón enorme con corona de coral. Solo deja navegar a quien domina el idioma del mar y del sol." } },
  { id: 14, title: "El Castillo Sabio", premium: true,
    boss: { name: "Gorila Sabio", emoji: "🦍", item: "gradcap", story: "En la biblioteca más alta del castillo vive un gorila que ha leído todos los libros. Su examen es el más difícil hasta ahora." } },
  { id: 15, title: "La Estrella del Norte", premium: true,
    boss: { name: "Oso Polar Ancestral", emoji: "🐻‍❄️", item: "starhalo", story: "Bajo la Estrella del Norte vive el oso más antiguo del mundo. Ha visto pasar cohetes, robots y reyes. Es el guardián final del lenguaje." } },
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
  { cat: "Granja", name: "Isla Granja", emoji: "🐓", chapter: 5, story: "Tras cruzar el mar, Axo llega a una isla con granja. ¡El gallo lo despierta temprano!" },
  { cat: "Bichos", name: "Jardín Zumbador", emoji: "🐞", chapter: 5, story: "En este jardín todo zumba, salta y se arrastra. Axo conoce a los bichos de la isla." },
  { cat: "Cuidado", name: "Posada del Viajero", emoji: "🪥", chapter: 5, story: "Después de tanto viaje, Axo se baña, se peina y se arregla en la posada." },
  { cat: "Moda", name: "Bazar de las Telas", emoji: "👚", chapter: 5, story: "En el bazar venden ropa de todas las islas. Axo se prueba de todo." },
  { cat: "Momentos", name: "Campanario de las Horas", emoji: "🕰️", chapter: 5, story: "El reloj del campanario se descompuso. Axo aprende a hablar del tiempo para arreglarlo." },
  { cat: "Pasado", name: "Cueva de los Recuerdos", emoji: "📜", chapter: 5, story: "Las paredes de la cueva cuentan lo que pasó. Axo aprende a hablar en pasado." },
  { cat: "Clima", name: "Faro de las Tormentas", emoji: "⛈️", chapter: 5, story: "Se acerca una tormenta. Desde el faro, Axo vigila el cielo y el viento." },
  { cat: "Geografía", name: "Cumbre de los Mapas", emoji: "🧭", chapter: 5, story: "Desde la cima, Axo dibuja el mapa de todas las islas: norte, sur, este y oeste." },
  { cat: "Aeropuerto", name: "Aeropuerto de las Nubes", emoji: "🛫", chapter: 6, story: "¡Axo toma su primer avión! Maletas, pase de abordar y a volar al extranjero." },
  { cat: "Hotel", name: "Hotel del Faro Alto", emoji: "🛎️", chapter: 6, story: "Axo llega a la gran ciudad y se registra en un hotel con vista al mar." },
  { cat: "Direcciones", name: "Calles del Centro", emoji: "🪧", chapter: 6, story: "Axo sale a pasear sin mapa. Para no perderse, aprende a pedir indicaciones." },
  { cat: "Restaurante", name: "Restaurante del Puerto", emoji: "🍤", chapter: 6, story: "¡Hora de cenar! Axo pide su primera comida en inglés." },
  { cat: "Comparativos", name: "Feria de las Comparaciones", emoji: "⚖️", chapter: 6, story: "En la feria todo se compite: ¿quién es más alto, más rápido o el más fuerte?" },
  { cat: "Sentimientos", name: "Banca del Parque", emoji: "🥺", chapter: 6, story: "Lejos del lago, Axo extraña su casa. Aprende a decir cómo se siente." },
  { cat: "Pasado2", name: "Diario de Viaje", emoji: "📓", chapter: 6, story: "Cada noche, Axo escribe en su diario todo lo que hizo en el viaje." },
  { cat: "Negocios", name: "Torre de las Oficinas", emoji: "📊", chapter: 6, story: "Axo visita una gran empresa y conoce cómo se trabaja en otro país." },
  { cat: "Medios", name: "Estación de Radio", emoji: "📻", chapter: 7, story: "¡Invitan a Axo a la radio de la ciudad! Aprende cómo se hacen las noticias." },
  { cat: "Cine", name: "Cine de las Estrellas", emoji: "🎬", chapter: 7, story: "Noche de estreno: Axo va al cine y descubre el mundo de las películas y las series." },
  { cat: "Bienestar", name: "Parque del Bienestar", emoji: "🧘", chapter: 7, story: "Para cuidarse en la gran ciudad, Axo entrena, se estira y medita en el parque." },
  { cat: "Planeta", name: "Jardín Verde", emoji: "♻️", chapter: 7, story: "La ciudad cuida su planeta. Axo ayuda a reciclar y a proteger a los animales." },
  { cat: "Futuro", name: "Observatorio del Mañana", emoji: "🔮", chapter: 7, story: "Desde el observatorio, Axo imagina su futuro y hace planes para su viaje." },
  { cat: "Adverbios", name: "Pista de Carreras", emoji: "🏎️", chapter: 7, story: "En la pista todo se hace rápido, despacio o con cuidado. ¡Axo aprende a decir cómo!" },
  { cat: "Banco", name: "Banco de la Ciudad", emoji: "🏦", chapter: 7, story: "Axo abre su primera cuenta para guardar las conchas que ha ganado." },
  { cat: "Leyes", name: "Palacio de Justicia", emoji: "⚖️", chapter: 7, story: "Para vivir en la ciudad hay reglas. Axo aprende sobre leyes, derechos y gobierno." },
  { cat: "Relaciones", name: "Puente de los Enamorados", emoji: "💞", chapter: 8, story: "En el puente del reino, Axo escucha historias de amor, amistad y bodas." },
  { cat: "Historia", name: "Ruinas del Rey", emoji: "🏺", chapter: 8, story: "Axo explora las ruinas de un viejo imperio y aprende cómo vivían los reyes." },
  { cat: "Mundo", name: "Mercado de Especias", emoji: "🍜", chapter: 8, story: "Viajeros de todo el mundo cocinan en el mercado. ¡Axo prueba platillos nuevos!" },
  { cat: "Participios", name: "Sala de las Aventuras", emoji: "🗝️", chapter: 8, story: "Un viejo explorador le pregunta a Axo: ¿alguna vez has…? Hora de contar experiencias." },
  { cat: "Campamento", name: "Bosque del Campamento", emoji: "🏕️", chapter: 8, story: "Axo acampa en el bosque del reino: tienda, fogata y estrellas." },
  { cat: "Desastres", name: "Volcán Dormido", emoji: "🌋", chapter: 8, story: "¡El volcán despierta! Axo aprende qué hacer en una emergencia." },
  { cat: "Universidad", name: "Academia Real", emoji: "🎓", chapter: 8, story: "La academia del reino abre sus puertas y Axo se inscribe como estudiante." },
  { cat: "Mitos", name: "Torre del Hechicero", emoji: "🐉", chapter: 8, story: "En la torre viven dragones, hadas y hechiceros. Axo descubre los cuentos del reino." },
  { cat: "Mascotas", name: "Refugio de Mascotas", emoji: "🐶", chapter: 9, story: "En el pueblo de la montaña hay un refugio. Axo ayuda a cuidar perros y gatos." },
  { cat: "Vivienda", name: "Pueblo de las Cabañas", emoji: "🏘️", chapter: 9, story: "Axo busca dónde vivir en la montaña: renta, mudanza y vecinos nuevos." },
  { cat: "Modismos", name: "Fogón de los Dichos", emoji: "🍰", chapter: 9, story: "Junto al fuego, los abuelos del pueblo enseñan frases que no se traducen palabra por palabra." },
  { cat: "Manejar", name: "Camino de las Curvas", emoji: "🚗", chapter: 9, story: "Para subir la montaña hay que manejar. Axo aprende las palabras del carro y del camino." },
  { cat: "Tramites", name: "Oficina del Pueblo", emoji: "📋", chapter: 9, story: "Formularios, sellos y filas: Axo saca su credencial del pueblo." },
  { cat: "Bebes", name: "Casa de los Pequeños", emoji: "🍼", chapter: 9, story: "¡Nació un bebé en el pueblo! Axo ayuda a cuidarlo." },
  { cat: "Manualidades", name: "Taller de Tejido", emoji: "🧶", chapter: 9, story: "En el frío, todos tejen y cosen. Axo hace su propia bufanda." },
  { cat: "Llamadas", name: "Antena de la Cumbre", emoji: "📞", chapter: 9, story: "Desde la antena, Axo llama a sus amigos del lago para contarles su aventura." },
  { cat: "Museo", name: "Museo de la Arena", emoji: "🖼️", chapter: 10, story: "En la entrada del desierto hay un museo con tesoros antiguos. Axo lo recorre con su audioguía." },
  { cat: "Desierto", name: "Dunas Doradas", emoji: "🌵", chapter: 10, story: "Axo cruza las dunas en camello y descubre la vida del desierto." },
  { cat: "Frasales2", name: "Caravana de los Verbos", emoji: "🐫", chapter: 10, story: "Los viajeros de la caravana hablan con verbos de dos palabras. ¡Axo aprende a entenderlos!" },
  { cat: "Remoto", name: "Campamento Conectado", emoji: "💻", chapter: 10, story: "Hasta en el desierto se trabaja en línea. Axo aprende a trabajar desde cualquier lugar." },
  { cat: "Caracter", name: "Plaza de los Caracteres", emoji: "🎭", chapter: 10, story: "En la plaza del oasis hay gente de todo tipo. Axo aprende a describir cómo es cada quien." },
  { cat: "Nacionalidades", name: "Cruce de Caminos", emoji: "🌎", chapter: 10, story: "Viajeros de todos los países se encuentran en el cruce. ¿De dónde es cada uno?" },
  { cat: "Supermercado", name: "Mercado del Oasis", emoji: "🛒", chapter: 10, story: "Axo hace las compras para el viaje con su lista del súper." },
  { cat: "Dentista", name: "Consultorio de la Sonrisa", emoji: "🦷", chapter: 10, story: "¡A Axo le duele una muela! Visita al dentista del pueblo." },
  { cat: "Selva", name: "Corazón de la Selva", emoji: "🐆", chapter: 11, story: "Axo entra a la selva y conoce a sus animales: jaguares, tucanes y perezosos." },
  { cat: "Piratas", name: "Bahía de los Piratas", emoji: "🏴‍☠️", chapter: 11, story: "Un barco pirata llegó a la costa de la selva. ¿Dónde escondieron el tesoro?" },
  { cat: "Juegos", name: "Aldea de los Juegos", emoji: "🎲", chapter: 11, story: "En la aldea todos juegan: dados, cartas y adivinanzas. ¡Axo se une!" },
  { cat: "Belleza", name: "Salón de las Orquídeas", emoji: "💅", chapter: 11, story: "Antes de la gran fiesta de la aldea, Axo visita el salón de belleza." },
  { cat: "Hospital", name: "Hospital del Río", emoji: "🏥", chapter: 11, story: "Un amigo se lastimó jugando. Axo lo acompaña al hospital." },
  { cat: "Futbol", name: "Cancha de la Selva", emoji: "⚽", chapter: 11, story: "¡Gran final de fútbol en la selva! Axo aprende a narrar el partido." },
  { cat: "Circo", name: "Circo Ambulante", emoji: "🎪", chapter: 11, story: "Un circo viajero monta su carpa junto al río. ¡Función esta noche!" },
  { cat: "CocinaVerbos", name: "Cocina de la Aldea", emoji: "🍳", chapter: 11, story: "Las cocineras de la aldea le enseñan a Axo a preparar un banquete." },
  { cat: "Matematicas", name: "Torre de los Números", emoji: "➗", chapter: 12, story: "Para entrar a la isla hay que resolver acertijos de números. ¡Axo saca su calculadora!" },
  { cat: "Biologia", name: "Invernadero Vivo", emoji: "🧬", chapter: 12, story: "En el invernadero de la isla, Axo descubre cómo funcionan los seres vivos (¡incluso los ajolotes!)." },
  { cat: "Quimica", name: "Laboratorio Burbujeante", emoji: "⚗️", chapter: 12, story: "Tubos, burbujas y reacciones: Axo se pone su bata de laboratorio." },
  { cat: "Programacion", name: "Fábrica de Código", emoji: "👨‍💻", chapter: 12, story: "Los robots de la isla funcionan con código. Axo aprende a programar uno." },
  { cat: "Entrevista", name: "Oficina de Contratación", emoji: "🤝", chapter: 12, story: "¡Axo quiere trabajar en el taller de inventos! Primero, la entrevista." },
  { cat: "Economia", name: "Bolsa de la Isla", emoji: "📈", chapter: 12, story: "En la bolsa de la isla se compran y venden inventos. ¿Subirá el precio?" },
  { cat: "Marketing", name: "Agencia de Anuncios", emoji: "📣", chapter: 12, story: "Axo ayuda a crear la campaña para el invento más nuevo de la isla." },
  { cat: "Emprender", name: "Taller del Emprendedor", emoji: "🚀", chapter: 12, story: "Axo tiene una gran idea y decide abrir su propio negocio." },
  { cat: "Playa", name: "Playa del Sol", emoji: "🏖️", chapter: 13, story: "¡Por fin la costa! Axo se pone bloqueador y corre a la playa." },
  { cat: "Crucero", name: "Muelle del Crucero", emoji: "🛳️", chapter: 13, story: "Un crucero gigante espera en el muelle. Axo sube a bordo para recorrer la costa." },
  { cat: "Feria", name: "Feria del Malecón", emoji: "🎢", chapter: 13, story: "Junto al mar hay un parque de diversiones con montaña rusa y rueda de la fortuna." },
  { cat: "Jardineria", name: "Jardines de la Costa", emoji: "🌷", chapter: 13, story: "Una abuela jardinera le enseña a Axo a cuidar plantas y flores." },
  { cat: "Esqui", name: "Volcán Nevado", emoji: "⛷️", chapter: 13, story: "Cerca de la costa hay un volcán con nieve. ¡Axo prueba a esquiar!" },
  { cat: "Fotografia", name: "Mirador de las Fotos", emoji: "📷", chapter: 13, story: "Desde el mirador se ven los mejores atardeceres. Axo saca su cámara." },
  { cat: "Vacaciones", name: "Pueblo Vacacional", emoji: "🌴", chapter: 13, story: "Axo planea sus vacaciones perfectas: itinerario, maleta y aventuras." },
  { cat: "Pesca", name: "Muelle de los Pescadores", emoji: "🎣", chapter: 13, story: "Los pescadores de la costa invitan a Axo a pescar al amanecer." },
  { cat: "Opiniones", name: "Salón del Debate", emoji: "🗯️", chapter: 14, story: "En el castillo se discute de todo. Axo aprende a decir lo que piensa." },
  { cat: "Conectores2", name: "Puente de los Enlaces", emoji: "🔗", chapter: 14, story: "Para cruzar el puente hay que unir ideas con las palabras correctas." },
  { cat: "Preposiciones", name: "Laberinto del Castillo", emoji: "📍", chapter: 14, story: "¿Arriba, abajo, a través? Axo necesita las preposiciones para salir del laberinto." },
  { cat: "Verbos3", name: "Torre de los Verbos", emoji: "⚡", chapter: 14, story: "Cada piso de la torre guarda verbos que se usan todos los días." },
  { cat: "Adjetivos3", name: "Galería de lo Increíble", emoji: "🤩", chapter: 14, story: "Una galería llena de cosas asombrosas, enormes y diminutas. ¿Cómo describirlas?" },
  { cat: "Abstractos", name: "Jardín de las Ideas", emoji: "💭", chapter: 14, story: "En este jardín no crecen flores, sino ideas: verdad, valentía, amistad…" },
  { cat: "Frasales3", name: "Pasillo de los Frasales", emoji: "🧩", chapter: 14, story: "Los guardias del castillo solo hablan con verbos frasales. ¡Axo ya casi los domina!" },
  { cat: "Sentidos", name: "Cocina del Rey", emoji: "👂", chapter: 14, story: "En la cocina del rey todo se huele, se prueba, se toca y se escucha." },
  { cat: "IA", name: "Ciudad de los Algoritmos", emoji: "🤖", chapter: 15, story: "Al norte del lago hay una ciudad donde las máquinas piensan. Axo aprende a hablar con ellas." },
  { cat: "Ciberseguridad", name: "Muralla Digital", emoji: "🔐", chapter: 15, story: "Unos hackers intentan entrar a la ciudad. Axo ayuda a cuidar la muralla." },
  { cat: "Espacio2", name: "Puerto de las Estrellas", emoji: "🚀", chapter: 15, story: "Desde aquí salen cohetes hacia la Estrella del Norte. ¡Cuenta regresiva!" },
  { cat: "Medicina", name: "Hospital de la Aurora", emoji: "🩺", chapter: 15, story: "Los médicos de la aurora curan a viajeros de todo el mundo." },
  { cat: "Psicologia", name: "Bosque de la Calma", emoji: "🧠", chapter: 15, story: "Un bosque silencioso para entender lo que sientes y cuidar tu mente." },
  { cat: "Politica", name: "Palacio del Consejo", emoji: "🏛️", chapter: 15, story: "Los líderes del norte se reúnen aquí para decidir el futuro del reino." },
  { cat: "Musica2", name: "Teatro de la Aurora", emoji: "🎷", chapter: 15, story: "Bajo las luces del norte, una orquesta invita a Axo a tocar." },
  { cat: "Arquitectura", name: "Torre del Norte", emoji: "🏗️", chapter: 15, story: "La última torre del viaje está en obra. Axo la ayuda a terminar antes de enfrentar al guardián." },
].map((r) => ({ ...r, category: CATEGORIES.find((c) => c.key === r.cat) }));

export const PASS_PCT = 80;
// El jefe siempre saca 79% en su examen: con 80% o más lo vences.
export const BOSS_SCORE = 79;
// "al" o "a la" según el jefe (la Ballena Guardiana es femenina; el Águila usa "el").
export const bossAl = (name) => (/^Ballena/.test(name) ? `a la ${name}` : `al ${name}`);
export const bossEl = (name) => (/^Ballena/.test(name) ? `La ${name}` : `El ${name}`);

// Lo que incluye Premium (se calcula solo al agregar capítulos).
const premiumChapters = CHAPTERS.filter((c) => c.premium);
const premiumRegions = REGIONS.filter((r) => premiumChapters.some((c) => c.id === r.chapter));
export const PREMIUM_SUMMARY = {
  firstChapter: premiumChapters[0]?.id,
  lastChapter: premiumChapters[premiumChapters.length - 1]?.id,
  regions: premiumRegions.length,
  words: premiumRegions.reduce((n, r) => n + wordsInCategory(r.cat).length, 0),
};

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
export function regionStates({ cards, examResults, isPremium, chapterExams = {} }) {
  let foundCurrent = false;
  return REGIONS.map((r, i) => {
    const words = wordsInCategory(r.cat);
    const chunks = chunksOf(words);
    const lessonsDone = chunks.filter((ch) => ch.every((w) => cards[w.id].stage !== "new")).length;
    const best = examResults[r.cat] ?? null;
    const passed = best !== null && best >= PASS_PCT;
    const prev = REGIONS[i - 1];
    // La primera región de un capítulo también pide haber vencido el examen final del anterior.
    const prevPassed = i === 0 || ((examResults[prev.cat] ?? 0) >= PASS_PCT && (prev.chapter === r.chapter || !!chapterExams[prev.chapter]?.passed));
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

// ----- Examen final de capítulo -----
export const BOSS_QUESTIONS = 30;
export const BOSS_XP = 150;
export const BOSS_SHELLS = 100;

// Estado del examen final de cada capítulo: locked | ready | cooldown | done | premium.
// Tras reprobar, se reintenta cuando repasas las palabras falladas (en Repaso) o al día siguiente.
export function chapterBosses({ regions, chapterExams = {}, cards, isPremium, today }) {
  return CHAPTERS.map((ch) => {
    const rs = regions.filter((r) => r.chapter === ch.id);
    const regionsDone = rs.filter((r) => r.state === "done").length;
    const rec = chapterExams[ch.id] || {};
    const pendingReview = rec.failedDay === today ? (rec.failedIds || []).filter((id) => cards[id] && isDue(cards[id])).length : 0;
    let state;
    if (rec.passed) state = "done";
    else if (ch.premium && !isPremium) state = "premium";
    else if (regionsDone < rs.length) state = "locked";
    else if (pendingReview > 0) state = "cooldown";
    else state = "ready";
    return { ...ch.boss, chapter: ch.id, chapterTitle: ch.title, state, best: rec.best ?? null, regionsDone, totalRegions: rs.length, pendingReview, words: rs.flatMap((r) => r.words) };
  });
}

const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// 30 preguntas del capítulo: hasta 10 de las palabras más débiles (pendientes de repaso o recién aprendidas)
// y el resto repartido entre todas las regiones. Tipos: escribir (es→en), escuchar y escribir, elegir la traducción.
export function bossQuestions(chapterId, cards) {
  const rs = REGIONS.filter((r) => r.chapter === chapterId);
  const all = rs.flatMap((r) => wordsInCategory(r.cat));
  const weak = shuffled(all.filter((w) => isDue(cards[w.id]) || (cards[w.id].intervalDays || 0) < 3)).slice(0, 10);
  const picked = new Set(weak.map((w) => w.id));
  const pools = rs.map((r) => shuffled(wordsInCategory(r.cat).filter((w) => !picked.has(w.id))));
  const list = [...weak];
  for (let k = 0; list.length < Math.min(BOSS_QUESTIONS, all.length); k = (k + 1) % pools.length) {
    const w = pools[k].pop();
    if (w) list.push(w);
    if (pools.every((p) => !p.length)) break;
  }
  const words = shuffled(list);
  // Tipos: 12 escribir, 10 escuchar, 8 elegir; las de elegir van más al principio para calentar.
  const kinds = shuffled([...Array(12).fill("write"), ...Array(10).fill("listen"), ...Array(8).fill("choose")]).slice(0, words.length);
  kinds.sort((a, b) => (a === "choose" ? 0 : 1) - (b === "choose" ? 0 : 1) || 0);
  const warm = kinds.splice(0, 4); // 4 de elegir al inicio, el resto mezclado
  const order = [...warm, ...shuffled(kinds)];
  return words.map((w, i) => {
    const kind = order[i];
    if (kind !== "choose") return { word: w, kind };
    const emoji = (x) => x.emoji.replace(/\uFE0F/g, "");
    const others = shuffled(all.filter((o) => o.id !== w.id && o.es !== w.es && emoji(o) !== emoji(w)));
    const opts = [];
    for (const o of others) { if (opts.length === 3) break; if (!opts.some((p) => emoji(p) === emoji(o))) opts.push(o); }
    return { word: w, kind, options: shuffled([w, ...opts]) };
  });
}

// Nodos del mapa: las regiones en orden y, al final de cada capítulo, su examen final.
export function mapNodes(regions, bosses) {
  const out = [];
  regions.forEach((r, i) => {
    out.push(r);
    if (regions[i + 1]?.chapter !== r.chapter) out.push({ type: "boss", ...bosses.find((b) => b.chapter === r.chapter) });
  });
  return out;
}
