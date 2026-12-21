// Reglas de juego: experiencia (XP), niveles, conchas y estrellas.
export const XP_PER_WORD = 10;
export const XP_EXAM_PASS = 50;
export const SHELLS_FIRST_PASS = 20;

// XP necesaria para pasar del nivel n al n+1: 100, 150, 200…
export const xpToNext = (level) => 100 + 50 * (level - 1);

export function levelFromXp(xp) {
  let level = 1, rest = xp;
  while (rest >= xpToNext(level)) { rest -= xpToNext(level); level += 1; }
  return { level, into: rest, need: xpToNext(level) };
}

export function starsFor(pct) {
  if (pct === null || pct === undefined || pct < 80) return 0;
  if (pct >= 100) return 3;
  if (pct >= 90) return 2;
  return 1;
}
