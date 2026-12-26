// Un solo usuario por persona: esto es igual en todos los cursos (nombre, Axo, conchas, amigos, retos, récord).
// Lo que se aprende (cartas, XP, regiones, racha, misiones) sigue siendo de cada curso.
import { putRival } from "./player";

export const SHARED = ["named", "axo", "owned", "shells", "isPremium", "topXp", "chaptersWon", "rivals", "friendsOf", "duelStats", "winAwards", "bubbleSkin",
  "badges", "dailyDuel", "dailyDuels", "dailyStreak", "challenges", "groups", "raidRuns", "dailyWait"];
export const pickShared = (s) => {
  const out = Object.fromEntries(SHARED.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]));
  out.topXp = Math.max(s.topXp || 0, s.xp || 0); // el nivel más alto de sus cursos: abre colores, accesorios y trucos de Axo
  return out;
};
export const dropShared = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => !SHARED.includes(k)));

const wonIn = (s) => Object.entries(s.chapterExams || {}).filter(([, r]) => r?.passed).map(([id]) => [id, true]);
export const chaptersWonOf = (s) => ({ ...(s.chaptersWon || {}), ...Object.fromEntries(wonIn(s)) });

// Antes cada curso tenía su propio usuario: se juntan sin perder nada. Manda el Axo del curso con más avance;
// se suman conchas, historial y récord, y se unen accesorios, logros y retos.
export function mergeProfiles(list) {
  const all = list.filter(Boolean).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  if (!all.length) return null;
  const main = all[0];
  const sum = (f) => all.reduce((n, s) => n + (f(s) || 0), 0);
  const join = (f) => Object.assign({}, ...[...all].reverse().map((s) => f(s) || {}));
  const latest = (f, day) => all.map(f).filter((x) => x?.[day]).sort((a, b) => (a[day] < b[day] ? 1 : -1))[0];
  const named = all.find((s) => s.axo?.name && s.axo.name !== "Axo");
  let rivals = {};
  all.flatMap((s) => Object.values(s.rivals || {})).sort((a, b) => (a.at || 0) - (b.at || 0)).forEach((r) => {
    const p = { n: r.name, m: r.m, a: r.a, u: r.u };
    const next = putRival(rivals, p, {});
    const key = Object.keys(next).find((k) => next[k] !== rivals[k]);
    const old = next[key];
    next[key] = { ...old, w: (old.w || 0) + (r.w || 0), l: (old.l || 0) + (r.l || 0), t: (old.t || 0) + (r.t || 0), seed: r.seed ?? old.seed, was: old.was || r.was, at: r.at || 0 };
    rivals = next;
  });
  const recent = [...all].sort((a, b) => Object.keys(b.duelStats?.seen || {}).length - Object.keys(a.duelStats?.seen || {}).length)[0].duelStats || {};
  return {
    named: all.some((s) => s.onboarded !== false),
    axo: { ...(main.axo || {}), name: (named || main).axo?.name || "Axo" },
    owned: [...new Set(all.flatMap((s) => s.owned || []))],
    shells: sum((s) => s.shells),
    isPremium: all.some((s) => s.isPremium),
    topXp: Math.max(...all.map((s) => Math.max(s.topXp || 0, s.xp || 0))),
    chaptersWon: join(chaptersWonOf),
    rivals,
    duelStats: {
      wins: sum((s) => s.duelStats?.wins), losses: sum((s) => s.duelStats?.losses), ties: sum((s) => s.duelStats?.ties),
      streak: recent.streak || 0, best: Math.max(...all.map((s) => s.duelStats?.best || 0)), seen: join((s) => s.duelStats?.seen),
    },
    winAwards: join((s) => s.winAwards),
    bubbleSkin: all.map((s) => s.bubbleSkin).find((b) => b && b !== "classic") || "classic",
    badges: join((s) => s.badges),
    dailyDuel: latest((s) => s.dailyDuel || (s.daily?.me ? { day: s.daily.day, me: s.daily.me, sent: !!s.daily.sent } : null), "day") || { day: null, me: null, sent: false },
    dailyDuels: join((s) => s.dailyDuels),
    dailyStreak: latest((s) => s.dailyStreak, "lastDay") || { count: 0, lastDay: null },
    challenges: { played: join((s) => s.challenges?.played), sent: join((s) => s.challenges?.sent), reward: latest((s) => s.challenges?.reward, "day") || { day: null, count: 0 } },
    groups: join((s) => s.groups),
    raidRuns: join((s) => s.raidRuns),
    ...(all.some((s) => s.dailyWait) ? { dailyWait: join((s) => s.dailyWait) } : {}), // si nadie la tenía, hydrate la arma con los retos ya jugados
  };
}
