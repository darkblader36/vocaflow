// Fechas en hora local, como "YYYY-MM-DD", para racha, meta diaria y palabra del día.
export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Días transcurridos entre dos claves de día (b - a).
export function daysBetween(a, b) {
  const [ya, ma, da] = a.split("-").map(Number);
  const [yb, mb, db] = b.split("-").map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

// Número de día estable (para elegir la palabra del día).
export function dayNumber(key) {
  return daysBetween("2024-01-01", key);
}
