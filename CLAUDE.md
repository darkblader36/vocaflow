# VocaFlow — app para aprender inglés (vocabulario)

Idioma de trabajo con el dueño del proyecto: **español**. Código y nombres de variables en inglés.

## Qué es
App móvil (prioridad iPhone) para que hispanohablantes **principiantes absolutos** aprendan **vocabulario en inglés** con repetición espaciada (SRS). El dueño no tiene Mac ni PC: trabaja desde un iPhone 15 Pro Max, así que todo flujo debe poder hacerse desde el celular (Claude Code web/app, GitHub, despliegue en la nube).

## Decisiones de producto (ya tomadas, no reabrir sin preguntar)
- Enfoque: **palabras sueltas**, no frases. Cada palabra muestra: audio en inglés, pronunciación escrita en español (ej. "jelóu"), traducción, y una frase de ejemplo.
- **Sin anuncios que interrumpan**, nunca (ni en lecciones ni al terminarlas). Único anuncio permitido (cuando la app sea nativa, AdMob): **voluntario con premio**, "ver un anuncio = 5 conchas", máximo 5 al día, para gratis y premium. Estudiar siempre debe dar más conchas que los anuncios.
- Modelo freemium con suscripción. Gratis: ~400 palabras (categorías esenciales) con exámenes incluidos. Premium: categorías avanzadas (viajes, trabajo, tecnología, emociones, etc.), offline completo, estadísticas. Precios: **$59 MXN/mes en Latinoamérica** (deja ≥ $35 MXN netos por usuario/mes aun con 30 % de comisión: 59 / 1.16 IVA × 0.70 ≈ $35.6) y **4.99/mes en EE. UU. (USD) y España (EUR)**; plan anual = 10 meses (ahorra 2): $590 MXN, US$49.99, 49,99 €. 7 días de prueba. Sin compra única por ahora. Inscribirse al Small Business Program de Apple (15 %). Referencia en `lib/pricing.js` (`PaywallScreen` muestra el precio según el idioma del dispositivo).
- Sin examen inicial de nivel por ahora (la app es para principiantes). Un solo curso (español → inglés) hasta lanzar; más idiomas después (el siguiente natural: inglés → español).
- Estructura por **categorías temáticas** (no por números). Los hitos numéricos (25/50/75/100 dominadas…) son **certificaciones** en la pestaña Progreso.
- Lecciones parejas de **máximo 8 palabras** (10 → 5+5, 30 → 8+8+7+7; nunca una lección con 1-2 palabras sueltas), en orden: la siguiente se abre al terminar la anterior. Cada región tiene su prueba, que se desbloquea al completar sus lecciones.
- Al **terminar** una lección o prueba (tras la pantalla de resultado/compartir), "Continuar" lleva directo al mapa del lago. Salir a medias (✕) vuelve a la pantalla anterior.
- **Examen final de capítulo ("jefe")**: al terminar las regiones de un capítulo aparece su examen final (Guardián del Lago 🐢, Águila de la Montaña 🦅, Dragón de las Linternas 🐉, Ballena Guardiana 🐋, Pulpo Sabio 🐙). 30 preguntas de todo el capítulo (hasta 10 de las palabras más débiles, el resto repartido por región) mezclando escribir, escuchar y escribir, y elegir la traducción. Hay que sacar **≥80%** para abrir el siguiente capítulo. Si se reprueba, las falladas van a Repaso y se puede reintentar al repasarlas o al día siguiente. Primera victoria: +150 XP extra, +100 conchas, accesorio exclusivo del capítulo (medalla, corona, lentes de estrella, gorra de capitán, sombrero de explorador) y certificado de capítulo compartible (en Perfil).
- Examen: el usuario **escribe** la palabra en inglés (máximo 20 palabras al azar por intento). Fallar una palabra la regresa al ciclo de repaso.
- Palabra **dominada** = su siguiente repaso queda a ≥14 días (≈4 aciertos seguidos en ~12 días). Sigue repasándose después para no olvidarla.
- Tras un examen: resultado + imagen JPG compartible (canvas → Web Share API / descarga).
- Sonido positivo al acertar y negativo al fallar (Web Audio, sin archivos).
- En las tarjetas **no hay botones de dificultad**: solo "Mostrar traducción" y luego "Siguiente".
- Tras las cartas, cada lección (y cada repaso) tiene una **ronda de práctica**: escuchar y elegir, elegir la palabra en inglés, armar la palabra con letras y unir parejas. Un fallo regresa el ejercicio al final (máx. 2 veces). La práctica no cambia el SRS; práctica perfecta = +10 XP extra (solo si la lección sumó XP).
- Navegación inferior de 5 pestañas: Lago · Repaso · Misiones · Axo · Perfil (progreso y certificados dentro de Perfil; las pruebas viven en el mapa).
- **Ruta guiada como videojuego** (propuesta 2, `docs/design/propuesta-2/`): mapa del "Gran Lago" con regiones (= categorías) que se desbloquean al aprobar la prueba de la anterior (80%). Capítulo 1 gratis (12 regiones, 390 palabras: todas las categorías esenciales), capítulos 2 a 5 premium (34 regiones, 1020 palabras: viajes, naturaleza, animales, compras, deportes, emociones, oficios, tecnología; ciudad, escuela, cocina, quehaceres, salud, fiestas, herramientas, verbos de la mente, conectores, ciencia; transporte, hogar, cuerpo en detalle, más adjetivos, medidas, música y arte, verbos frasales, el mar; granja, bichos, cuidado personal, ropa y moda, expresiones de tiempo, verbos en pasado, clima, geografía). Se agregan capítulos poco a poco (8 regiones × 30 palabras cada uno); los textos de Premium se calculan solos con `PREMIUM_SUMMARY` en `data/regions.js`.
- **Mascota: Axo, un ajolote** personalizable (6 colores reales de ajolote + accesorios). Nada de loro ni búho.
- **Juego**: XP y niveles, conchas (moneda que solo se gana jugando), estrellas por prueba, misiones diarias/semanales y misión principal con historia (inspirado en la mecánica de juegos de aventura, sin copiar estética ni nombres de Nintendo). Recompensas solo estéticas y solo ganándolas aprendiendo: nunca cajas sorpresa pagadas ni ventajas compradas.
- Cada palabra es una **carta coleccionable**.
- Estilo visual: oscuro tipo "lago de noche", acentos jade/dorado/rosa. Evitar parecerse a Duolingo (nada de camino de círculos, botones gruesos con sombra inferior, fondo blanco/verde).

