import { useCallback, useEffect, useMemo, useState } from "react";
import { track } from "../lib/track";
import { WORDS, FREE_WORDS } from "../data/words";
import { newCard, countsAsReview, reviewCorrect, demoteAfterExamFailure } from "../lib/srs";
import { daysBetween, dayNumber, weekKey } from "../lib/dates";
import { loadProgress, saveProgress, clearProgress, unpackSnapshot, storeCourses, openCourse } from "../lib/storage";
import { pickShared, chaptersWonOf } from "../lib/profile";
import { lang, LANGS, teaches } from "../lib/i18n";
import { XP_PER_WORD, XP_EXAM_PASS, SHELLS_FIRST_PASS, levelFromXp } from "../lib/game";
import { PASS_PCT, CHAPTERS, BOSS_XP, BOSS_SHELLS } from "../data/regions";
import { waitKey } from "../lib/daily";
import { dailyQuests, WEEKLY, emptyCounters, progressOf } from "../lib/quests";
import { itemById, isOwned, chestReward, MORPH_UNLOCKS, equip } from "../data/items";
import { useToday } from "./useToday";
import { playerId, putRival, findRival, cleanAxoName, rivalKey } from "../lib/player";
import { DAILY_XP, BOT_NAME } from "../lib/challenge";

// Retos enviados: { at, words, x, h, rival } (antes era `true`). Los que nadie contestó se dejan de mostrar a los 5 días,
// pero se guardan 30: el amigo pudo contestar a tiempo y su resultado llega hasta que se abre la app.
// Las partidas contra Burbu no se vuelven a abrir: se borran a los 2 días.
const KEEP_SENT_MS = 30 * 24 * 60 * 60 * 1000;
const KEEP_BOT_MS = 2 * 24 * 60 * 60 * 1000;
function cleanChallenges(ch, seen = {}) {
  if (!ch) return ch;
  const now = Date.now();
  const sent = {}, played = { ...(ch.played || {}) };
  Object.entries(ch.sent || {}).forEach(([key, v]) => {
    const entry = v && typeof v === "object" ? v : { at: now };
    // Antes, una revancha recién mandada guardaba al rival como si ya hubiera contestado y su resultado nunca llegaba:
    // sin "fresh" y sin haber visto la batalla, nadie ha contestado de verdad.
    if (played[key]?.them && played[key].fresh === undefined && !seen[`d:${key}`]) played[key] = { ...played[key], them: null };
    const answered = !!played[key]?.them;
    if (!answered && now - (entry.at || now) > KEEP_SENT_MS) { delete played[key]; return; }
    sent[key] = entry;
  });
  Object.entries(played).forEach(([key, p]) => {
    if (!sent[key] && p?.them?.n === BOT_NAME && now - (p.at || 0) > KEEP_BOT_MS) delete played[key];
  });
  return { ...ch, sent, played };
}

// Historial contra un amigo después de otra batalla (diff = mis puntos menos los suyos).
export const addDuel = (rec, diff) => ({ w: (rec?.w || 0) + (diff > 0 ? 1 : 0), l: (rec?.l || 0) + (diff < 0 ? 1 : 0), t: (rec?.t || 0) + (diff === 0 ? 1 : 0) });

const DEFAULT_DAILY_GOAL = 10;
// Retos por enlace: premio pequeño por terminar uno (máx. 3 al día, para que estudiar siempre rinda más).
export const CHALLENGE_XP = 15;
// Las conchas de los retos se ganan GANANDO: 1 por cada jugador vencido (ver awardWin). Jugar solo da XP.
export const CHALLENGE_SHELLS = 0;
export const CHALLENGE_DAILY = 3;

