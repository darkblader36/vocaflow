import { teaches } from "./i18n";

// Palabras muy largas (alemán: "Datenschutzeinstellungen"): si la parte más larga no cabe en `width` px con letra de `px`,
// se achica hasta `min` y, si aún no cabe, se parte con guion. Uso: <span {...fit(word.en, 19, 142)}>. Si cabe, no cambia nada.
export function fit(text, px, width, min = 0.7) {
  const longest = Math.max(...text.split(/[\s-]/).map((x) => [...x].reduce((n, c) => n + (/[\u3040-\u30ff\u4e00-\u9fff々가-힣]/.test(c) ? 1.62 : /[mwMW]/.test(c) ? 1.5 : /[ijltfr.’]/.test(c) ? 0.65 : /[A-ZÄÖÜ]/.test(c) ? 1.2 : 1), 0)));
  const need = width / (longest * 0.62);
  if (need >= px) return {};
  return { lang: teaches(), style: { fontSize: Math.max(px * min, Math.floor(need * 10) / 10), lineHeight: 1.15, maxWidth: "100%", hyphens: "auto", WebkitHyphens: "auto", overflowWrap: "anywhere" } };
}