## Estado actual
- Prototipo web desplegado en GitHub Pages: https://darkblader36.github.io/vocaflow/ (se publica solo con cada push a `main`, workflow `.github/workflows/deploy.yml`). Repo público.
- Estructura de `src/`:
  - `data/words.js` + `words2.js` + `words3.js` (capítulo 2) + `words4.js` (capítulo 3) + `words5.js` (capítulo 4) + `words6.js` (capítulo 5): 1410 palabras en 46 categorías. Un capítulo nuevo = un archivo `wordsN.js` al final + categorías en `CATEGORIES` + regiones y jefe en `data/regions.js` + accesorio del jefe en `data/items.js`/`lib/axo.js`. Gratis = toda categoría sin `premium: true` (390). Ningún `en` ni `es` se repite; el `emoji` no se repite dentro de una categoría (la práctica nunca muestra dos opciones con el mismo emoji ni arma palabras con espacios). El id es la posición: las palabras nuevas van SIEMPRE al final. Criterio de pronunciación (`phon`) documentado arriba de `RAW_WORDS`.
  - `lib/srs.js`: motor SRS con intervalos reales (SM-2 simplificado, igual que `SRSEngine.swift`). "Siguiente" y acierto en examen = respuesta correcta; repetir antes de tiempo no cuenta; fallo en examen = vuelve a repaso ya.
  - `lib/audio.js` (voz; `speakLater`/`stopSpeech`: al pasar al siguiente ejercicio se corta la voz pendiente y el audio nuevo espera ~0.6 s, para que no se encimen), `lib/dates.js` (fechas locales), `lib/storage.js` (localStorage, clave `vocaflow.progress.v1`).
  - `hooks/useProgress.js`: estado persistente (tarjetas, racha por fecha, meta diaria por día, palabra del día, premium demo).
  - `data/regions.js`: regiones del mapa y su estado (done/current/open/locked/premium). `lib/game.js`: XP, niveles, estrellas. `lib/axo.js` + `components/Axo.jsx`: dibujo de Axo.
  - Diseño nuevo hecho: `screens/LakeMapScreen.jsx` (mapa), `screens/LessonScreen.jsx` + `components/WordCard.jsx` (lección con cartas coleccionables), `screens/ExamScreen.jsx` (prueba de región con combo, margen "casi" de `lib/answers.js`, resultado con recompensas) y `components/ShareCard.jsx` (imagen 1080×1920 con el Axo del usuario).
  - Examen final: `screens/BossExamScreen.jsx` (barra de vida del jefe, 3 tipos de pregunta, resultado con premios). Lógica en `data/regions.js` (`CHAPTERS[].boss`, `chapterBosses`, `bossQuestions`, `mapNodes`: el jefe es un nodo del mapa al final de cada capítulo); progreso en `useProgress` (`chapterExams`, `recordChapterExam`). La primera región de un capítulo pide el jefe del anterior vencido.
  - `screens/RegionScreen.jsx`: pantalla de región (lecciones en orden, prueba, álbum de cartas), diseño nuevo.
  - `screens/QuestsScreen.jsx` (Misiones): historia, 3 diarias, 3 semanales y cofre semanal (premio: accesorio o conchas). Lógica en `lib/quests.js`; contadores en `useProgress` (`stats`, `claimed`).
  - `screens/AxoScreen.jsx` (Axo): nombre, colores por nivel y accesorios (tienda de conchas, por nivel, del cofre o del jefe). Catálogo en `data/items.js` con zonas cabeza, cara, cuello, pecho, abajo, cola y disfraces (`equip()`: uno por zona; el disfraz reemplaza cabeza, pecho, abajo y cola). Ropa y disfraces se dibujan en `lib/outfits.js` por capas de cada parte del cuerpo (se mueven con los trucos). Precios: ropa 50–180 conchas, disfraces 500–900 (gato, vaca, abeja, dinosaurio).
  - `screens/ReviewScreen.jsx` (Repaso) y `screens/ProfileScreen.jsx` (Perfil: nivel, estadísticas, certificados compartibles, ajustes de música/efectos), ya con el estilo oscuro. `ShareCard` también dibuja el certificado (`kind="cert"`).
  - Bienvenida: `screens/OnboardingScreen.jsx` (solo usuarios nuevos: objetivo, meta diaria 5/10/15/20, nombre de Axo; guarda `onboarded`, `goal`, `dailyGoal`). La meta diaria se cambia en Perfil → Ajustes y define la misión "Cumple tu meta".
  - Carga: `components/Splash.jsx` (~4 s al abrir, Axo con letras flotando) y `components/StageIntro.jsx` (~4 s al entrar a lección/prueba/repaso, con un consejo al azar). Tocar la pantalla las salta tras 1 s.
  - Axo de cuerpo completo: `axo({ full: true })` / `<Axo full live trick=... expr=... />` es un "rig" 2D: cabeza con cuello pegada al tronco, brazos, patas, cola, pupilas, boca y accesorios de truco (fresa, libro), cada parte con su clase (`axo-head`, `axo-arm-l/r`, `axo-leg-l/r`, `axo-tail`, `axo-gills`, `axo-pupils`, `axo-mouth`, `axo-prop-*`) animada en `index.css`. En modo full se dibujan todas las caras (13: happy, celebrate, sleep, surprised, wink, content, chomp, sing, squint, xd, achoo, yawn, think) y se elige con `data-face`, así cambia a mitad de un truco sin reiniciarlo. Se usa en el bote del mapa, Splash, StageIntro y pestaña Axo.
  - Trucos de Axo (pestaña Axo → "Trucos"; "Estilo" tiene color y accesorios): `lib/tricks.js` (19 trucos, cada uno un verbo en inglés que se desbloquea por nivel 1–10, con línea de tiempo de caras, frase en inglés y partículas) + `components/AxoPlayground.jsx`. Animación de cada truco: `.axo-t-<id>` en `index.css`.
  - Mapa con animaciones suaves (islas flotando, ondas, luciérnagas, bote meciéndose; `lake-*` en `index.css`, se apagan con "reducir movimiento").
  - Número de carta coleccionable: `cardNumber(word)` en `data/regions.js` (orden de las regiones del mapa, #001…#1410), no el id interno.
  - Sonido: `lib/sound.js` (AudioContext único, ajustes en `vocaflow.settings.v1`, efectos de `public/sfx/*.mp3` con respaldo sintetizado) y `lib/music.js` (música original generada con Web Audio: pista `lake` de aventura y pista `lesson`; baja sola cuando habla la voz). Cada pista se graba una vez con `OfflineAudioContext` (notas creadas compás por compás) y se reproduce en bucle; mientras se graba suena en vivo y cambia a la grabación en el siguiente compás. Así se evitan los chasquidos en Android por programar cientos de notas en vivo. Cada botón suena al tocarlo (se evita con `data-nosfx`). En iPhone el audio arranca con el primer toque y suena aunque esté en silencio (`navigator.audioSession = "playback"`).
  - Efectos (`public/sfx/`): originales, sintetizados por `scripts/make-sfx.mjs` (`npm run sfx`, requiere ffmpeg): marimba, campanas FM, cuerdas Karplus-Strong, gotas de agua, ruido filtrado y reverb propia. Deterministas y libres para uso comercial. Para cambiar un sonido se edita su receta en `SFX` y se vuelve a correr el script (`npm run sfx -- tap` genera solo uno).
  - Cada palabra tiene `emoji` (7.º campo en `data/words.js`) para la ilustración de su carta.
  - App instalable en iPhone (Safari → Compartir → Añadir a pantalla de inicio): iconos en `public/`.
- `reference/ios-swiftui-draft/`: borrador anterior en SwiftUI. Solo de referencia.

## Decisiones técnicas pendientes (preguntar al dueño antes de elegir)
1. **Ruta al App Store sin Mac**: recomendada = migrar a **Expo (React Native)** y compilar con EAS Build en la nube. Alternativa más rápida: publicar como **PWA** (se "añade a pantalla de inicio" en iPhone) y decidir después. Requiere Apple Developer Program ($99/año) para App Store.
2. Persistencia local (localStorage/IndexedDB en web; AsyncStorage/SQLite en Expo) y luego backend (Supabase o Firebase) para sincronizar progreso y cuentas.
3. Cobros: StoreKit vía RevenueCat (lo más simple) cuando se vaya a nativo.
4. Audio: hoy usa `speechSynthesis` del navegador. Para calidad de producción valorar audios pregrabados/TTS generado (el dueño tiene acceso a ElevenLabs).

## Cosas a mejorar del prototipo (backlog corto)
- Práctica hecha: `lib/practice.js` (plan de ejercicios) + `components/Practice.jsx` (pantallas). Música y efectos son 100 % propios (sin ElevenLabs).
- Contenido premium: capítulos 2 a 5 hechos (1020 palabras; 1410 en total). Ideas para más: trabajo avanzado, más verbos en pasado, comparativos, sentimientos avanzados, viajes en avión/hotel. Pendiente de decidir con el dueño: cómo meter algo de gramática en capítulos avanzados.
- `lib/srs.js` ya no coincide con `SRSEngine.swift` en la regla de "dominada" (ahora por intervalo ≥14 días).
- Revisar pronunciaciones en español de `phon` con criterio consistente.

## Cómo trabajar aquí
- **Claude hace todo lo de GitHub** (autorizado por el dueño): al terminar una tarea, commit en la rama de trabajo, crear el PR, hacer merge a `main` con `gh api` y comprobar que el despliegue de Pages terminó bien. El dueño no debe tener que tocar GitHub.
- Cambios pequeños y verificables; correr `npm run build` antes de dar algo por terminado.
- No agregar dependencias pesadas sin avisar.
- Mantener textos de interfaz en español, tono simple y directo.
- Al terminar una tarea, resumir en 2-3 líneas qué cambió y qué sigue.
