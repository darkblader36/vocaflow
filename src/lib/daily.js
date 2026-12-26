// Premio del reto del día: a los 3 mejores de cada idioma les llega al día siguiente, al abrir la app.
import { cloudDailyBoard, cloudDailySubmit } from "./cloud";

// Conchas para 1.º, 2.º y 3.º según cuántas personas jugaron: con más jugadores ganar es más difícil y vale más.
export const DAILY_PRIZES = [
  { from: 1000, shells: [100, 60, 40] },
  { from: 200, shells: [60, 40, 25] },
  { from: 50, shells: [40, 25, 15] },
  { from: 10, shells: [25, 15, 10] },
  { from: 2, shells: [15, 10, 5] },
  { from: 1, shells: [5] }, // jugó sin rivales
];
export const dailyPrize = (rank, total) => (rank >= 1 && rank <= 3 ? DAILY_PRIZES.find((x) => total >= x.from)?.shells[rank - 1] || 0 : 0);

export const waitKey = (day, t) => `${day}:${t}`;
// Los lugares quedan firmes cuando ese día ya terminó en todo el mundo (12:00 UTC del día siguiente: 6 am en México).
export const isClosed = (day, now = Date.now()) => now >= Date.parse(`${day}T00:00:00Z`) + 36 * 3600e3;

// Revisa un reto ya cerrado: { rank, total, shells } · null = sin internet, se revisa después.
export async function checkDaily(key, duel) {
  const [day, t] = key.split(":");
  if (duel?.day === day && duel.me && !duel.sent) await cloudDailySubmit(day, duel.me, t); // lo jugó sin internet
  const b = await cloudDailyBoard(day, t);
  return b ? { key, day, t, rank: b.rank || 0, total: b.total || 0, shells: dailyPrize(b.rank, b.total) } : null;
}
