import { CATEGORIES, CHUNK_SIZE, wordsInCategory } from "./words";
import { isDue } from "../lib/srs";
import { $t, grammar } from "../lib/i18n";

// El mapa del lago: cada región es una categoría temática.
// Cada capítulo termina con un examen final ("jefe"): hay que aprobarlo con 80% para abrir el siguiente.
export const CHAPTERS = [
  { id: 1, title: $t("El Gran Lago"), premium: false,
    boss: { name: $t("Guardián del Lago"), emoji: "🐢", item: "medal", story: $t("La vieja tortuga cuida la salida del lago. Solo deja pasar a quien recuerda todo lo que aprendió.") } },
  { id: 2, title: $t("Más allá del lago"), premium: true,
    boss: { name: $t("Águila de la Montaña"), emoji: "🦅", item: "crown", story: $t("Desde lo alto, el águila vigila el camino a la ciudad. Hay que demostrarle todo lo aprendido en el viaje.") } },
  { id: 3, title: $t("La Ciudad del Río"), premium: true,
    boss: { name: $t("Dragón de las Linternas"), emoji: "🐉", item: "starglasses", story: $t("El dragón de la feria guarda la puerta de la ciudad. Solo cruza quien domina todo el capítulo.") } },
  { id: 4, title: $t("Rumbo al Mar"), premium: true,
    boss: { name: $t("Ballena Guardiana"), emoji: "🐋", item: "captain", story: $t("La gran ballena reta a Axo antes de dejarlo navegar por todos los mares.") } },
  { id: 5, title: $t("Las Islas Lejanas"), premium: true,
    boss: { name: $t("Pulpo Sabio"), emoji: "🐙", item: "explorer", story: $t("En la isla más alta vive el pulpo sabio. Con sus ocho brazos le hace a Axo preguntas de todo el capítulo.") } },
  { id: 6, title: $t("Viaje al Extranjero"), premium: true,
    boss: { name: $t("León de la Gran Ciudad"), emoji: "🦁", item: "aviator", story: $t("El león dorado cuida las puertas de la gran ciudad. Solo deja quedarse a los viajeros que dominan el idioma.") } },
  { id: 7, title: $t("La Ciudad del Futuro"), premium: true,
    boss: { name: $t("Robot Guardián"), emoji: "🤖", item: "visor", story: $t("En lo alto de la torre del futuro, un robot gigante pone a prueba todo lo que Axo aprendió en la ciudad.") } },
  { id: 8, title: $t("El Reino Antiguo"), premium: true,
    boss: { name: $t("Mamut de las Ruinas"), emoji: "🦣", item: "laurel", story: $t("Entre las ruinas del reino duerme un mamut sabio. Solo despierta para retar a quien conoce las historias del pasado.") } },
  { id: 9, title: $t("Las Montañas Nevadas"), premium: true,
    boss: { name: $t("Lobo de las Nieves"), emoji: "🐺", item: "beanie", story: $t("En la cima nevada aúlla un lobo blanco. Solo deja pasar a quien sabe hablar de la vida diaria en inglés.") } },
  { id: 10, title: $t("El Desierto Dorado"), premium: true,
    boss: { name: $t("Escorpión del Oasis"), emoji: "🦂", item: "sandgoggles", story: $t("En el corazón del desierto, un escorpión gigante cuida el último oasis. Solo deja beber a quien domina sus palabras.") } },
  { id: 11, title: $t("La Selva Esmeralda"), premium: true,
    boss: { name: $t("Jaguar Esmeralda"), emoji: "🐆", item: "hibiscus", story: $t("Entre las lianas de la selva vive un jaguar de ojos verdes. Solo deja salir de la selva a quien recuerda todo lo aprendido.") } },
  { id: 12, title: $t("La Isla de los Inventos"), premium: true,
    boss: { name: $t("Castor Inventor"), emoji: "🦫", item: "brassgoggles", story: $t("En su taller lleno de engranes, un castor inventor reta a Axo con preguntas de todo lo que aprendió en la isla.") } },
  { id: 13, title: $t("La Costa del Sol"), premium: true,
    boss: { name: $t("Tiburón Rey"), emoji: "🦈", item: "strawhat", story: $t("En las aguas de la costa nada un tiburón enorme con corona de coral. Solo deja navegar a quien domina el idioma del mar y del sol.") } },
  { id: 14, title: $t("El Castillo Sabio"), premium: true,
    boss: { name: $t("Gorila Sabio"), emoji: "🦍", item: "gradcap", story: $t("En la biblioteca más alta del castillo vive un gorila que ha leído todos los libros. Su examen es el más difícil hasta ahora.") } },
  { id: 15, title: $t("La Estrella del Norte"), premium: true,
    boss: { name: $t("Oso Polar Ancestral"), emoji: "🐻‍❄️", item: "starhalo", story: $t("Bajo la Estrella del Norte vive el oso más antiguo del mundo. Ha visto pasar cohetes, robots y reyes. Es el guardián final del lenguaje.") } },
];