function emptyState() {
  return {
    cards: {},
    isPremium: false,
    dailyGoal: DEFAULT_DAILY_GOAL,
    onboarded: false, // ya vio la bienvenida
    goal: null, // para qué aprende: viajar | trabajo | escuela | conversar | gusto
    named: false, // ya eligió su nombre (en cualquier curso)
    topXp: 0, // XP del curso con más avance (abre lo de Axo en todos)
    chaptersWon: {}, // capítulos vencidos en cualquier curso (burbujas de jefe)
    friendsOf: null, // cuenta con la que el servidor confirmó la lista de amigos
    streak: { count: 0, lastDay: null }, // lastDay: último día con estudio
    daily: { day: null, count: 0 }, // palabras repasadas en "day"
    xp: 0,
    shells: 0,
    examResults: {}, // mejor % por categoría
    chapterExams: {}, // examen final por capítulo: { best, passed, failedDay, failedIds }
    axo: { name: "Axo", morph: "leucistico", acc: [] },
    owned: [], // accesorios comprados o ganados en cofres
    stats: { day: { key: null, ...emptyCounters() }, week: { key: null, ...emptyCounters() } },
    seenTips: [], // tips de gramática ya vistos (clave = categoría de la región)
    duelStats: { wins: 0, losses: 0, ties: 0, streak: 0, best: 0, seen: {} }, // récord de retador (contra amigos)
    bubbleSkin: "classic", // burbuja que lanza en los retos
    badges: {}, // logros de retos: { id: día en que se ganó }
    badgeToast: [], // logros recién ganados (para el aviso)
    dailyStreak: { count: 0, lastDay: null }, // días seguidos jugando el reto del día
    dailyDuels: {}, // reto del día por idioma que se aprende: { en: { day, me, sent } } (sent: ya llegó al servidor)
    groups: {}, // retos de grupo (clave = id del servidor): { kind, seed, words, team, at, creator, from, players, seen }
    rivals: {}, // historial de retos por amigo (clave = "#código" del amigo; ver lib/player.js): { name, u, was, w, l, t, at }
    challenges: { played: {}, sent: {}, reward: { day: null, count: 0 } }, // retos por enlace (clave = semilla)
    claimed: {}, // recompensas reclamadas: "d:<día>:<misión>", "w:<semana>:<misión>", "chest:<semana>"
  };
}

// Asegura que exista una tarjeta para cada palabra (también para palabras nuevas que se agreguen).
function withAllCards(cards) {
  const all = {};
  WORDS.forEach((w) => { all[w.id] = { ...newCard(), ...(cards?.[w.id] || {}) }; });
  return all;
}

function initialState() {
  return hydrate(loadProgress());
}

function dailyFirstLang(day) {
  try {
    const f = JSON.parse(localStorage.getItem("vocaflow.dailyfirst.v1") || "null");
    if (f?.day === day && LANGS[f.lang]) return LANGS[f.lang].teaches;
  } catch (e) { /* nada */ }
  return teaches();
}

// Arma el estado a partir de lo guardado (en este celular o en la cuenta).
function hydrate(saved) {
  const base = emptyState();
  const state = saved ? { ...base, ...saved, axo: { ...base.axo, ...(saved.axo || {}) } } : base;
  // Quien ya tenía progreso antes de existir la bienvenida no la vuelve a ver.
  if (saved && saved.onboarded === undefined) {
    state.onboarded = (saved.xp || 0) > 0 || Object.values(saved.cards || {}).some((c) => c.stage && c.stage !== "new");
  }
  // Antes el reto del día se guardaba en "daily", junto con las palabras del día, y uno borraba al otro.
  if (state.daily?.me) {
    if (!saved.dailyDuel) state.dailyDuel = { day: state.daily.day, me: state.daily.me, sent: !!state.daily.sent };
    state.daily = { day: state.daily.day, count: 0 };
  }
  // Antes había un solo reto del día para todos los idiomas: pasa al idioma en que se jugó.
  if (state.dailyDuel?.me) {
    const t = dailyFirstLang(state.dailyDuel.day);
    if (!((state.dailyDuels || {})[t]?.day >= state.dailyDuel.day)) state.dailyDuels = { ...state.dailyDuels, [t]: state.dailyDuel };
  }
  state.dailyDuel = null;
  // Retos del día que esperan su resultado final (premio a los 3 mejores). La primera vez entra el último que jugó de cada idioma.
  if (!state.dailyWait) state.dailyWait = Object.fromEntries(Object.entries(state.dailyDuels || {}).filter(([, d]) => d?.me && d.day).map(([t, d]) => [waitKey(d.day, t), 1]));
  return { ...state, chaptersWon: chaptersWonOf(state), cards: withAllCards(state.cards), challenges: cleanChallenges(state.challenges, state.duelStats?.seen) };
}

// Registra actividad de hoy: actualiza racha y contador diario.
function registerStudy(state, today) {
  const { streak, daily } = state;
  let count = 1;
  if (streak.lastDay === today) count = streak.count;
  else if (streak.lastDay && daysBetween(streak.lastDay, today) === 1) count = streak.count + 1;
  const dailyCount = daily.day === today ? (daily.count || 0) + 1 : 1;
  return { ...state, streak: { count, lastDay: today }, daily: { day: today, count: dailyCount } };
}

