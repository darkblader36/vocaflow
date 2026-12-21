import { useCallback, useEffect, useMemo, useState } from "react";
import { WORDS, FREE_WORDS } from "../data/words";
import { newCard, countsAsReview, reviewCorrect, demoteAfterExamFailure } from "../lib/srs";
import { daysBetween, dayNumber } from "../lib/dates";
import { loadProgress, saveProgress, clearProgress } from "../lib/storage";
import { XP_PER_WORD, XP_EXAM_PASS, SHELLS_FIRST_PASS, levelFromXp } from "../lib/game";
import { PASS_PCT } from "../data/regions";
import { useToday } from "./useToday";

const DEFAULT_DAILY_GOAL = 10;

function emptyState() {
  return {
    cards: {},
    isPremium: false,
    dailyGoal: DEFAULT_DAILY_GOAL,
    streak: { count: 0, lastDay: null }, // lastDay: último día con estudio
    daily: { day: null, count: 0 }, // palabras repasadas en "day"
    xp: 0,
    shells: 0,
    examResults: {}, // mejor % por categoría
    axo: { morph: "leucistico", acc: [] },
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
      const next = { ...prev, xp: prev.xp + XP_PER_WORD, cards: { ...prev.cards, [id]: reviewCorrect(card) } };
      return registerStudy(next, today);
    });
  }, [today]);

  const markExamFailure = useCallback((id) => {
    setState((prev) => ({ ...prev, cards: { ...prev.cards, [id]: demoteAfterExamFailure(prev.cards[id]) } }));
  }, []);

  // Resultado de una prueba de región: guarda el mejor %, da XP al aprobar y conchas la primera vez.
  const recordExam = useCallback((catKey, pct) => {
    setState((prev) => {
      const before = prev.examResults[catKey] ?? null;
      const passed = pct >= PASS_PCT;
      const firstPass = passed && (before === null || before < PASS_PCT);
      return {
        ...prev,
        examResults: { ...prev.examResults, [catKey]: Math.max(before ?? 0, pct) },
        xp: prev.xp + (passed ? XP_EXAM_PASS : 0),
        shells: prev.shells + (firstPass ? SHELLS_FIRST_PASS : 0),
      };
    });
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
    xp: state.xp,
    level: levelFromXp(state.xp),
    shells: state.shells,
    examResults: state.examResults,
    axo: state.axo,
    markCorrect,
    recordExam,
    markExamFailure,
    setPremium,
    resetProgress,
  };
}
