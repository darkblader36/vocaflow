# Hoja de ruta VocaFlow

## Fase 0 — Dejar el repo sano (1 sesión)
- [x] `npm install` y `npm run build` sin errores
- [x] Probar en iPhone (Safari) desde el link desplegado
- [x] Desplegar el prototipo en GitHub Pages: https://darkblader36.github.io/vocaflow/

## Fase 1 — Prototipo web sólido
- [x] Modularizar `App.jsx`
- [x] Persistencia local del progreso
- [x] SRS con intervalos reales y racha por fecha
- [x] Meta diaria y palabra del día por día
- [x] Pantalla de onboarding (objetivo + meta diaria)
- [x] Manifest/iconos PWA para "Añadir a pantalla de inicio"

## Fase 2 — Contenido
- [x] ~400 palabras gratis (390 en 12 regiones del capítulo 1)
- [x] Categorías premium del capítulo 2 (8 regiones, 240 palabras)
- [x] Capítulo 3 premium (10 regiones, 300 palabras: ciudad, escuela, cocina, quehaceres, salud, fiestas, herramientas, verbos de la mente, conectores, ciencia)
- [x] Capítulo 4 premium (8 regiones, 240 palabras: transporte, hogar, cuerpo en detalle, más adjetivos, medidas, música y arte, verbos frasales, el mar) → 1170 palabras

Categorías esenciales (gratis, ~400 palabras): Saludos y frases básicas (30) · Familia y personas (35) · Números y cantidades (30) · Colores y formas (25) · Comida y bebida (50) · Casa y hogar (45) · Cuerpo y salud básica (35) · Tiempo y calendario (30) · Ropa y accesorios (30) · Verbos esenciales (60) · Adjetivos comunes (30)

Categorías premium (1000+): Viajes y transporte · Trabajo y oficina · Tecnología · Emociones y personalidad · Naturaleza y clima · Animales · Deportes y pasatiempos · Compras y dinero · Escuela · Salud y emergencias · Verbos frasales · Modismos y expresiones · Vocabulario de negocios · Preparación TOEFL/IELTS · Conversación informal

Ideas: niveles CEFR (A1/A2/B1), objetivo en onboarding (viajar/trabajo/examen), notificación de palabra del día, descarga offline por categoría.

## Fase 3 — Cuentas y backend
- [ ] Supabase o Firebase: login, sincronizar progreso
- [ ] Contenido (palabras) servido desde backend

## Fase 4 — App nativa
- [ ] Decidir: Expo (recomendado) vs. quedarse en PWA
- [ ] Migrar pantallas a React Native
- [ ] EAS Build (iOS en la nube) + TestFlight
- [ ] Apple Developer Program ($99/año)
- [ ] RevenueCat para suscripciones
- [ ] Notificaciones push

## Fase 5 — Lanzamiento
- [ ] Política de privacidad y términos
- [ ] Capturas, descripción y ficha de App Store
- [ ] Revisión de Apple
