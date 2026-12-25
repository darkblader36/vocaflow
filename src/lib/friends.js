// Amigos: enlace de invitación (?amigo=...) y lista del servidor.
import { cleanPlayerData, skinDef, BADGES, CHAPTER_SKIN_IDS } from "./challenge";
import { otherCourses } from "./storage";
import { daysBetween } from "./dates";
import { cloudFriendSync, cloudFriendByCode, isCloudId } from "./cloud";
import { playerId, myTag, cleanAxoName } from "./player";
import { $t, lang, LANGS } from "./i18n";

const toB64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const FULL = /^\d{4}-/;
export const myCard = (axo) => ({ n: axo.name, m: axo.morph, a: axo.acc, u: playerId() });

export function friendUrl(axo) {
  return `${window.location.origin}${window.location.pathname}?amigo=${toB64(JSON.stringify(myCard(axo)))}`;
}
export const friendText = (axo) => $t("🫧 Agrégame en VocaFlow: soy {0}. ¡Vamos a retarnos!", `${axo.name}${myTag()}`);

export const friendList = (store) => Object.values(store.rivals).filter((r) => r.friend).sort((a, b) => a.name.localeCompare(b.name));

// ----- Resumen del avance que ven los amigos (perfil) -----
// { c: [[curso, xp, palabras, dominadas]], k: racha, kd: último día de esa racha, w/l/t: duelos, bs: mejor racha, b: burbuja, g: logros, ch: jefes vencidos }
export function myStats(store) {
  const count = (cards, f) => Object.values(cards || {}).filter(f).length;
  const others = otherCourses();
  const c = Object.entries({ ...others, [lang]: { xp: store.xp, cards: store.cards } })
    .map(([l, p]) => [l, p.xp || 0, count(p.cards, (x) => x.stage && x.stage !== "new"), count(p.cards, (x) => x.stage === "mastered")])
    .filter(([l, xp, words]) => l === lang || xp > 0 || words > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const streaks = [store.streakRaw, ...Object.values(others).map((p) => p.streak)].filter((s) => s?.lastDay && daysBetween(s.lastDay, store.today) <= 1);
  const best = streaks.sort((a, b) => b.count - a.count)[0];
  const d = store.duelStats;
  return { c, k: best?.count || 0, kd: best?.lastDay || null, w: d.wins, l: d.losses, t: d.ties, bs: d.best, b: store.bubbleSkin,
    g: Object.keys(store.badges), ch: Object.keys(store.chaptersWon).length };
}
const num = (x, max = 1e7) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
export function cleanStats(s) {
  if (!s || typeof s !== "object") return null;
  return {
    c: (Array.isArray(s.c) ? s.c : []).filter((x) => Array.isArray(x) && typeof x[0] === "string" && Object.hasOwn(LANGS, x[0])).slice(0, 8).map((x) => [x[0], num(x[1]), num(x[2], 9999), num(x[3], 9999)]),
    k: num(s.k, 99999), kd: /^\d{4}-\d{2}-\d{2}$/.test(s.kd) ? s.kd : null,
    w: num(s.w, 99999), l: num(s.l, 99999), t: num(s.t, 99999), bs: num(s.bs, 99999), b: skinDef(s.b, true) ? s.b : "classic",
    g: (Array.isArray(s.g) ? s.g : []).filter((id) => BADGES.some((b) => b.id === id)).slice(0, 30), ch: num(s.ch, CHAPTER_SKIN_IDS.length),
  };
}

// Quién me invita (o null). Se guarda hasta contestar: alguien nuevo primero pasa por la bienvenida.
const PENDING = "vocaflow.invite.v1";
export function readFriendInvite() {
  try {
    const code = new URLSearchParams(window.location.search).get("amigo");
    if (code) {
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      localStorage.setItem(PENDING, fromB64(code));
    }
    const p = cleanPlayerData(JSON.parse(localStorage.getItem(PENDING) || "null"));
    if (p && FULL.test(p.u || "") && p.u !== playerId()) return p;
  } catch (e) { /* enlace mal formado */ }
  clearFriendInvite();
  return null;
}
export function clearFriendInvite() { try { localStorage.removeItem(PENDING); } catch (e) { /* nada */ } }

// "Axozer#4358" → { name, digits } o null.
export function parseTag(text) {
  const m = /^(.+?)\s*[#＃]\s*(\d{4})$/.exec(String(text || "").normalize("NFKC").trim());
  const name = m && cleanAxoName(m[1]);
  return name ? { name, digits: m[2] } : null;
}

const cleanRows = (rows) => (Array.isArray(rows) ? rows : []).map((r) => ({ id: r?.id, p: cleanPlayerData(r?.p) })).filter((r) => isCloudId(r.id) && r.p);
export { cleanRows };

// Sincroniza con el servidor. Los agregados con enlace que el servidor aún no conoce se le mandan.
// Devuelve { requests, sent } o null (sin internet o sin las funciones de amigos).
export async function syncFriends(store) {
  const me = { ...myCard(store.axo), s: myStats(store) };
  let r = await cloudFriendSync(me);
  if (!r) return null;
  const have = new Set(r.friends.map((f) => f?.u));
  const sameOwner = store.friendsOf === r.owner;
  const missing = Object.values(store.rivals).filter((x) => FULL.test(x.u || "") && !have.has(x.u) && (x.friend === "link" || (x.friend === "ok" && !sameOwner)));
  if (missing.length) {
    const done = await Promise.all(missing.slice(0, 20).map((x) => cloudFriendByCode(x.u)));
    if (done.includes("friends")) r = (await cloudFriendSync(me)) || r;
  }
  store.syncFriends(r.friends.map((f) => { const p = cleanPlayerData(f); return p && { ...p, s: cleanStats(f.s) }; }).filter((p) => p && FULL.test(p.u || "")), r.owner);
  return { requests: cleanRows(r.requests), sent: cleanRows(r.sent) };
}
