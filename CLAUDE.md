# VocaFlow — app para aprender inglés (vocabulario)

Idioma de trabajo con el dueño del proyecto: **español**. Código y nombres de variables en inglés.

## Qué es
App móvil (prioridad iPhone) para que hispanohablantes **principiantes absolutos** aprendan **vocabulario en inglés** con repetición espaciada (SRS). El dueño no tiene Mac ni PC: trabaja desde un iPhone 15 Pro Max, así que todo flujo debe poder hacerse desde el celular (Claude Code web/app, GitHub, despliegue en la nube).

## Decisiones de producto (ya tomadas, no reabrir sin preguntar)
- Enfoque: **palabras sueltas**, no frases. Cada palabra muestra: audio en inglés, pronunciación escrita en español (ej. "jelóu"), traducción, y una frase de ejemplo.
- **Sin anuncios**, nunca.
- Modelo freemium con suscripción. Gratis: ~400 palabras (categorías esenciales) con exámenes incluidos. Premium: categorías avanzadas (viajes, trabajo, tecnología, emociones, etc.), offline completo, estadísticas. Precios de referencia: $6.99/mes o $49.99/año, 7 días de prueba.
- Estructura por **categorías temáticas** (no por números). Los hitos numéricos (25/50/75/100 dominadas…) son **certificaciones** en la pestaña Progreso.
- Lecciones de 8 palabras por bloque; cada categoría tiene examen propio que se desbloquea al completar sus lecciones.
- Examen: el usuario **escribe** la palabra en inglés. Fallar una palabra la regresa al ciclo de repaso.
- Tras un examen: resultado + imagen JPG compartible (canvas → Web Share API / descarga).
- Sonido positivo al acertar y negativo al fallar (Web Audio, sin archivos).
- En las tarjetas **no hay botones de dificultad**: solo "Mostrar traducción" y luego "Siguiente".
- Navegación inferior de 5 pestañas: Inicio · Categorías · Repaso · Progreso · Perfil.
- Estilo visual: limpio y colorido, cada categoría con su color, mascota 🦜 (provisional), sin sobrecargar de información. Referencia: dashboard con "Continúa aprendiendo", "Palabra del día", "Meta diaria" y cuadrícula de categorías con candado.

## Estado actual
- Prototipo web desplegado en GitHub Pages: https://darkblader36.github.io/vocaflow/ (se publica solo con cada push a `main`, workflow `.github/workflows/deploy.yml`). Repo público.
- Estructura de `src/`:
  - `data/words.js`: palabras y categorías (100 palabras, 10 categorías; las primeras 50 gratis).
  - `lib/srs.js`: motor SRS con intervalos reales (SM-2 simplificado, igual que `SRSEngine.swift`). "Siguiente" y acierto en examen = respuesta correcta; repetir antes de tiempo no cuenta; fallo en examen = vuelve a repaso ya.
  - `lib/audio.js`, `lib/dates.js` (fechas locales), `lib/storage.js` (localStorage, clave `vocaflow.progress.v1`), `lib/theme.js`.
  - `hooks/useProgress.js`: estado persistente (tarjetas, racha por fecha, meta diaria por día, palabra del día, premium demo).
  - `components/` y `screens/`: interfaz (pendiente de rediseño completo; el dueño no está conforme con la actual).
- `reference/ios-swiftui-draft/`: borrador anterior en SwiftUI. Solo de referencia.

## Decisiones técnicas pendientes (preguntar al dueño antes de elegir)
1. **Ruta al App Store sin Mac**: recomendada = migrar a **Expo (React Native)** y compilar con EAS Build en la nube. Alternativa más rápida: publicar como **PWA** (se "añade a pantalla de inicio" en iPhone) y decidir después. Requiere Apple Developer Program ($99/año) para App Store.
2. Persistencia local (localStorage/IndexedDB en web; AsyncStorage/SQLite en Expo) y luego backend (Supabase o Firebase) para sincronizar progreso y cuentas.
3. Cobros: StoreKit vía RevenueCat (lo más simple) cuando se vaya a nativo.
4. Audio: hoy usa `speechSynthesis` del navegador. Para calidad de producción valorar audios pregrabados/TTS generado (el dueño tiene acceso a ElevenLabs).

## Cosas a mejorar del prototipo (backlog corto)
- Rediseño de la interfaz (prioridad del dueño).
- Revisar cuánto tarda una palabra en quedar "dominada" (hoy ~7 repasos, varios meses) frente a las certificaciones 25/50/75/100.
- Ampliar a ~400 palabras gratis y ~1000+ premium (ver categorías en `docs/ROADMAP.md`). Cada palabra: `en, es, phon, cat, exEn, exEs`.
- Revisar pronunciaciones en español de `phon` con criterio consistente.

## Cómo trabajar aquí
- Cambios pequeños y verificables; correr `npm run build` antes de dar algo por terminado.
- No agregar dependencias pesadas sin avisar.
- Mantener textos de interfaz en español, tono simple y directo.
- Al terminar una tarea, resumir en 2-3 líneas qué cambió y qué sigue.
