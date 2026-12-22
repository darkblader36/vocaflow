// Precios de Premium por región (referencia; en la app nativa los fija la tienda por país).
// Latinoamérica $59 MXN/mes; Estados Unidos y España 4.99/mes. El plan anual ahorra 2 meses (10 × mensual).
// $59 MXN deja ≥ $35 MXN netos por usuario/mes incluso si la tienda cobra 30 % (59 / 1.16 IVA × 0.70 ≈ $35.6).
export const TRIAL_DAYS = 7;

const REGIONS = {
  mx: { monthly: "$59 MXN", yearly: "$590 MXN", yearlyPerMonth: "$49 MXN" },
  us: { monthly: "US$4.99", yearly: "US$49.99", yearlyPerMonth: "US$4.17" },
  es: { monthly: "4,99 €", yearly: "49,99 €", yearlyPerMonth: "4,17 €" },
};

export function regionPrices(lang = typeof navigator !== "undefined" ? navigator.language || "" : "") {
  const l = lang.toLowerCase();
  if (l === "es-es" || l.startsWith("ca") || l.startsWith("gl") || l.startsWith("eu")) return REGIONS.es;
  if (l === "es-us" || l.startsWith("en")) return REGIONS.us;
  return REGIONS.mx; // México y el resto de Latinoamérica
}
