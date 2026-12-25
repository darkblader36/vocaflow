// Amigos: enlace de invitación (?amigo=...) y lista del servidor.
import { cleanPlayerData } from "./challenge";
import { cloudFriendSync, cloudFriendByCode, isCloudId } from "./cloud";
import { playerId, myTag, cleanAxoName } from "./player";
import { $t } from "./i18n";

const toB64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const FULL = /^\d{4}-/;
export const myCard = (axo) => ({ n: axo.name, m: axo.morph, a: axo.acc, u: playerId() });

export function friendUrl(axo) {
  return `${window.location.origin}${window.location.pathname}?amigo=${toB64(JSON.stringify(myCard(axo)))}`;
}
export const friendText = (axo) => $t("🫧 Agrégame en VocaFlow: soy {0}. ¡Vamos a retarnos!", `${axo.name}${myTag()}`);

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
  let r = await cloudFriendSync(myCard(store.axo));
  if (!r) return null;
  const have = new Set(r.friends.map((f) => f?.u));
  const sameOwner = store.friendsOf === r.owner;
  const missing = Object.values(store.rivals).filter((x) => FULL.test(x.u || "") && !have.has(x.u) && (x.friend === "link" || (x.friend === "ok" && !sameOwner)));
  if (missing.length) {
    const done = await Promise.all(missing.slice(0, 20).map((x) => cloudFriendByCode(x.u)));
    if (done.includes("friends")) r = (await cloudFriendSync(myCard(store.axo))) || r;
  }
  store.syncFriends(r.friends.map(cleanPlayerData).filter((p) => p && FULL.test(p.u || "")), r.owner);
  return { requests: cleanRows(r.requests), sent: cleanRows(r.sent) };
}
