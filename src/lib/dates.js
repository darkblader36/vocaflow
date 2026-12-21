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

// Clave de la semana: el lunes de esa semana ("YYYY-MM-DD").
export function weekKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const offset = (date.getDay() + 6) % 7; // lunes = 0
  date.setDate(date.getDate() - offset);
  return dayKey(date);
}

// Días que faltan para el próximo lunes (1-7).
export function daysToNextWeek(key) {
  return 7 - daysBetween(weekKey(key), key);
}

// Horas que faltan para la medianoche (1-24).
export function hoursToMidnight(now = new Date()) {
  return 24 - now.getHours();
}
