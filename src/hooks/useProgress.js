import { useCallback, useEffect, useMemo, useState } from "react";
import { WORDS, FREE_WORDS } from "../data/words";
import { newCard, countsAsReview, reviewCorrect, demoteAfterExamFailure } from "../lib/srs";
import { daysBetween, dayNumber } from "../lib/dates";
import { loadProgress, saveProgress, clearProgress } from "../lib/storage";
import { useToday } from "./useToday";

const DEFAULT_DAILY_GOAL = 10;

function emptyState() {
  return {
    cards: {},
    isPremium: false,
    dailyGoal: DEFAULT_DAILY_GOAL,
    streak: { count: 0, lastDay: null }, // lastDay: último día con estudio
    daily: { day: null, count: 0 }, // palabras repasadas en "day"
  };
}

// Asegura que exista una tarjeta para cada palabra (también para palabras nuevas que se agreguen).
function withAllCards(cards) {
  const all = {};
  WORDS.forEach((w) => { all[w.id] = { ...newCard(), ...(cards?.[w.id] || {}) }; });
  return all;
}

function initialState() {
  const saved = loadProgress();
  const base = emptyState();
  const state = saved ? { ...base, ...saved } : base;
  return { ...state, cards: withAllCards(state.cards) };
}

// Registra actividad de hoy: actualiza racha y contador diario.
function registerStudy(state, today) {
  const { streak, daily } = state;
  let count = 1;
  if (streak.lastDay === today) count = streak.count;
  else if (streak.lastDay && daysBetween(streak.lastDay, today) === 1) count = streak.count + 1;
  const dailyCount = daily.day === today ? daily.count + 1 : 1;
  return { ...state, streak: { count, lastDay: today }, daily: { day: today, count: dailyCount } };
}

export function useProgress() {
  const [state, setState] = useState(initialState);
  const today = useToday();

  useEffect(() => { saveProgress(state); }, [state]);

  // Respuesta correcta (tarjeta "Siguiente" o acierto en examen).
  const markCorrect = useCallback((id) => {
    setState((prev) => {
      const card = prev.cards[id];
      if (!countsAsReview(card)) return prev; // práctica extra: no cuenta
      const next = { ...prev, cards: { ...prev.cards, [id]: reviewCorrect(card) } };
      return registerStudy(next, today);
    });
  }, [today]);

  const markExamFailure = useCallback((id) => {
    setState((prev) => ({ ...prev, cards: { ...prev.cards, [id]: demoteAfterExamFailure(prev.cards[id]) } }));
  }, []);

  const setPremium = useCallback((value) => setState((prev) => ({ ...prev, isPremium: value })), []);

  const resetProgress = useCallback(() => {
    clearProgress();
    setState({ ...emptyState(), cards: withAllCards({}) });
  }, []);

  // Valores derivados para hoy.
  const streak = state.streak.lastDay && daysBetween(state.streak.lastDay, today) <= 1 ? state.streak.count : 0;
  const todayCount = state.daily.day === today ? state.daily.count : 0;
  const wordOfDay = useMemo(() => FREE_WORDS[((dayNumber(today) % FREE_WORDS.length) + FREE_WORDS.length) % FREE_WORDS.length], [today]);

  return {
    cards: state.cards,
    isPremium: state.isPremium,
    dailyGoal: state.dailyGoal,
    streak,
    todayCount,
    wordOfDay,
    markCorrect,
    markExamFailure,
    setPremium,
    resetProgress,
  };
}
