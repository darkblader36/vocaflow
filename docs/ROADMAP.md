# Hoja de ruta VocaFlow

## Fase 0 — Dejar el repo sano (1 sesión)
- [ ] `npm install` y `npm run build` sin errores
- [ ] Probar en iPhone (Safari) con `npm run dev` expuesto o desplegado
- [ ] Desplegar el prototipo (workflow de GitHub Pages listo en `.github/workflows/deploy.yml`; falta fusionar a `main` y activar Pages)

## Fase 1 — Prototipo web sólido
- [ ] Modularizar `App.jsx`
- [ ] Persistencia local del progreso
- [ ] SRS con intervalos reales y racha por fecha
- [ ] Meta diaria y palabra del día por día
- [ ] Pantalla de onboarding (objetivo + meta diaria)
- [ ] Manifest/iconos PWA para "Añadir a pantalla de inicio"

## Fase 2 — Contenido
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
