# VocaFlow — app para aprender inglés (vocabulario)

Idioma de trabajo con el dueño del proyecto: **español**. Código y nombres de variables en inglés.

## Qué es
App móvil (prioridad iPhone) para que hispanohablantes **principiantes absolutos** aprendan **vocabulario en inglés** con repetición espaciada (SRS). El dueño no tiene Mac ni PC: trabaja desde un iPhone 15 Pro Max, así que todo flujo debe poder hacerse desde el celular (Claude Code web/app, GitHub, despliegue en la nube).

## Decisiones de producto (ya tomadas, no reabrir sin preguntar)
- Enfoque: **palabras sueltas**, no frases. Cada palabra muestra: audio en inglés, pronunciación escrita en español (ej. "jelóu"), traducción, y una frase de ejemplo.
- **Sin anuncios**, nunca.
- Modelo freemium con suscripción. Gratis: ~400 palabras (categorías esenciales) con exámenes incluidos. Premium: categorías avanzadas (viajes, trabajo, tecnología, emociones, etc.), offline completo, estadísticas. Precios de referencia: $6.99/mes o $49.99/año, 7 días de prueba.
- Estructura por **categorías temáticas** (no por números). Los hitos numéricos (25/50/75/100 dominadas…) son **certificaciones** en la pestaña Progreso.
- Lecciones parejas de **máximo 8 palabras** (10 → 5+5, 30 → 8+8+7+7; nunca una lección con 1-2 palabras sueltas), en orden: la siguiente se abre al terminar la anterior. Cada región tiene su prueba, que se desbloquea al completar sus lecciones.
- Al **terminar** una lección o prueba (tras la pantalla de resultado/compartir), "Continuar" lleva directo al mapa del lago. Salir a medias (✕) vuelve a la pantalla anterior.
- Examen: el usuario **escribe** la palabra en inglés (máximo 20 palabras al azar por intento). Fallar una palabra la regresa al ciclo de repaso.
- Palabra **dominada** = su siguiente repaso queda a ≥14 días (≈4 aciertos seguidos en ~12 días). Sigue repasándose después para no olvidarla.
- Tras un examen: resultado + imagen JPG compartible (canvas → Web Share API / descarga).
- Sonido positivo al acertar y negativo al fallar (Web Audio, sin archivos).
- En las tarjetas **no hay botones de dificultad**: solo "Mostrar traducción" y luego "Siguiente".
- Tras las cartas, cada lección (y cada repaso) tiene una **ronda de práctica**: escuchar y elegir, elegir la palabra en inglés, armar la palabra con letras y unir parejas. Un fallo regresa el ejercicio al final (máx. 2 veces). La práctica no cambia el SRS; práctica perfecta = +10 XP extra (solo si la lección sumó XP).
- Navegación inferior de 5 pestañas: Lago · Repaso · Misiones · Axo · Perfil (progreso y certificados dentro de Perfil; las pruebas viven en el mapa).
- **Ruta guiada como videojuego** (propuesta 2, `docs/design/propuesta-2/`): mapa del "Gran Lago" con regiones (= categorías) que se desbloquean al aprobar la prueba de la anterior (80%). Capítulo 1 gratis (12 regiones, 390 palabras: todas las categorías esenciales), capítulo 2 premium (8 regiones, 240 palabras: viajes, naturaleza, animales, compras, deportes, emociones, oficios, tecnología).
- **Mascota: Axo, un ajolote** personalizable (6 colores reales de ajolote + accesorios). Nada de loro ni búho.
- **Juego**: XP y niveles, conchas (moneda que solo se gana jugando), estrellas por prueba, misiones diarias/semanales y misión principal con historia (inspirado en la mecánica de juegos de aventura, sin copiar estética ni nombres de Nintendo). Recompensas solo estéticas y solo ganándolas aprendiendo: nunca cajas sorpresa pagadas ni ventajas compradas.
- Cada palabra es una **carta coleccionable**.
- Estilo visual: oscuro tipo "lago de noche", acentos jade/dorado/rosa. Evitar parecerse a Duolingo (nada de camino de círculos, botones gruesos con sombra inferior, fondo blanco/verde).

