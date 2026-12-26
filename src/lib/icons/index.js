// Iconos propios en lugar de los emojis del teléfono. Cada emoji (o palabra gratis) que tiene dibujo aquí se ve igual en
// todos los celulares; el que falta se sigue viendo como emoji. El cambio lo hace jsx-runtime.js al dibujar los textos.
import { draw } from "./kit";
import { EMOJI as A } from "./a";
import { EMOJI as B, WORD as WB } from "./b";
import { EMOJI as C, WORD as WC } from "./c";
import { EMOJI as D } from "./d";
import { WORD as WE } from "./e";

const bare = (e) => e.replace(/\uFE0F/g, "");
const ICONS = Object.fromEntries(Object.entries({ ...A, ...B, ...C, ...D }).map(([k, f]) => [bare(k), f]));
const WORDS = { ...WB, ...WC, ...WE };
// Palabra con dibujo propio: su "emoji" es la palabra entre dos caracteres privados (nunca se ve como texto).
export const wordIcon = (en) => (Object.hasOwn(WORDS, en) ? `\uE000${en}\uE001` : null);

// Un emoji completo (con tono de piel, familia o bandera), para no partir en pedazos uno que no tiene dibujo.
const RE = /\uE000[^\uE001]+\uE001|\p{RI}\p{RI}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?)*/gu;

const made = {};
export function iconUrl(e) {
  const word = e[0] === "\uE000" ? e.slice(1, -1) : null;
  const k = word ? e : bare(e);
  const fn = word ? WORDS[word] : ICONS[k];
  return fn ? (made[k] ??= `data:image/svg+xml,${encodeURIComponent(draw(fn))}`) : null;
}
// Parte un texto en pedazos: "🔥 Racha" → [{ icon, alt }, " Racha"]. null si no lleva ningún dibujo propio.
export function splitIcons(s) {
  if (!/[\u2000-\uFFFF]/.test(s)) return null;
  const out = [];
  let at = 0;
  for (const m of s.matchAll(RE)) {
    const icon = iconUrl(m[0]);
    if (!icon) continue;
    if (m.index > at) out.push(s.slice(at, m.index));
    out.push({ icon, alt: m[0][0] === "\uE000" ? "" : m[0] });
    at = m.index + m[0].length;
  }
  if (!out.length) return null;
  if (at < s.length) out.push(s.slice(at));
  return out;
}

// Imágenes para compartir (canvas): fillText y measureText dibujan también los iconos. "texts" = todo lo que se va a escribir.
export async function iconCanvas(ctx, texts) {
  const img = {};
  await Promise.all((splitIcons(texts) || []).filter((x) => x.icon).map((x) => new Promise((ok) => {
    const i = new Image(); i.onload = () => { img[x.icon] = i; ok(); }; i.onerror = ok; i.src = x.icon;
  })));
  const fill = ctx.fillText.bind(ctx), measure = ctx.measureText.bind(ctx);
  const px = () => parseFloat(ctx.font.match(/([\d.]+)px/)[1]) * 1.12;
  const width = (l) => l.reduce((a, x) => a + (img[x.icon] ? px() : measure(x.alt ?? x).width), 0);
  ctx.measureText = (s) => { const l = splitIcons(s); return l ? { width: width(l) } : measure(s); };
  ctx.fillText = (s, x, y, max) => {
    const l = splitIcons(s);
    if (!l) return max ? fill(s, x, y, max) : fill(s, x, y);
    const w = width(l), k = max && w > max ? max / w : 1, align = ctx.textAlign, e = px();
    ctx.save(); ctx.translate(x, y); ctx.scale(k, 1); ctx.textAlign = "left";
    let at = align === "center" ? -w / 2 : align === "right" || align === "end" ? -w : 0;
    for (const p of l) {
      if (img[p.icon]) { ctx.drawImage(img[p.icon], at, -e * 0.83, e, e); at += e; } else { fill(p.alt ?? p, at, 0); at += measure(p.alt ?? p).width; }
    }
    ctx.restore();
  };
}