export const REGIONS = [
  { cat: "Saludos", name: $t("Muelle de los Saludos"), emoji: "👋", chapter: 1, story: $t("Axo acaba de llegar al lago y quiere saludar a todos en el muelle.") },
  { cat: "Familia", name: $t("Barrio de las Familias"), emoji: "🏡", chapter: 1, story: $t("Hay una fiesta en el barrio y Axo quiere conocer a cada familia.") },
  { cat: "Comida", name: $t("Mercado Flotante"), emoji: "🍎", chapter: 1, story: $t("Axo tiene hambre: hay que aprender a pedir comida en el mercado.") },
  { cat: "Casa", name: $t("Casa del Lago"), emoji: "🛖", chapter: 1, story: $t("Axo encontró una casita vacía y quiere arreglarla para vivir ahí.") },
  { cat: "Colores", name: $t("Jardín de Colores"), emoji: "🎨", chapter: 1, story: $t("El jardín perdió sus colores. ¡Axo debe nombrarlos para devolvérselos!") },
  { cat: "Números", name: $t("Plaza de los Números"), emoji: "🔢", chapter: 1, story: $t("En la plaza todos cuentan algo. Axo quiere entender los números.") },
  { cat: "Tiempo", name: $t("Torre del Reloj"), emoji: "⏰", chapter: 1, story: $t("El reloj de la torre se detuvo y Axo necesita saber qué hora es.") },
  { cat: "Ropa", name: $t("Bazar de la Bahía"), emoji: "👕", chapter: 1, story: $t("Llega el frío al lago y Axo necesita ropa nueva en el bazar.") },
  { cat: "Cuerpo", name: $t("Isla del Corazón"), emoji: "❤️", chapter: 1, story: $t("Axo se raspó una aleta y debe explicarle al doctor qué le duele.") },
  { cat: "Verbos", name: $t("Bosque de los Verbos"), emoji: "🌳", chapter: 1, story: $t("En el bosque todo se mueve: Axo aprende a decir lo que hace.") },
  { cat: "Acciones", name: $t("Cascada de las Acciones"), emoji: "🌊", chapter: 1, story: $t("Detrás de la cascada hay mucho que hacer. ¡Axo quiere probarlo todo!") },
  { cat: "Adjetivos", name: $t("Mirador de los Adjetivos"), emoji: "🔭", chapter: 1, story: $t("Desde el mirador Axo describe todo lo que ve: grande, pequeño, bonito…") },
  { cat: "Trabajo", name: $t("Puerto de Viajes"), emoji: "🚢", chapter: 2, story: $t("Axo quiere viajar más allá del lago. ¡A preparar el viaje!") },
  { cat: "Naturaleza", name: $t("Valle de las Estaciones"), emoji: "⛰️", chapter: 2, story: $t("Al otro lado del puerto, el clima cambia cada día. Axo aprende a nombrarlo.") },
  { cat: "Animales", name: $t("Reserva Salvaje"), emoji: "🐾", chapter: 2, story: $t("Axo conoce a otros animales del mundo… ¡y descubre que hay más ajolotes!") },
  { cat: "Compras", name: $t("Gran Mercado del Río"), emoji: "🛒", chapter: 2, story: $t("Para seguir el viaje, Axo necesita comprar provisiones sin gastar de más.") },
  { cat: "Deportes", name: $t("Estadio de la Ribera"), emoji: "⚽", chapter: 2, story: $t("Hay un torneo en la ribera y Axo quiere jugar con su nuevo equipo.") },
  { cat: "Emociones", name: $t("Jardín de los Sentimientos"), emoji: "💗", chapter: 2, story: $t("Axo extraña el lago. Aprende a decir cómo se siente y hace nuevos amigos.") },
  { cat: "Oficina", name: $t("Ciudad de los Oficios"), emoji: "🏢", chapter: 2, story: $t("En la ciudad todos trabajan en algo. Axo busca su primer empleo.") },
  { cat: "Tecnologia", name: $t("Torre Digital"), emoji: "📡", chapter: 2, story: $t("Desde la torre Axo puede enviar mensajes a sus amigos del lago.") },
  { cat: "Lugares", name: $t("Avenida Central"), emoji: "🏙️", chapter: 3, story: $t("Axo llega a la gran ciudad del río. Primero hay que aprender a moverse por sus calles.") },
  { cat: "Escuela", name: $t("Academia del Río"), emoji: "🏫", chapter: 3, story: $t("Axo se inscribe en la academia para seguir aprendiendo. ¡Primer día de clases!") },
  { cat: "Cocina", name: $t("Fogón de la Abuela"), emoji: "🍳", chapter: 3, story: $t("La abuela ajolote le enseña a Axo sus recetas secretas.") },
  { cat: "Quehaceres", name: $t("Posada del Muelle"), emoji: "🧹", chapter: 3, story: $t("Axo ayuda en la posada para pagar su cuarto. ¡Hay mucho que limpiar!") },
  { cat: "Salud", name: $t("Clínica del Manantial"), emoji: "🚑", chapter: 3, story: $t("Un amigo de Axo se lastimó. Hay que saber pedir ayuda y explicar qué pasa.") },
  { cat: "Fiestas", name: $t("Feria de las Linternas"), emoji: "🏮", chapter: 3, story: $t("La ciudad celebra su gran feria y Axo está invitado a todas las fiestas.") },
  { cat: "Herramientas", name: $t("Taller del Faro"), emoji: "🔨", chapter: 3, story: $t("El faro de la ciudad se descompuso. Axo consigue las herramientas para repararlo.") },
  { cat: "Mente", name: $t("Biblioteca de las Ideas"), emoji: "💭", chapter: 3, story: $t("En la biblioteca Axo aprende a decir lo que piensa, cree y decide.") },
  { cat: "Conectores", name: $t("Puentes de Palabras"), emoji: "🌉", chapter: 3, story: $t("Los puentes unen la ciudad, y estas palabras unen tus ideas: y, pero, porque…") },
  { cat: "Ciencia", name: $t("Observatorio Estelar"), emoji: "🚀", chapter: 3, story: $t("Desde lo alto de la ciudad Axo mira las estrellas y sueña con viajar al espacio.") },
  { cat: "Transporte", name: $t("Estación del Río"), emoji: "🚂", chapter: 4, story: $t("Axo sale de la ciudad rumbo al mar. ¡Hay que elegir cómo viajar!") },
  { cat: "Hogar", name: $t("Casa de la Colina"), emoji: "🏡", chapter: 4, story: $t("Una familia invita a Axo a quedarse en su casa. Axo aprende cada rincón.") },
  { cat: "Anatomía", name: $t("Gimnasio del Valle"), emoji: "💪", chapter: 4, story: $t("Axo entrena para la travesía y aprende cada parte de su cuerpo.") },
  { cat: "Descripciones", name: $t("Mercado de Curiosidades"), emoji: "🔮", chapter: 4, story: $t("Todo en este mercado es raro, suave, pesado o brillante. ¡Axo lo describe todo!") },
  { cat: "Medidas", name: $t("Puerto de los Comerciantes"), emoji: "⚖️", chapter: 4, story: $t("Para cargar el barco hay que pesar, medir y contar las provisiones.") },
  { cat: "Arte", name: $t("Teatro de la Bahía"), emoji: "🎭", chapter: 4, story: $t("La noche antes de zarpar, Axo va al teatro y al concierto de la bahía.") },
  { cat: "Frasales", name: $t("Muelle de la Partida"), emoji: "🚢", chapter: 4, story: $t("Despertarse temprano, subirse al barco… Axo aprende los verbos del viaje.") },
  { cat: "Mar", name: $t("Mar Abierto"), emoji: "🌊", chapter: 4, story: $t("¡Por fin el mar! Axo explora las olas, los arrecifes y busca un tesoro.") },
  { cat: "Granja", name: $t("Isla Granja"), emoji: "🐓", chapter: 5, story: $t("Tras cruzar el mar, Axo llega a una isla con granja. ¡El gallo lo despierta temprano!") },
  { cat: "Bichos", name: $t("Jardín Zumbador"), emoji: "🐞", chapter: 5, story: $t("En este jardín todo zumba, salta y se arrastra. Axo conoce a los bichos de la isla.") },
  { cat: "Cuidado", name: $t("Posada del Viajero"), emoji: "🪥", chapter: 5, story: $t("Después de tanto viaje, Axo se baña, se peina y se arregla en la posada.") },
  { cat: "Moda", name: $t("Bazar de las Telas"), emoji: "👚", chapter: 5, story: $t("En el bazar venden ropa de todas las islas. Axo se prueba de todo.") },
  { cat: "Momentos", name: $t("Campanario de las Horas"), emoji: "🕰️", chapter: 5, story: $t("El reloj del campanario se descompuso. Axo aprende a hablar del tiempo para arreglarlo.") },
  { cat: "Pasado", name: $t("Cueva de los Recuerdos"), emoji: "📜", chapter: 5, story: $t("Las paredes de la cueva cuentan lo que pasó. Axo aprende a hablar en pasado.") },
  { cat: "Clima", name: $t("Faro de las Tormentas"), emoji: "⛈️", chapter: 5, story: $t("Se acerca una tormenta. Desde el faro, Axo vigila el cielo y el viento.") },
  { cat: "Geografía", name: $t("Cumbre de los Mapas"), emoji: "🧭", chapter: 5, story: $t("Desde la cima, Axo dibuja el mapa de todas las islas: norte, sur, este y oeste.") },
  { cat: "Aeropuerto", name: $t("Aeropuerto de las Nubes"), emoji: "🛫", chapter: 6, story: $t("¡Axo toma su primer avión! Maletas, pase de abordar y a volar al extranjero.") },
  { cat: "Hotel", name: $t("Hotel del Faro Alto"), emoji: "🛎️", chapter: 6, story: $t("Axo llega a la gran ciudad y se registra en un hotel con vista al mar.") },
  { cat: "Direcciones", name: $t("Calles del Centro"), emoji: "🪧", chapter: 6, story: $t("Axo sale a pasear sin mapa. Para no perderse, aprende a pedir indicaciones.") },
  { cat: "Restaurante", name: $t("Restaurante del Puerto"), emoji: "🍤", chapter: 6, story: $t("¡Hora de cenar! Axo pide su primera comida en inglés.") },
  { cat: "Comparativos", name: $t("Feria de las Comparaciones"), emoji: "⚖️", chapter: 6, story: $t("En la feria todo se compite: ¿quién es más alto, más rápido o el más fuerte?") },
  { cat: "Sentimientos", name: $t("Banca del Parque"), emoji: "🥺", chapter: 6, story: $t("Lejos del lago, Axo extraña su casa. Aprende a decir cómo se siente.") },
  { cat: "Pasado2", name: $t("Diario de Viaje"), emoji: "📓", chapter: 6, story: $t("Cada noche, Axo escribe en su diario todo lo que hizo en el viaje.") },
  { cat: "Negocios", name: $t("Torre de las Oficinas"), emoji: "📊", chapter: 6, story: $t("Axo visita una gran empresa y conoce cómo se trabaja en otro país.") },
  { cat: "Medios", name: $t("Estación de Radio"), emoji: "📻", chapter: 7, story: $t("¡Invitan a Axo a la radio de la ciudad! Aprende cómo se hacen las noticias.") },
  { cat: "Cine", name: $t("Cine de las Estrellas"), emoji: "🎬", chapter: 7, story: $t("Noche de estreno: Axo va al cine y descubre el mundo de las películas y las series.") },
  { cat: "Bienestar", name: $t("Parque del Bienestar"), emoji: "🧘", chapter: 7, story: $t("Para cuidarse en la gran ciudad, Axo entrena, se estira y medita en el parque.") },
  { cat: "Planeta", name: $t("Jardín Verde"), emoji: "♻️", chapter: 7, story: $t("La ciudad cuida su planeta. Axo ayuda a reciclar y a proteger a los animales.") },
  { cat: "Futuro", name: $t("Observatorio del Mañana"), emoji: "🔮", chapter: 7, story: $t("Desde el observatorio, Axo imagina su futuro y hace planes para su viaje.") },
  { cat: "Adverbios", name: $t("Pista de Carreras"), emoji: "🏎️", chapter: 7, story: $t("En la pista todo se hace rápido, despacio o con cuidado. ¡Axo aprende a decir cómo!") },
  { cat: "Banco", name: $t("Banco de la Ciudad"), emoji: "🏦", chapter: 7, story: $t("Axo abre su primera cuenta para guardar las conchas que ha ganado.") },
  { cat: "Leyes", name: $t("Palacio de Justicia"), emoji: "⚖️", chapter: 7, story: $t("Para vivir en la ciudad hay reglas. Axo aprende sobre leyes, derechos y gobierno.") },
  { cat: "Relaciones", name: $t("Puente de los Enamorados"), emoji: "💞", chapter: 8, story: $t("En el puente del reino, Axo escucha historias de amor, amistad y bodas.") },
  { cat: "Historia", name: $t("Ruinas del Rey"), emoji: "🏺", chapter: 8, story: $t("Axo explora las ruinas de un viejo imperio y aprende cómo vivían los reyes.") },
  { cat: "Mundo", name: $t("Mercado de Especias"), emoji: "🍜", chapter: 8, story: $t("Viajeros de todo el mundo cocinan en el mercado. ¡Axo prueba platillos nuevos!") },
  { cat: "Participios", name: $t("Sala de las Aventuras"), emoji: "🗝️", chapter: 8, story: $t("Un viejo explorador le pregunta a Axo: ¿alguna vez has…? Hora de contar experiencias.") },
  { cat: "Campamento", name: $t("Bosque del Campamento"), emoji: "🏕️", chapter: 8, story: $t("Axo acampa en el bosque del reino: tienda, fogata y estrellas.") },
  { cat: "Desastres", name: $t("Volcán Dormido"), emoji: "🌋", chapter: 8, story: $t("¡El volcán despierta! Axo aprende qué hacer en una emergencia.") },
  { cat: "Universidad", name: $t("Academia Real"), emoji: "🎓", chapter: 8, story: $t("La academia del reino abre sus puertas y Axo se inscribe como estudiante.") },
  { cat: "Mitos", name: $t("Torre del Hechicero"), emoji: "🐉", chapter: 8, story: $t("En la torre viven dragones, hadas y hechiceros. Axo descubre los cuentos del reino.") },
  { cat: "Mascotas", name: $t("Refugio de Mascotas"), emoji: "🐶", chapter: 9, story: $t("En el pueblo de la montaña hay un refugio. Axo ayuda a cuidar perros y gatos.") },
  { cat: "Vivienda", name: $t("Pueblo de las Cabañas"), emoji: "🏘️", chapter: 9, story: $t("Axo busca dónde vivir en la montaña: renta, mudanza y vecinos nuevos.") },
  { cat: "Modismos", name: $t("Fogón de los Dichos"), emoji: "🍰", chapter: 9, story: $t("Junto al fuego, los abuelos del pueblo enseñan frases que no se traducen palabra por palabra.") },
  { cat: "Manejar", name: $t("Camino de las Curvas"), emoji: "🚗", chapter: 9, story: $t("Para subir la montaña hay que manejar. Axo aprende las palabras del carro y del camino.") },
  { cat: "Tramites", name: $t("Oficina del Pueblo"), emoji: "📋", chapter: 9, story: $t("Formularios, sellos y filas: Axo saca su credencial del pueblo.") },
  { cat: "Bebes", name: $t("Casa de los Pequeños"), emoji: "🍼", chapter: 9, story: $t("¡Nació un bebé en el pueblo! Axo ayuda a cuidarlo.") },
  { cat: "Manualidades", name: $t("Taller de Tejido"), emoji: "🧶", chapter: 9, story: $t("En el frío, todos tejen y cosen. Axo hace su propia bufanda.") },
  { cat: "Llamadas", name: $t("Antena de la Cumbre"), emoji: "📞", chapter: 9, story: $t("Desde la antena, Axo llama a sus amigos del lago para contarles su aventura.") },
  { cat: "Museo", name: $t("Museo de la Arena"), emoji: "🖼️", chapter: 10, story: $t("En la entrada del desierto hay un museo con tesoros antiguos. Axo lo recorre con su audioguía.") },
  { cat: "Desierto", name: $t("Dunas Doradas"), emoji: "🌵", chapter: 10, story: $t("Axo cruza las dunas en camello y descubre la vida del desierto.") },
  { cat: "Frasales2", name: $t("Caravana de los Verbos"), emoji: "🐫", chapter: 10, story: $t("Los viajeros de la caravana hablan con verbos de dos palabras. ¡Axo aprende a entenderlos!") },
  { cat: "Remoto", name: $t("Campamento Conectado"), emoji: "💻", chapter: 10, story: $t("Hasta en el desierto se trabaja en línea. Axo aprende a trabajar desde cualquier lugar.") },
  { cat: "Caracter", name: $t("Plaza de los Caracteres"), emoji: "🎭", chapter: 10, story: $t("En la plaza del oasis hay gente de todo tipo. Axo aprende a describir cómo es cada quien.") },
  { cat: "Nacionalidades", name: $t("Cruce de Caminos"), emoji: "🌎", chapter: 10, story: $t("Viajeros de todos los países se encuentran en el cruce. ¿De dónde es cada uno?") },
  { cat: "Supermercado", name: $t("Mercado del Oasis"), emoji: "🛒", chapter: 10, story: $t("Axo hace las compras para el viaje con su lista del súper.") },
  { cat: "Dentista", name: $t("Consultorio de la Sonrisa"), emoji: "🦷", chapter: 10, story: $t("¡A Axo le duele una muela! Visita al dentista del pueblo.") },
  { cat: "Selva", name: $t("Corazón de la Selva"), emoji: "🐆", chapter: 11, story: $t("Axo entra a la selva y conoce a sus animales: jaguares, tucanes y perezosos.") },
  { cat: "Piratas", name: $t("Bahía de los Piratas"), emoji: "🏴‍☠️", chapter: 11, story: $t("Un barco pirata llegó a la costa de la selva. ¿Dónde escondieron el tesoro?") },
  { cat: "Juegos", name: $t("Aldea de los Juegos"), emoji: "🎲", chapter: 11, story: $t("En la aldea todos juegan: dados, cartas y adivinanzas. ¡Axo se une!") },
  { cat: "Belleza", name: $t("Salón de las Orquídeas"), emoji: "💅", chapter: 11, story: $t("Antes de la gran fiesta de la aldea, Axo visita el salón de belleza.") },
  { cat: "Hospital", name: $t("Hospital del Río"), emoji: "🏥", chapter: 11, story: $t("Un amigo se lastimó jugando. Axo lo acompaña al hospital.") },
  { cat: "Futbol", name: $t("Cancha de la Selva"), emoji: "⚽", chapter: 11, story: $t("¡Gran final de fútbol en la selva! Axo aprende a narrar el partido.") },
  { cat: "Circo", name: $t("Circo Ambulante"), emoji: "🎪", chapter: 11, story: $t("Un circo viajero monta su carpa junto al río. ¡Función esta noche!") },
  { cat: "CocinaVerbos", name: $t("Cocina de la Aldea"), emoji: "🍳", chapter: 11, story: $t("Las cocineras de la aldea le enseñan a Axo a preparar un banquete.") },
  { cat: "Matematicas", name: $t("Torre de los Números"), emoji: "➗", chapter: 12, story: $t("Para entrar a la isla hay que resolver acertijos de números. ¡Axo saca su calculadora!") },
  { cat: "Biologia", name: $t("Invernadero Vivo"), emoji: "🧬", chapter: 12, story: $t("En el invernadero de la isla, Axo descubre cómo funcionan los seres vivos (¡incluso los ajolotes!).") },
  { cat: "Quimica", name: $t("Laboratorio Burbujeante"), emoji: "⚗️", chapter: 12, story: $t("Tubos, burbujas y reacciones: Axo se pone su bata de laboratorio.") },
  { cat: "Programacion", name: $t("Fábrica de Código"), emoji: "👨‍💻", chapter: 12, story: $t("Los robots de la isla funcionan con código. Axo aprende a programar uno.") },
  { cat: "Entrevista", name: $t("Oficina de Contratación"), emoji: "🤝", chapter: 12, story: $t("¡Axo quiere trabajar en el taller de inventos! Primero, la entrevista.") },
  { cat: "Economia", name: $t("Bolsa de la Isla"), emoji: "📈", chapter: 12, story: $t("En la bolsa de la isla se compran y venden inventos. ¿Subirá el precio?") },
  { cat: "Marketing", name: $t("Agencia de Anuncios"), emoji: "📣", chapter: 12, story: $t("Axo ayuda a crear la campaña para el invento más nuevo de la isla.") },
  { cat: "Emprender", name: $t("Taller del Emprendedor"), emoji: "🚀", chapter: 12, story: $t("Axo tiene una gran idea y decide abrir su propio negocio.") },
  { cat: "Playa", name: $t("Playa del Sol"), emoji: "🏖️", chapter: 13, story: $t("¡Por fin la costa! Axo se pone bloqueador y corre a la playa.") },
  { cat: "Crucero", name: $t("Muelle del Crucero"), emoji: "🛳️", chapter: 13, story: $t("Un crucero gigante espera en el muelle. Axo sube a bordo para recorrer la costa.") },
  { cat: "Feria", name: $t("Feria del Malecón"), emoji: "🎢", chapter: 13, story: $t("Junto al mar hay un parque de diversiones con montaña rusa y rueda de la fortuna.") },
  { cat: "Jardineria", name: $t("Jardines de la Costa"), emoji: "🌷", chapter: 13, story: $t("Una abuela jardinera le enseña a Axo a cuidar plantas y flores.") },
  { cat: "Esqui", name: $t("Volcán Nevado"), emoji: "⛷️", chapter: 13, story: $t("Cerca de la costa hay un volcán con nieve. ¡Axo prueba a esquiar!") },
  { cat: "Fotografia", name: $t("Mirador de las Fotos"), emoji: "📷", chapter: 13, story: $t("Desde el mirador se ven los mejores atardeceres. Axo saca su cámara.") },
  { cat: "Vacaciones", name: $t("Pueblo Vacacional"), emoji: "🌴", chapter: 13, story: $t("Axo planea sus vacaciones perfectas: itinerario, maleta y aventuras.") },
  { cat: "Pesca", name: $t("Muelle de los Pescadores"), emoji: "🎣", chapter: 13, story: $t("Los pescadores de la costa invitan a Axo a pescar al amanecer.") },
  { cat: "Opiniones", name: $t("Salón del Debate"), emoji: "🗯️", chapter: 14, story: $t("En el castillo se discute de todo. Axo aprende a decir lo que piensa.") },
  { cat: "Conectores2", name: $t("Puente de los Enlaces"), emoji: "🔗", chapter: 14, story: $t("Para cruzar el puente hay que unir ideas con las palabras correctas.") },
  { cat: "Preposiciones", name: $t("Laberinto del Castillo"), emoji: "📍", chapter: 14, story: $t("¿Arriba, abajo, a través? Axo necesita las preposiciones para salir del laberinto.") },
  { cat: "Verbos3", name: $t("Torre de los Verbos"), emoji: "⚡", chapter: 14, story: $t("Cada piso de la torre guarda verbos que se usan todos los días.") },
  { cat: "Adjetivos3", name: $t("Galería de lo Increíble"), emoji: "🤩", chapter: 14, story: $t("Una galería llena de cosas asombrosas, enormes y diminutas. ¿Cómo describirlas?") },
  { cat: "Abstractos", name: $t("Jardín de las Ideas"), emoji: "💭", chapter: 14, story: $t("En este jardín no crecen flores, sino ideas: verdad, valentía, amistad…") },
  { cat: "Frasales3", name: $t("Pasillo de los Frasales"), emoji: "🧩", chapter: 14, story: $t("Los guardias del castillo solo hablan con verbos frasales. ¡Axo ya casi los domina!") },
  { cat: "Sentidos", name: $t("Cocina del Rey"), emoji: "👂", chapter: 14, story: $t("En la cocina del rey todo se huele, se prueba, se toca y se escucha.") },
  { cat: "IA", name: $t("Ciudad de los Algoritmos"), emoji: "🤖", chapter: 15, story: $t("Al norte del lago hay una ciudad donde las máquinas piensan. Axo aprende a hablar con ellas.") },
  { cat: "Ciberseguridad", name: $t("Muralla Digital"), emoji: "🔐", chapter: 15, story: $t("Unos hackers intentan entrar a la ciudad. Axo ayuda a cuidar la muralla.") },
  { cat: "Espacio2", name: $t("Puerto de las Estrellas"), emoji: "🚀", chapter: 15, story: $t("Desde aquí salen cohetes hacia la Estrella del Norte. ¡Cuenta regresiva!") },
  { cat: "Medicina", name: $t("Hospital de la Aurora"), emoji: "🩺", chapter: 15, story: $t("Los médicos de la aurora curan a viajeros de todo el mundo.") },
  { cat: "Psicologia", name: $t("Bosque de la Calma"), emoji: "🧠", chapter: 15, story: $t("Un bosque silencioso para entender lo que sientes y cuidar tu mente.") },
  { cat: "Politica", name: $t("Palacio del Consejo"), emoji: "🏛️", chapter: 15, story: $t("Los líderes del norte se reúnen aquí para decidir el futuro del reino.") },
  { cat: "Musica2", name: $t("Teatro de la Aurora"), emoji: "🎷", chapter: 15, story: $t("Bajo las luces del norte, una orquesta invita a Axo a tocar.") },
  { cat: "Arquitectura", name: $t("Torre del Norte"), emoji: "🏗️", chapter: 15, story: $t("La última torre del viaje está en obra. Axo la ayuda a terminar antes de enfrentar al guardián.") },
].map((r) => ({ ...r, category: CATEGORIES.find((c) => c.key === r.cat) }));

export const PASS_PCT = 80;
// El jefe siempre saca 79% en su examen: con 80% o más lo vences.
export const BOSS_SCORE = 79;
// "al" o "a la" según el jefe (la Ballena Guardiana es femenina; el Águila usa "el").
// Otros idiomas traen sus propios artículos en grammar (bossAl = objeto, bossEl = sujeto, bossDe = "del…").
const LA = /^Ballena/;
export const bossAl = (name) => grammar()?.bossAl(name) ?? (LA.test(name) ? `a la ${name}` : `al ${name}`);
export const bossEl = (name) => grammar()?.bossEl(name) ?? (LA.test(name) ? `La ${name}` : `El ${name}`);
export const bossDe = (name) => grammar()?.bossDe(name) ?? (LA.test(name) ? `de la ${name}` : `del ${name}`);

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
    const others = shuffled(all.filter((o) => o.id !== w.id && o.es !== w.es && o.en !== w.en && !(w.roma && o.roma === w.roma) && emoji(o) !== emoji(w)));
    const opts = [];
    for (const o of others) { if (opts.length === 3) break; if (!opts.some((p) => emoji(p) === emoji(o) || p.en === o.en)) opts.push(o); }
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