## Estado actual
- Prototipo web desplegado en GitHub Pages: https://darkblader36.github.io/vocaflow/ (se publica solo con cada push a `main`, workflow `.github/workflows/deploy.yml`). Repo público.
- Estructura de `src/`:
  - `data/words.js` + `data/words2.js` + `data/words3.js` (premium): 630 palabras en 20 categorías. Gratis = toda categoría sin `premium: true` (390). Ningún `en`, `es` ni `emoji` se repite. El id es la posición: las palabras nuevas van SIEMPRE al final. Criterio de pronunciación (`phon`) documentado arriba de `RAW_WORDS`.
  - `lib/srs.js`: motor SRS con intervalos reales (SM-2 simplificado, igual que `SRSEngine.swift`). "Siguiente" y acierto en examen = respuesta correcta; repetir antes de tiempo no cuenta; fallo en examen = vuelve a repaso ya.
  - `lib/audio.js`, `lib/dates.js` (fechas locales), `lib/storage.js` (localStorage, clave `vocaflow.progress.v1`).
  - `hooks/useProgress.js`: estado persistente (tarjetas, racha por fecha, meta diaria por día, palabra del día, premium demo).
  - `data/regions.js`: regiones del mapa y su estado (done/current/open/locked/premium). `lib/game.js`: XP, niveles, estrellas. `lib/axo.js` + `components/Axo.jsx`: dibujo de Axo.
  - Diseño nuevo hecho: `screens/LakeMapScreen.jsx` (mapa), `screens/LessonScreen.jsx` + `components/WordCard.jsx` (lección con cartas coleccionables), `screens/ExamScreen.jsx` (prueba de región con combo, margen "casi" de `lib/answers.js`, resultado con recompensas) y `components/ShareCard.jsx` (imagen 1080×1920 con el Axo del usuario).
  - `screens/RegionScreen.jsx`: pantalla de región (lecciones en orden, prueba, álbum de cartas), diseño nuevo.
  - `screens/QuestsScreen.jsx` (Misiones): historia, 3 diarias, 3 semanales y cofre semanal (premio: accesorio o conchas). Lógica en `lib/quests.js`; contadores en `useProgress` (`stats`, `claimed`).
  - `screens/AxoScreen.jsx` (Axo): nombre, colores por nivel y accesorios (tienda de conchas, por nivel o del cofre). Catálogo en `data/items.js`.
  - `screens/ReviewScreen.jsx` (Repaso) y `screens/ProfileScreen.jsx` (Perfil: nivel, estadísticas, certificados compartibles, ajustes de música/efectos), ya con el estilo oscuro. `ShareCard` también dibuja el certificado (`kind="cert"`).
  - Bienvenida: `screens/OnboardingScreen.jsx` (solo usuarios nuevos: objetivo, meta diaria 5/10/15/20, nombre de Axo; guarda `onboarded`, `goal`, `dailyGoal`). La meta diaria se cambia en Perfil → Ajustes y define la misión "Cumple tu meta".
  - Carga: `components/Splash.jsx` (~2 s al abrir, Axo con letras flotando) y `components/StageIntro.jsx` (~1.6 s al entrar a lección/prueba/repaso).
  - Sonido: `lib/sound.js` (AudioContext único, ajustes en `vocaflow.settings.v1`, efectos de `public/sfx/*.mp3` con respaldo sintetizado) y `lib/music.js` (música original generada en vivo con Web Audio: pista `lake` de aventura y pista `lesson`; baja sola cuando habla la voz). Cada botón suena al tocarlo (se evita con `data-nosfx`). En iPhone el audio arranca con el primer toque y suena aunque esté en silencio (`navigator.audioSession = "playback"`).
  - Efectos (`public/sfx/`): generados con ElevenLabs (cuenta del dueño, plan gratis; flujo "wcNQpA1o06PO1h2L1Gr7") y normalizados con ffmpeg (sin silencios, pico -1 dB). El plan gratis no permite uso comercial: antes de lanzar, regenerarlos con plan de pago o reemplazarlos.
  - Cada palabra tiene `emoji` (7.º campo en `data/words.js`) para la ilustración de su carta.
  - App instalable en iPhone (Safari → Compartir → Añadir a pantalla de inicio): iconos en `public/`.
- `reference/ios-swiftui-draft/`: borrador anterior en SwiftUI. Solo de referencia.

## Decisiones técnicas pendientes (preguntar al dueño antes de elegir)
1. **Ruta al App Store sin Mac**: recomendada = migrar a **Expo (React Native)** y compilar con EAS Build en la nube. Alternativa más rápida: publicar como **PWA** (se "añade a pantalla de inicio" en iPhone) y decidir después. Requiere Apple Developer Program ($99/año) para App Store.
2. Persistencia local (localStorage/IndexedDB en web; AsyncStorage/SQLite en Expo) y luego backend (Supabase o Firebase) para sincronizar progreso y cuentas.
3. Cobros: StoreKit vía RevenueCat (lo más simple) cuando se vaya a nativo.
4. Audio: hoy usa `speechSynthesis` del navegador. Para calidad de producción valorar audios pregrabados/TTS generado (el dueño tiene acceso a ElevenLabs).

## Cosas a mejorar del prototipo (backlog corto)
- Práctica hecha: `lib/practice.js` (plan de ejercicios) + `components/Practice.jsx` (pantallas). La música de ElevenLabs requiere el conector completo (el actual no genera música); hoy la música es procedural.
- Contenido premium: capítulo 2 hecho (240 palabras). Siguiente: capítulo 3 hacia ~1000+ palabras (salud, escuela, transporte, cocina, verbos avanzados…).
- `lib/srs.js` ya no coincide con `SRSEngine.swift` en la regla de "dominada" (ahora por intervalo ≥14 días).
- Revisar pronunciaciones en español de `phon` con criterio consistente.

## Cómo trabajar aquí
- **Claude hace todo lo de GitHub** (autorizado por el dueño): al terminar una tarea, commit en la rama de trabajo, crear el PR, hacer merge a `main` con `gh api` y comprobar que el despliegue de Pages terminó bien. El dueño no debe tener que tocar GitHub.
- Cambios pequeños y verificables; correr `npm run build` antes de dar algo por terminado.
- No agregar dependencias pesadas sin avisar.
- Mantener textos de interfaz en español, tono simple y directo.
- Al terminar una tarea, resumir en 2-3 líneas qué cambió y qué sigue.
