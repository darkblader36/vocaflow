// Misiones diarias y semanales. Se calculan a partir de contadores por día y por semana.
import { dayNumber } from "./dates";

// Contadores: newWords (cartas nuevas), studied (palabras aprendidas o repasadas),
// lessons (lecciones completadas), examCorrect (aciertos en pruebas), examsPassed, days (días con estudio, solo semana),
// challenges (retos jugados, también con Burbu), wins (retos ganados contra amigos).

const DAILY_POOL = {
  goal: { id: "d_goal", emoji: "🎯", metric: "studied", target: 10, title: "Cumple tu meta: 10 palabras", xp: 25, shells: 10 },
  lesson1: { id: "d_lesson1", emoji: "📖", metric: "lessons", target: 1, title: "Completa 1 lección", xp: 20, shells: 10 },
  lesson2: { id: "d_lesson2", emoji: "📚", metric: "lessons", target: 2, title: "Completa 2 lecciones", xp: 35, shells: 15 },
  new5: { id: "d_new5", emoji: "✨", metric: "newWords", target: 5, title: "Gana 5 cartas nuevas", xp: 20, shells: 10 },
  new8: { id: "d_new8", emoji: "🌟", metric: "newWords", target: 8, title: "Gana 8 cartas nuevas", xp: 30, shells: 15 },
  exam: { id: "d_exam", emoji: "⚔️", metric: "examCorrect", target: 8, title: "Acierta 8 palabras en pruebas", xp: 30, shells: 15 },
  duel: { id: "d_duel", emoji: "🫧", metric: "challenges", target: 1, title: "Juega 1 reto (con un amigo o con Burbu)", xp: 15, shells: 5 },
};

export const WEEKLY = [
  { id: "w_days", emoji: "🔥", metric: "days", target: 5, title: "Estudia 5 días esta semana", xp: 60, shells: 40 },
  { id: "w_exam", emoji: "🏝️", metric: "examsPassed", target: 1, title: "Supera 1 prueba de región", xp: 100, shells: 30 },
  { id: "w_study", emoji: "🧠", metric: "studied", target: 40, title: "Aprende o repasa 40 palabras", xp: 80, shells: 30 },
  { id: "w_wins", emoji: "👑", metric: "wins", target: 3, title: "Gana 3 retos contra amigos", xp: 60, shells: 25 },
];

// Cada día: la meta diaria + una de lecciones + una de cartas o pruebas, elegidas según el día.
export function dailyQuests(today, dailyGoal = 10) {
  const n = Math.abs(dayNumber(today));
  const lesson = [DAILY_POOL.lesson1, DAILY_POOL.lesson2][n % 2];
  const extra = [DAILY_POOL.new5, DAILY_POOL.exam, DAILY_POOL.new8][n % 3];
  const goal = { ...DAILY_POOL.goal, target: dailyGoal, title: `Cumple tu meta: ${dailyGoal} palabras` };
  return [goal, lesson, extra, DAILY_POOL.duel];
}

export const emptyCounters = () => ({ newWords: 0, studied: 0, lessons: 0, examCorrect: 0, examsPassed: 0, days: [], challenges: 0, wins: 0 });

export function progressOf(quest, counters) {
  const raw = quest.metric === "days" ? counters.days.length : counters[quest.metric] || 0;
  return Math.min(raw, quest.target);
}
