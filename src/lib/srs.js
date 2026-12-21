// Motor de repetición espaciada (versión simplificada de SM-2).
// Basado en reference/ios-swiftui-draft/SRS/SRSEngine.swift.
// Sin botones de dificultad: "Siguiente" en una tarjeta y acertar en el examen
// cuentan como respuesta correcta ("good"); fallar en el examen degrada la palabra.

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// Una palabra queda "dominada" cuando su siguiente repaso queda a 14 días o más:
// unas 4 respuestas correctas en ~12 días (1 → 3 → 7.5 → 18.75 días).
export const MASTER_INTERVAL_DAYS = 14;
const MIN_EASE = 1.3;
const RELEARN_INTERVAL_DAYS = 10 / (24 * 60); // ~10 minutos

export function newCard() {
  return {
    stage: "new", // new | recognizing | producing | mastered
    repetitions: 0,
    ease: 2.5,
    intervalDays: 0,
    masteryStreak: 0,
    dueAt: 0,
    lastReviewed: null,
  };
}

export const isIntroduced = (card) => card.stage !== "new";
export const isDue = (card, now = Date.now()) => isIntroduced(card) && card.dueAt <= now;

// ¿Cuenta este repaso para el SRS? Solo si la palabra es nueva o ya le toca.
// Repetir antes de tiempo no adelanta la palabra (evita "dominar" en una tarde).
export const countsAsReview = (card, now = Date.now()) => !isIntroduced(card) || isDue(card, now);

function nextInterval(current, ease, repetitions) {
  if (repetitions <= 0) return RELEARN_INTERVAL_DAYS;
  if (repetitions === 1) return 1;
  if (repetitions === 2) return 3;
  return Math.max(1, current) * ease;
}

function advanceStage(card) {
  if (card.stage === "new") card.stage = "recognizing";
  else if (card.stage === "recognizing" && card.repetitions >= 2) card.stage = "producing";
  else if (card.stage === "producing") {
    card.masteryStreak += 1;
    if (card.intervalDays >= MASTER_INTERVAL_DAYS) card.stage = "mastered";
  }
}

// Respuesta correcta. Devuelve la tarjeta sin cambios si no le tocaba repaso.
export function reviewCorrect(card, now = Date.now()) {
  if (!countsAsReview(card, now)) return card;
  const next = { ...card };
  next.repetitions += 1;
  next.intervalDays = nextInterval(next.intervalDays, next.ease, next.repetitions);
  advanceStage(next);
  next.lastReviewed = now;
  next.dueAt = now + next.intervalDays * DAY;
  return next;
}

// Fallo en el examen: vuelve al ciclo de repaso de inmediato, aunque estuviera dominada.
export function demoteAfterExamFailure(card, now = Date.now()) {
  return {
    ...card,
    stage: "recognizing",
    repetitions: Math.max(0, card.repetitions - 2),
    ease: Math.max(MIN_EASE, card.ease - 0.2),
    masteryStreak: 0,
    intervalDays: RELEARN_INTERVAL_DAYS,
    lastReviewed: now,
    dueAt: now,
  };
}
