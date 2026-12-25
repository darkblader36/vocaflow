// Precios de Premium por región (referencia; en la app nativa los fija la tienda por país).
// Latinoamérica $59 MXN/mes; Estados Unidos y España 4.99/mes. El plan anual ahorra 2 meses (10 × mensual).
// Brasil R$ 19,90/mes (parecido a los $59 MXN de Latinoamérica).
// Japón ¥750/mes (parecido a los US$4.99; confirmado por el dueño).
// Corea ₩6,900/mes (parecido a los US$4.99; confirmado por el dueño).
// India ₹299/mes (parecido a los $59 MXN, aun después del 18 % de GST; confirmado por el dueño).
// China ¥25/mes (un poco más que los $59 MXN, ≈ ¥23). Taiwán y Hong Kong: precio en dólares.
// Indonesia Rp59.000/mes (un poco más que los $59 MXN de Latinoamérica).
// Vietnam 89.000 ₫/mes (un poco más que los $59 MXN de Latinoamérica).
// $59 MXN deja ≥ $35 MXN netos por usuario/mes incluso si la tienda cobra 30 % (59 / 1.16 IVA × 0.70 ≈ $35.6).
export const TRIAL_DAYS = 7;

const REGIONS = {
  mx: { monthly: "$59 MXN", yearly: "$590 MXN", yearlyPerMonth: "$49 MXN" },
  us: { monthly: "US$4.99", yearly: "US$49.99", yearlyPerMonth: "US$4.17" },
  es: { monthly: "4,99 €", yearly: "49,99 €", yearlyPerMonth: "4,17 €" },
  jp: { monthly: "¥750", yearly: "¥7,500", yearlyPerMonth: "¥625" },
  kr: { monthly: "₩6,900", yearly: "₩69,000", yearlyPerMonth: "₩5,750" },
  cn: { monthly: "¥25", yearly: "¥250", yearlyPerMonth: "¥20.8" },
  in: { monthly: "₹299", yearly: "₹2,990", yearlyPerMonth: "₹249" },
  id: { monthly: "Rp59.000", yearly: "Rp590.000", yearlyPerMonth: "Rp49.000" },
  vn: { monthly: "89.000 ₫", yearly: "890.000 ₫", yearlyPerMonth: "74.000 ₫" },
  br: { monthly: "R$ 19,90", yearly: "R$ 199,00", yearlyPerMonth: "R$ 16,58" },
};

export function regionPrices(lang = typeof navigator !== "undefined" ? navigator.language || "" : "") {
  const l = lang.toLowerCase();
  if (l === "pt-pt") return REGIONS.es;
  if (l.startsWith("pt")) return REGIONS.br;
  if (l.startsWith("ja")) return REGIONS.jp;
  if (l.startsWith("zh")) return /tw|hk|hant/.test(l) ? REGIONS.us : REGIONS.cn;
  if (l.startsWith("ko")) return REGIONS.kr;
  if (l.startsWith("hi") || l.endsWith("-in")) return REGIONS.in;
  if (/^(id|in)\b/.test(l)) return REGIONS.id; // "in" = código antiguo del indonesio
  if (l.startsWith("vi")) return REGIONS.vn;
  if (/^(de|fr|it)/.test(l)) return REGIONS.es; // euro: mismo precio que España
  if (l === "es-es" || l.startsWith("ca") || l.startsWith("gl") || l.startsWith("eu")) return REGIONS.es;
  if (l === "es-us" || l.startsWith("en")) return REGIONS.us;
  return REGIONS.mx; // México y el resto de Latinoamérica
}
