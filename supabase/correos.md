# Correos de VocaFlow (Supabase → Authentication → Emails)

La app pide un **código de 6 números** (no un enlace), así funciona igual en Safari y en la app instalada.
Hay que cambiar **dos plantillas** para que el correo muestre el código (`{{ .Token }}`).

## 1. Plantilla "Magic Link" (entrar en otro celular)
- **Subject:** `Tu código de VocaFlow: {{ .Token }}`
- **Body:**
```html
<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;text-align:center;color:#1E2140">
  <h2>¡Hola de nuevo! 🫧</h2>
  <p>Escribe este código en VocaFlow para entrar a tu cuenta:</p>
  <p style="font-size:34px;font-weight:bold;letter-spacing:8px;background:#FFF6EA;border-radius:14px;padding:14px">{{ .Token }}</p>
  <p style="color:#6B6F86;font-size:13px">Vence en 1 hora. Si no lo pediste, ignora este correo.</p>
</div>
```

## 2. Plantilla "Change Email Address" (guardar el progreso con tu correo)
- **Subject:** `Tu código de VocaFlow: {{ .Token }}`
- **Body:**
```html
<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;text-align:center;color:#1E2140">
  <h2>Guarda tu progreso 🫧</h2>
  <p>Escribe este código en VocaFlow para guardar tu progreso con este correo:</p>
  <p style="font-size:34px;font-weight:bold;letter-spacing:8px;background:#FFF6EA;border-radius:14px;padding:14px">{{ .Token }}</p>
  <p style="color:#6B6F86;font-size:13px">Vence en 1 hora. Si no lo pediste, ignora este correo.</p>
</div>
```

## Antes de lanzar: SMTP propio
El correo de Supabase de fábrica solo manda a los correos de tu equipo de Supabase (sirve para probar con el tuyo)
y pocos por hora. Para usuarios reales: Authentication → Emails → **SMTP Settings** con un servicio de correo
(por ejemplo Resend, gratis hasta 3000 correos al mes, con un dominio propio).