// Suma a los contadores de misiones de hoy y de esta semana (se reinician solos al cambiar de día/semana).
function bump(state, today, inc, studyDay = false) {
  const wk = weekKey(today);
  const day = state.stats.day.key === today ? state.stats.day : { key: today, ...emptyCounters() };
  const week = state.stats.week.key === wk ? state.stats.week : { key: wk, ...emptyCounters() };
  const add = (c) => {
    const out = { ...c };
    Object.entries(inc).forEach(([k, v]) => { out[k] = (out[k] || 0) + v; });
    if (studyDay && !out.days.includes(today)) out.days = [...out.days, today];
    return out;
  };
  return { ...state, stats: { day: add(day), week: add(week) } };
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
      return bump(registerStudy(next, today), today, { studied: 1, newWords: card.stage === "new" ? 1 : 0 }, true);
    });
  }, [today]);

  const markExamFailure = useCallback((id) => {
    setState((prev) => ({ ...prev, cards: { ...prev.cards, [id]: demoteAfterExamFailure(prev.cards[id]) } }));
  }, []);

  // Resultado de una prueba de región: guarda el mejor %, da XP al aprobar y conchas la primera vez.
  const recordExam = useCallback((catKey, pct, correct = 0) => {
    setState((prev0) => {
      const prev = bump(prev0, today, { examCorrect: correct, examsPassed: pct >= PASS_PCT ? 1 : 0 });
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
  }, [today]);

  // Examen final de capítulo: guarda el mejor %, y la primera vez que se aprueba da XP, conchas
  // y el accesorio exclusivo del capítulo. Si se reprueba, recuerda las falladas para pedir repasarlas antes de reintentar.
  const recordChapterExam = useCallback((chapterId, pct, correct, failedIds) => {
    setState((prev0) => {
      const passed = pct >= PASS_PCT;
      const prev = bump(prev0, today, { examCorrect: correct, examsPassed: passed ? 1 : 0 });
      const rec = prev.chapterExams?.[chapterId] || {};
      const firstPass = passed && !rec.passed;
      const item = CHAPTERS.find((c) => c.id === chapterId)?.boss.item;
      return {
        ...prev,
        chapterExams: {
          ...prev.chapterExams,
          [chapterId]: {
            best: Math.max(rec.best ?? 0, pct),
            passed: !!rec.passed || passed,
            passedOn: rec.passedOn || (passed ? today : null),
            failedDay: passed ? null : today,
            failedIds: passed ? [] : failedIds,
          },
        },
        xp: prev.xp + (passed ? XP_EXAM_PASS : 0) + (firstPass ? BOSS_XP : 0),
        shells: prev.shells + (firstPass ? BOSS_SHELLS : 0),
        chaptersWon: passed ? { ...prev.chaptersWon, [chapterId]: true } : prev.chaptersWon,
        owned: firstPass && item && !prev.owned.includes(item) ? [...prev.owned, item] : prev.owned,
      };
    });
  }, [today]);

  // Lección terminada (solo cuenta si tuvo palabras nuevas o repasos que tocaban).
  // bonusXp: premio por práctica perfecta.
  const completeLesson = useCallback((bonusXp = 0) => {
    setState((prev) => {
      const next = bump(prev, today, { lessons: 1 });
      return { ...next, xp: next.xp + bonusXp };
    });
  }, [today]);

  // ----- Misiones -----
  const wk = weekKey(today);
  const dayCounters = state.stats.day.key === today ? state.stats.day : emptyCounters();
  const weekCounters = state.stats.week.key === wk ? state.stats.week : emptyCounters();
  const decorate = (list, counters, prefix) => list.map((q) => {
    const progress = progressOf(q, counters);
    const key = `${prefix}:${q.id}`;
    return { ...q, key, progress, done: progress >= q.target, claimed: !!state.claimed[key] };
  });
  const quests = {
    daily: decorate(dailyQuests(today, state.dailyGoal), dayCounters, `d:${today}`),
    weekly: decorate(WEEKLY, weekCounters, `w:${wk}`),
  };
  const chestKey = `chest:${wk}`;
  quests.chest = {
    key: chestKey,
    claimedCount: quests.weekly.filter((q) => q.claimed).length,
    ready: quests.weekly.every((q) => q.claimed) && !state.claimed[chestKey],
    opened: !!state.claimed[chestKey],
    reward: chestReward(state.owned),
  };
  quests.claimable = [...quests.daily, ...quests.weekly].filter((q) => q.done && !q.claimed).length + (quests.chest.ready ? 1 : 0);

  const claimQuest = useCallback((quest) => {
    setState((prev) => {
      if (prev.claimed[quest.key] || !quest.done) return prev;
      return { ...prev, claimed: { ...prev.claimed, [quest.key]: true }, xp: prev.xp + quest.xp, shells: prev.shells + quest.shells };
    });
  }, []);

  const openChest = useCallback(() => {
    setState((prev) => {
      if (prev.claimed[chestKey]) return prev;
      const reward = chestReward(prev.owned);
      return {
        ...prev,
        claimed: { ...prev.claimed, [chestKey]: true },
        owned: reward.item ? [...prev.owned, reward.item.id] : prev.owned,
        shells: prev.shells + (reward.shells || 0),
      };
    });
  }, [chestKey]);

  // ----- Axo -----
  const level = levelFromXp(state.xp);
  const topLevel = (s) => levelFromXp(Math.max(s.topXp || 0, s.xp)).level; // el más alto de sus cursos
  const buyItem = useCallback((id) => {
    setState((prev) => {
      const item = itemById(id);
      if (!item || item.unlock.type !== "shop" || prev.owned.includes(id) || prev.shells < item.unlock.price) return prev;
      return { ...prev, shells: prev.shells - item.unlock.price, owned: [...prev.owned, id] };
    });
  }, []);

  // Poner o quitar un accesorio (uno por zona; el disfraz reemplaza cabeza, pecho, abajo y cola).
  const toggleItem = useCallback((id) => {
    setState((prev) => {
      const item = itemById(id);
      if (!item || !isOwned(item, { owned: prev.owned, level: topLevel(prev) })) return prev;
      const acc = prev.axo.acc;
      const next = acc.includes(id) ? acc.filter((a) => a !== id) : equip(acc, id);
      return { ...prev, axo: { ...prev.axo, acc: next } };
    });
  }, []);

  const setMorph = useCallback((morph) => {
    setState((prev) => {
      const u = MORPH_UNLOCKS.find((m) => m.id === morph);
      if (!u || topLevel(prev) < u.level) return prev;
      return { ...prev, axo: { ...prev.axo, morph } };
    });
  }, []);

  const markTipSeen = useCallback((cat) => setState((prev) => (
    (prev.seenTips || []).includes(cat) ? prev : { ...prev, seenTips: [...(prev.seenTips || []), cat] }
  )), []);

  const setAxoName = useCallback((name) => {
    const clean = cleanAxoName(name);
    if (clean) setState((prev) => ({ ...prev, named: true, axo: { ...prev.axo, name: clean } }));
  }, []);

  const setDailyGoal = useCallback((n) => setState((prev) => ({ ...prev, dailyGoal: n })), []);

  const finishOnboarding = useCallback(({ goal, dailyGoal, name }) => {
    track("onboard", goal || "");
    setState((prev) => ({
      ...prev,
      onboarded: true,
      named: true,
      goal: goal ?? prev.goal,
      dailyGoal: dailyGoal ?? prev.dailyGoal,
      axo: cleanAxoName(name) ? { ...prev.axo, name: cleanAxoName(name) } : prev.axo,
    }));
  }, []);

  // ----- Retos por enlace -----
  // Historial contra un amigo (victorias, derrotas, empates de este jugador).
  // rival = jugador { n, u, m, a }; seed = última partida (para ver su batalla).
  const setRivalRecord = useCallback((rival, rec, seed) => {
    if (!rival?.n) return;
    setState((prev) => ({ ...prev, rivals: putRival(prev.rivals || {}, rival, { w: rec.w, l: rec.l, t: rec.t, seed }) }));
  }, []);
  // Guarda un reto terminado. sent = lo creó este jugador (para reconocer la respuesta del amigo).
  const recordChallenge = useCallback(({ seed, me, them, sent, rec, words }) => {
    setState((prev) => {
      const ch = { played: {}, sent: {}, reward: { day: null, count: 0 }, ...(prev.challenges || {}) };
      const key = String(seed);
      if (ch.played[key]) return prev; // cada reto se juega (y se premia) una sola vez
      prev = bump(prev, today, { challenges: 1 }); // misión "Juega 1 reto"
      const used = ch.reward.day === today ? ch.reward.count : 0;
      const rewarded = used < CHALLENGE_DAILY;
      return {
        ...prev,
        xp: prev.xp + (rewarded ? CHALLENGE_XP : 0),
        shells: prev.shells + (rewarded ? CHALLENGE_SHELLS : 0),
        challenges: {
          played: { ...ch.played, [key]: { me, them: them || null, rec: rec || null, words: words || null, at: Date.now() } },
          sent: sent ? { ...ch.sent, [key]: { at: Date.now(), ...(typeof sent === "object" ? sent : {}) } } : ch.sent,
          reward: { day: today, count: used + (rewarded ? 1 : 0) },
        },
      };
    });
  }, [today]);
  // Duelo en vivo terminado (key: una vez por partida). rival = jugador, o null contra Burbu (solo XP).
  // Las falladas que ya estaba estudiando vuelven a Repaso.
  const recordLive = useCallback(({ key, rival, won, missed }) => {
    setState((prev) => {
      const st = { wins: 0, losses: 0, ties: 0, streak: 0, best: 0, seen: {}, ...(prev.duelStats || {}) };
      if (st.seen[key]) return prev;
      const ch = { played: {}, sent: {}, reward: { day: null, count: 0 }, ...(prev.challenges || {}) };
      const used = ch.reward.day === today ? ch.reward.count : 0;
      const cards = { ...prev.cards };
      missed.forEach((id) => { if (cards[id] && cards[id].stage !== "new") cards[id] = demoteAfterExamFailure(cards[id]); });
      let next = bump({
        ...prev, cards, xp: prev.xp + (used < CHALLENGE_DAILY ? CHALLENGE_XP : 0),
        challenges: { ...ch, reward: { day: today, count: used + (used < CHALLENGE_DAILY ? 1 : 0) } },
      }, today, { challenges: 1 });
      if (!rival) return next;
      const streak = won ? st.streak + 1 : 0;
      next.duelStats = { ...st, wins: st.wins + (won ? 1 : 0), losses: st.losses + (won ? 0 : 1), streak, best: Math.max(st.best, streak), seen: { ...st.seen, [key]: won ? "win" : "loss" } };
      next.rivals = putRival(prev.rivals || {}, rival, addDuel(findRival(prev.rivals || {}, rival), won ? 1 : -1));
      if (won) next = bump({ ...next, shells: next.shells + 1, winAwards: { ...(prev.winAwards || {}), [key]: 1 } }, today, { wins: 1 });
      return next;
    });
  }, [today]);
  // Cuando llega la respuesta de un amigo a un reto propio, se guarda su resultado.
  const saveChallengeReply = useCallback((seed, them) => {
    setState((prev) => {
      const key = String(seed);
      const played = prev.challenges?.played?.[key];
      if (!played) return prev;
      // Si ya había llegado por el servidor, el historial del enlace ya lo cuenta: no se suma otra vez al ver la batalla.
      if (played.them) return played.pendingRec ? { ...prev, challenges: { ...prev.challenges, played: { ...prev.challenges.played, [key]: { ...played, pendingRec: null } } } } : prev;
      return { ...prev, challenges: { ...prev.challenges, played: { ...prev.challenges.played, [key]: { ...played, them, fresh: true } } } };
    });
  }, []);
  // Id del reto en el servidor (para reenviar el enlace con él).
  const setChallengeCloudId = useCallback((seed, id) => {
    setState((prev) => {
      const key = String(seed);
      const entry = prev.challenges?.sent?.[key];
      if (!entry || entry.cloud === id) return prev;
      return { ...prev, challenges: { ...prev.challenges, sent: { ...prev.challenges.sent, [key]: { ...entry, cloud: id } } } };
    });
  }, []);
  // A quién se le mandó directo a su app: 1 vs 1 (id = semilla) o de grupo (id del servidor; team = equipo).
  const markSentTo = useCallback((id, friend, team = null) => {
    setState((prev) => {
      if (prev.groups?.[id]) return { ...prev, groups: { ...prev.groups, [id]: { ...prev.groups[id], to: { ...(prev.groups[id].to || {}), [friend.u]: team || true } } } };
      const entry = prev.challenges?.sent?.[String(id)];
      if (!entry) return prev;
      return { ...prev, challenges: { ...prev.challenges, sent: { ...prev.challenges.sent, [String(id)]: { ...entry, rival: friend.name, to: { [friend.u]: true } } } } };
    });
  }, []);
  // Resultado de un amigo que llegó solo por el servidor: se guarda, suma al historial y se marca como nuevo.
  const receiveCloudReply = useCallback((seed, them) => {
    setState((prev) => {
      const key = String(seed);
      const played = prev.challenges?.played?.[key];
      if (!played?.me || played.them || !them) return prev;
      // El historial NO se actualiza todavía: así "Mis retos" no revela quién ganó hasta ver la batalla.
      return {
        ...prev,
        challenges: { ...prev.challenges, played: { ...prev.challenges.played, [key]: { ...played, them, fresh: true, pendingRec: true } } },
      };
    });
  }, []);
  // Resultado de un reto contra amigos (una vez por reto): "win" | "loss" | "tie" | "mid" (lugar intermedio).
  const recordOutcome = useCallback((key, outcome) => {
    setState((prev) => {
      const st = { wins: 0, losses: 0, ties: 0, streak: 0, best: 0, seen: {}, ...(prev.duelStats || {}) };
      if (st.seen[key]) return prev;
      const next = { ...st, seen: { ...st.seen, [key]: outcome } };
      if (outcome === "win") { next.wins += 1; next.streak += 1; next.best = Math.max(next.best, next.streak); }
      else if (outcome === "loss") { next.losses += 1; next.streak = 0; }
      else if (outcome === "tie") next.ties += 1;
      const base = { ...prev, duelStats: next };
      return outcome === "win" ? bump(base, today, { wins: 1 }) : base;
    });
  }, [today]);
  // Reto del día: se juega una vez al día; da XP una vez y cuenta para la misión "Juega 1 reto".
  // day = el día en que empezó a jugar (aunque termine pasada la medianoche).
  const recordDaily = useCallback((me, day = today) => {
    setState((prev) => {
      const T = teaches();
      if (prev.dailyDuels?.[T]?.day === day && prev.dailyDuels[T].me) return prev;
      const ds = prev.dailyStreak || { count: 0, lastDay: null };
      const count = ds.lastDay && daysBetween(ds.lastDay, day) === 1 ? ds.count + 1 : ds.lastDay === day ? ds.count : 1;
      const next = bump({ ...prev, xp: prev.xp + DAILY_XP, dailyDuels: { ...prev.dailyDuels, [T]: { day, me, sent: false } }, dailyWait: { ...(prev.dailyWait || {}), [waitKey(day, T)]: 1 }, dailyStreak: { count, lastDay: day } }, today, { challenges: 1 });
      return next;
    });
  }, [today]);
  const markDailySent = useCallback((day) => setState((prev) => {
    const d = prev.dailyDuels?.[teaches()];
    return d?.day === day ? { ...prev, dailyDuels: { ...prev.dailyDuels, [teaches()]: { ...d, sent: true } } } : prev;
  }), []);
  // Ya se supo el lugar final de un reto del día: deja de esperar y, si hubo premio, suma sus conchas (una sola vez).
  const settleDaily = useCallback((key, shells = 0) => setState((prev) => {
    const { [key]: was, ...dailyWait } = prev.dailyWait || {};
    if (!was) return prev;
    const id = `daily:${key}`, won = prev.winAwards || {}, pay = shells > 0 && won[id] === undefined;
    return { ...prev, dailyWait, ...(pay ? { shells: prev.shells + shells, winAwards: { ...won, [id]: shells } } : {}) };
  }), []);
  // Logros: guarda los nuevos y los deja listos para el aviso.
  const unlockBadges = useCallback((ids) => {
    setState((prev) => {
      const have = prev.badges || {};
      const fresh = [...new Set(ids)].filter((id) => !have[id]);
      if (!fresh.length) return prev;
      const add = Object.fromEntries(fresh.map((id) => [id, today]));
      return { ...prev, badges: { ...have, ...add }, badgeToast: [...(prev.badgeToast || []), ...fresh] };
    });
  }, [today]);
  // Los 15 jefes en equipo: por dónde va quien abre la sala, uno por dificultad. { c: jefe que sigue, n: peleas, ms, done: veces vencidos, best }
  const saveRaidRun = useCallback((lv, run) => setState((prev) => ({ ...prev, raidRuns: { ...(prev.raidRuns || {}), [lv]: run } })), []);
  const clearBadgeToast = useCallback(() => setState((prev) => ({ ...prev, badgeToast: [] })), []);
  const setBubbleSkin = useCallback((id) => setState((prev) => ({ ...prev, bubbleSkin: id })), []);

  // Premio por ganar un reto: 1 concha por cada jugador vencido (una sola vez por reto).
  const awardWin = useCallback((key, shells) => {
    setState((prev) => {
      const won = prev.winAwards || {};
      if (won[key] !== undefined || !(shells > 0)) return prev;
      return { ...prev, shells: prev.shells + shells, winAwards: { ...won, [key]: shells } };
    });
  }, []);

  // ----- Retos de grupo -----
  // known: solo actualiza los que este curso ya tiene (el servidor manda los de todos los cursos de la cuenta).
  const saveGroup = useCallback((id, info, known = false) => {
    setState((prev) => {
      if (known && !prev.groups?.[id]) return prev;
      const old = prev.groups?.[id] || {};
      return { ...prev, groups: { ...(prev.groups || {}), [id]: { seen: false, players: [], ...old, ...info } } };
    });
  }, []);
  const markGroupSeen = useCallback((id) => {
    setState((prev) => {
      const g = prev.groups?.[id];
      if (!g || g.seen) return prev;
      return { ...prev, groups: { ...prev.groups, [id]: { ...g, seen: true } } };
    });
  }, []);
  // Ya vio la batalla de un resultado nuevo.
  const markChallengeSeen = useCallback((seed) => {
    setState((prev) => {
      const key = String(seed);
      const played = prev.challenges?.played?.[key];
      if (!played?.fresh) return prev;
      const next = { ...prev, challenges: { ...prev.challenges, played: { ...prev.challenges.played, [key]: { ...played, fresh: false, pendingRec: null } } } };
      if (played.pendingRec && played.them) { // ahora sí: suma al historial con ese amigo
        // Se suma al historial de este momento (pueden llegar varios resultados del mismo amigo juntos).
        const rivals = prev.rivals || {};
        next.rivals = putRival(rivals, played.them, { ...addDuel(findRival(rivals, played.them), played.me.p - played.them.p), seed: Number(key) });
      }
      return next;
    });
  }, []);
  // Borrar un reto enviado que nadie contestó.
  const deleteChallenge = useCallback((seed) => {
    setState((prev) => {
      const key = String(seed);
      const sent = { ...(prev.challenges?.sent || {}) }, played = { ...(prev.challenges?.played || {}) };
      delete sent[key]; if (!played[key]?.them) delete played[key];
      return { ...prev, challenges: { ...prev.challenges, sent, played } };
    });
  }, []);

  const setPremium = useCallback((value) => setState((prev) => ({ ...prev, isPremium: value })), []);

  // ----- Copia en la cuenta -----
  // Lo que se sube: todo menos las tarjetas sin estudiar (se rellenan solas al restaurar).
  const exportSnapshot = useCallback(() => {
    const cards = {};
    Object.entries(state.cards).forEach(([id, c]) => { if (c.stage && c.stage !== "new") cards[id] = c; });
    return { v: 1, savedAt: Date.now(), ...state, cards, playerId: playerId() };
  }, [state]);
  // Reemplazar el progreso de este celular por el de la cuenta (todos sus cursos y su usuario).
  const importSnapshot = useCallback((data) => {
    const acc = unpackSnapshot(data);
    if (!acc) return false;
    storeCourses(acc, true);
    if (!acc.courses[lang]) { openCourse(acc); return true; }
    const { v, savedAt, playerId: _, ...rest } = acc.courses[lang]; // eslint-disable-line no-unused-vars
    setState(hydrate({ ...rest, ...acc.profile, onboarded: true }));
    return true;
  }, []);

  // Borra lo aprendido en este curso; el usuario (nombre, Axo, amigos, conchas) se queda.
  const resetProgress = useCallback(() => {
    clearProgress();
    setState((prev) => ({ ...emptyState(), ...pickShared(prev), cards: withAllCards({}) }));
  }, []);

  // ----- Amigos -----
  // Agregar (o confirmar) un amigo: entra a "rivals" con su historial, si ya habían jugado.
  const addFriend = useCallback((p, sure = false) => {
    if (!p?.u) return;
    setState((prev) => {
      const old = findRival(prev.rivals || {}, p) || {};
      return { ...prev, rivals: putRival(prev.rivals || {}, p, { w: old.w || 0, l: old.l || 0, t: old.t || 0, friend: sure ? "ok" : old.friend || "link" }) };
    });
  }, []);
  // Quitar un amigo: el historial de sus duelos se conserva; si nunca jugaron, desaparece.
  const dropFriend = useCallback((p) => {
    setState((prev) => {
      const rivals = { ...(prev.rivals || {}) }, key = rivalKey(rivals, p), r = rivals[key];
      if (!r) return prev;
      if (r.w + r.l + r.t > 0) { const { friend, s, ...rest } = r; rivals[key] = rest; } else delete rivals[key]; // eslint-disable-line no-unused-vars
      return { ...prev, rivals };
    });
  }, []);
  // Lista del servidor: entran los nuevos, se actualizan nombre y Axo, y salen los que me quitaron
  // (solo si la lista es de la misma cuenta de antes; con otra cuenta se vuelven a mandar, ver App).
  const syncFriends = useCallback((list, owner) => {
    setState((prev) => {
      let rivals = prev.rivals || {};
      list.forEach((p) => {
        const old = findRival(rivals, p) || {};
        if (old.friend === "ok" && old.name === p.n && old.m === p.m && String(old.a) === String(p.a) && JSON.stringify(old.s || null) === JSON.stringify(p.s || null)) return;
        const at = old.at;
        rivals = putRival(rivals, p, { w: old.w || 0, l: old.l || 0, t: old.t || 0, friend: "ok", s: p.s || old.s });
        if (at) rivals[`#${p.u}`].at = at;
      });
      const codes = new Set(list.map((p) => p.u));
      const next = {};
      Object.entries(rivals).forEach(([k, r]) => {
        if (r.friend !== "ok" || codes.has(r.u)) { next[k] = r; return; }
        if (prev.friendsOf !== owner) { next[k] = { ...r, friend: "link" }; return; }
        const { friend, s, ...rest } = r; // eslint-disable-line no-unused-vars
        if (r.w + r.l + r.t > 0) next[k] = rest;
      });
      return { ...prev, rivals: next, friendsOf: owner };
    });
  }, []);

  // Valores derivados para hoy.
  const streak = state.streak.lastDay && daysBetween(state.streak.lastDay, today) <= 1 ? state.streak.count : 0;
  const todayCount = state.daily.day === today ? state.daily.count : 0;
  const wordOfDay = useMemo(() => FREE_WORDS[((dayNumber(today) % FREE_WORDS.length) + FREE_WORDS.length) % FREE_WORDS.length], [today]);

  return {
    cards: state.cards,
    isPremium: state.isPremium,
    dailyGoal: state.dailyGoal,
    onboarded: state.onboarded,
    goal: state.goal,
    today,
    streak,
    streakRaw: state.streak,
    todayCount,
    wordOfDay,
    xp: state.xp,
    level,
    axoLevel: topLevel(state),
    named: state.named,
    friendsOf: state.friendsOf,
    chaptersWon: Object.fromEntries(Object.keys(state.chaptersWon || {}).map((id) => [id, { passed: true }])),
    addFriend,
    dropFriend,
    syncFriends,
    shells: state.shells,
    examResults: state.examResults,
    chapterExams: state.chapterExams || {},
    seenTips: state.seenTips || [],
    markTipSeen,
    axo: state.axo,
    owned: state.owned,
    quests,
    markCorrect,
    completeLesson,
    claimQuest,
    openChest,
    buyItem,
    toggleItem,
    setMorph,
    setAxoName,
    setDailyGoal,
    finishOnboarding,
    recordExam,
    recordChapterExam,
    markExamFailure,
    setPremium,
    resetProgress,
    exportSnapshot,
    importSnapshot,
    rivals: state.rivals || {},
    setRivalRecord,
    challenges: { played: {}, sent: {}, ...(state.challenges || {}) },
    challengeRewardsLeft: Math.max(0, CHALLENGE_DAILY - (state.challenges?.reward?.day === today ? state.challenges.reward.count : 0)),
    recordChallenge,
    recordLive,
    saveChallengeReply,
    markChallengeSeen,
    groups: state.groups || {},
    winAwards: state.winAwards || {},
    duelStats: { wins: 0, losses: 0, ties: 0, streak: 0, best: 0, seen: {}, ...(state.duelStats || {}) },
    recordOutcome,
    bubbleSkin: state.bubbleSkin || "classic",
    setBubbleSkin,
    daily: state.dailyDuels?.[teaches()]?.day === today ? state.dailyDuels[teaches()] : { day: today, me: null, sent: false },
    dailyStreak: (() => { const d = state.dailyStreak || { count: 0, lastDay: null }; return d.lastDay && daysBetween(d.lastDay, today) <= 1 ? d.count : 0; })(),
    badges: state.badges || {},
    raidRuns: state.raidRuns || {},
    saveRaidRun,
    badgeToast: state.badgeToast || [],
    unlockBadges,
    clearBadgeToast,
    recordDaily,
    dailyWait: state.dailyWait || {},
    dailyDuels: state.dailyDuels || {},
    settleDaily,
    markDailySent,
    awardWin,
    saveGroup,
    markGroupSeen,
    setChallengeCloudId,
    markSentTo,
    receiveCloudReply,
    deleteChallenge,
  };
}
