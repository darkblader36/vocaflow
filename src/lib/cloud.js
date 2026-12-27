// Servidor (Supabase) sin librerías: fetch directo a su API.
// - Cuenta anónima automática por dispositivo/navegador (sin registro).
// - Retos: crear, mandar resultado y leer "mis retos" (funciones de supabase/schema.sql).
// Si algo falla (sin internet, servidor dormido), la app sigue funcionando solo con enlaces.

import { packSnapshot } from "./storage";
import { adoptPlayerId } from "./player";

export const CLOUD_URL = "https://itwqkerlkqetjrkxyycj.supabase.co";
// Clave pública ("publishable"/anon) del proyecto: es segura en la app porque las tablas están cerradas
// y solo se pueden llamar las funciones de los retos con sesión. NUNCA poner aquí la clave "secret"/service_role.
export const CLOUD_KEY = "sb_publishable_goj5gU8vJ9wh0oZxqrgslQ_bgXyNrgD";

const SESSION_KEY = "vocaflow.cloud.v1";
const TIMEOUT_MS = 7000;
export const cloudEnabled = () => !!CLOUD_KEY;

function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
}
function saveSession(s) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) { /* nada */ }
}

async function call(path, { method = "POST", body, token } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${CLOUD_URL}${path}`, {
      method,
      signal: ctrl.signal,
      headers: { apikey: CLOUD_KEY, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error(data?.msg || data?.message || data?.error_description || `HTTP ${res.status}`);
      err.code = data?.error_code || data?.code || res.status;
      err.status = res.status;
      throw err;
    }
    return data;
  } finally { clearTimeout(t); }
}

// is_anonymous: cuenta automática (sin correo ni Google/Apple). email/provider: con qué se guardó la cuenta.
function fromAuth(d, prev) {
  const u = d.user || {};
  return {
    access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000,
    user_id: u.id || prev?.user_id, is_anonymous: u.is_anonymous ?? prev?.is_anonymous ?? true,
    email: u.email || prev?.email || null, provider: (u.app_metadata?.providers || []).find((p) => p === "google" || p === "apple") || u.app_metadata?.provider || prev?.provider || null,
  };
}

// Sesión válida: la guardada, la renovada o una cuenta anónima nueva.
let pending = null;
async function session() {
  if (!cloudEnabled()) return null;
  const s = loadSession();
  if (s?.access_token && s.expires_at - 60000 > Date.now()) return s;
  if (pending) return pending;
  pending = (async () => {
    try {
      if (s?.refresh_token) {
        try {
          const d = await call("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: s.refresh_token } });
          const ns = fromAuth(d, s); saveSession(ns); return ns;
        } catch (e) {
          // Una cuenta guardada NUNCA se cambia por una anónima: sin internet se reintenta luego;
          // si el servidor dice que la sesión ya no vale, hay que volver a entrar (Perfil → Entrar).
          if (s.is_anonymous === false) {
            if (e.status === 400 || e.status === 401) { saveSession({ ...s, access_token: null, expired: true }); }
            return null;
          }
          // Tampoco se pierde una cuenta automática (y sus retos) por un corte de internet: solo si el servidor ya no la acepta.
          if (![400, 401, 403, 404].includes(e.status)) return null;
        }
      }
      const d = await call("/auth/v1/signup", { body: {} }); // cuenta anónima
      const ns = fromAuth(d); saveSession(ns); return ns;
    } catch (e) {
      console.warn("cloud: sin sesión", e.message);
      return null;
    } finally { pending = null; }
  })();
  return pending;
}

async function rpc(name, args = {}) {
  const s = await session();
  if (!s) return null;
  try { return await call(`/rest/v1/rpc/${name}`, { body: args, token: s.access_token }); } catch (e) {
    console.warn(`cloud: ${name}`, e.message);
    return null;
  }
}

// ----- Retos -----
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isCloudId = (id) => typeof id === "string" && UUID.test(id);

// Devuelve el id del reto en el servidor (va dentro del enlace) o null.
export async function cloudCreateChallenge({ seed, words, result, phrase, tally }) {
  const id = await rpc("create_challenge", { p_seed: seed, p_words: words, p_result: result, p_phrase: phrase || null, p_tally: tally || null });
  return isCloudId(id) ? id : null;
}

// Mi resultado en el reto de alguien más. Queda anotado en el teléfono hasta que el servidor conteste: si falla el internet
// (o se cierra la app), se manda solo después. info: datos del reto de grupo, para mostrarlo en Retos cuando por fin llegue.
// El servidor cuenta un solo resultado por persona, así que mandarlo dos veces no hace daño.
const OUTBOX = "vocaflow.outbox.v1", OUTBOX_MS = 5 * 864e5;
const readBox = () => { try { return JSON.parse(localStorage.getItem(OUTBOX)) || {}; } catch (e) { return {}; } };
const setBox = (id, v) => { const b = readBox(); if (v) b[id] = v; else delete b[id]; try { localStorage.setItem(OUTBOX, JSON.stringify(b)); } catch (e) { /* sin espacio */ } };
export async function cloudSubmitResult(id, result, phrase, info) {
  if (!isCloudId(id)) return false;
  const args = { p_id: id, p_result: result, p_phrase: phrase || null };
  setBox(id, { args, info: info || null, at: Date.now() });
  let ok = await rpc("submit_result", args);
  if (ok === null) { await new Promise((r) => setTimeout(r, 1500)); ok = await rpc("submit_result", args); }
  if (ok !== null) setBox(id, null); // contestó: contado, o ya no cabía
  return ok === true;
}
// Manda lo que se quedó pendiente. Devuelve los que sí llegaron: [{ id, info }].
export async function cloudFlushResults() {
  const sent = [];
  for (const [id, x] of Object.entries(readBox())) {
    if (!isCloudId(id) || !x?.args || !(Date.now() - x.at < OUTBOX_MS)) { setBox(id, null); continue; }
    const ok = await rpc("submit_result", x.args);
    if (ok === null) break; // sigue sin internet
    setBox(id, null);
    if (ok === true) sent.push({ id, info: x.info });
  }
  return sent;
}

// Mis retos en el servidor: [{ id, seed, words, mine, results: [{ player_is_me, result, phrase }] }] o null.
export async function cloudMyChallenges() {
  const rows = await rpc("my_challenges");
  return Array.isArray(rows) ? rows : null;
}

// Lugares ocupados en un reto de grupo (sin puntos): { kind, a, b, total, mine, expired } o null
// (null también si el servidor aún no tiene esta función: entonces no se avisa y se juega normal).
export async function cloudGroupSlots(id) {
  if (!isCloudId(id)) return null;
  const r = await rpc("group_slots", { p_id: id });
  return r && typeof r === "object" && !Array.isArray(r) ? r : null;
}

// ----- Cuenta: guardar mi progreso -----
// Qué formas de entrar están activadas en el servidor (se encienden cuando el dueño las configura en Supabase).
// Google y Apple se encienden solos: la app pregunta al servidor cuáles activó el dueño. El correo se enciende aquí
// a mano (Supabase lo trae activado de fábrica, pero le falta el SMTP propio).
export const AUTH_METHODS = { email: false, google: false, apple: false };
const METHODS_KEY = "vocaflow.authmethods.v1";
try { const m = JSON.parse(localStorage.getItem(METHODS_KEY) || "{}"); AUTH_METHODS.google = !!m.google; AUTH_METHODS.apple = !!m.apple; } catch (e) { /* nada */ }
export async function loadAuthMethods() { // true si algo cambió
  if (!cloudEnabled()) return false;
  try {
    const { external: x } = await call("/auth/v1/settings", { method: "GET" });
    const next = { google: !!x.google, apple: !!x.apple };
    const changed = next.google !== AUTH_METHODS.google || next.apple !== AUTH_METHODS.apple;
    Object.assign(AUTH_METHODS, next);
    localStorage.setItem(METHODS_KEY, JSON.stringify(next));
    return changed;
  } catch (e) { return false; }
}
export const SITE_URL = "https://darkblader36.github.io/vocaflow/";

export function accountInfo() {
  const s = loadSession();
  if (!s) return { saved: false };
  return { saved: s.is_anonymous === false, email: s.email, provider: s.provider, expired: !!s.expired };
}

// Guardar la cuenta automática con un correo: Supabase manda un código de 6 dígitos al correo.
// Si ese correo ya tiene cuenta (de otro celular), se usa "entrar" en su lugar.
export async function startEmailSave(email) {
  const s = await session();
  if (!s) throw Object.assign(new Error("Sin internet"), { code: "offline" });
  try { await call("/auth/v1/user", { method: "PUT", body: { email }, token: s.access_token }); return "save"; } catch (e) {
    if (e.code === "email_exists" || /already|registered|exists/i.test(e.message)) { await startEmailLogin(email); return "login"; }
    throw e;
  }
}
export async function verifyEmailSave(email, token) {
  // Según la plantilla que mande Supabase, el código es de "cambio de correo" o de "correo".
  let d;
  try { d = await call("/auth/v1/verify", { body: { type: "email_change", email, token } }); }
  catch (e) { d = await call("/auth/v1/verify", { body: { type: "email", email, token } }); }
  const prev = loadSession();
  const ns = d?.access_token ? fromAuth(d, prev) : { ...prev };
  saveSession({ ...ns, is_anonymous: false, email });
  return accountInfo();
}
// Entrar con un correo que ya tiene cuenta (otro celular, o Safari vs. la app instalada).
export async function startEmailLogin(email) {
  await call("/auth/v1/otp", { body: { email, create_user: false } });
}
export async function verifyEmailLogin(email, token) {
  const d = await call("/auth/v1/verify", { body: { type: "email", email, token } });
  saveSession({ ...fromAuth(d), is_anonymous: false });
  return accountInfo();
}

// Google / Apple: se abre su pantalla y regresan a la app con la sesión en la dirección (#access_token=...).
// Con la cuenta automática se "vincula" (mismo usuario, no se pierde nada); sin sesión, se entra.
const LINKING_KEY = "vocaflow.linking.v1";
export async function startOAuth(provider, link = true) {
  const redirect = encodeURIComponent(SITE_URL);
  const s = link ? await session() : null;
  if (s && s.is_anonymous !== false) {
    const d = await call(`/auth/v1/user/identities/authorize?provider=${provider}&redirect_to=${redirect}&skip_http_redirect=true`, { method: "GET", token: s.access_token });
    if (!d?.url) throw new Error("oauth sin url");
    try { sessionStorage.setItem(LINKING_KEY, provider); } catch (e) { /* nada */ }
    window.location.href = d.url;
    return;
  }
  window.location.href = `${CLOUD_URL}/auth/v1/authorize?provider=${provider}&redirect_to=${redirect}`;
}
// Al volver de Google/Apple: guarda la sesión que viene en la dirección y la limpia. Devuelve "ok", "error" o null (no venía de ahí).
export async function finishOAuthFromUrl() {
  const h = window.location.hash || "";
  const q = new URLSearchParams(h.slice(1));
  const failed = [q, new URLSearchParams(window.location.search)].find((x) => x.get("error") || x.get("error_code"));
  let linking = null;
  try { linking = sessionStorage.getItem(LINKING_KEY); sessionStorage.removeItem(LINKING_KEY); } catch (e) { /* nada */ }
  if (failed) {
    window.history.replaceState(null, "", window.location.pathname);
    // Esa cuenta de Google/Apple ya guardó progreso (en otro celular): en vez de vincular, se entra a ella.
    const why = `${failed.get("error_code")} ${failed.get("error_description")}`;
    if (linking && /identity_already_exists|already linked/i.test(why)) { await startOAuth(linking, false); return null; }
    return failed.get("error") === "access_denied" ? null : "error";
  }
  if (!h.includes("access_token=")) return null;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  const access = q.get("access_token");
  try {
    const u = await call("/auth/v1/user", { method: "GET", token: access });
    saveSession(fromAuth({ access_token: access, refresh_token: q.get("refresh_token"), expires_in: Number(q.get("expires_in")) || 3600, user: u }));
    return "ok";
  } catch (e) { console.warn("cloud: oauth", e.message); return "error"; }
}

// Cerrar sesión en este celular: vuelve a una cuenta automática nueva (el progreso guardado queda en la cuenta).
export function signOutHere() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* nada */ }
}

// ----- Copia del progreso -----
export async function cloudSaveProgress(data) {
  const s = await session();
  if (!s || s.is_anonymous !== false) return null; // solo cuentas guardadas
  return rpc("save_progress", { p_data: packSnapshot(data) });
}
export async function cloudLoadProgress() {
  const s = await session();
  if (!s || s.is_anonymous !== false) throw Object.assign(new Error("offline"), { code: "offline" });
  // Con error (sin internet) se avisa: nunca se confunde con "la cuenta no tiene copia", que haría subir la de este celular.
  const r = await call("/rest/v1/rpc/load_progress", { body: {}, token: s.access_token });
  adoptPlayerId(r?.data?.playerId); // una cuenta = un número de jugador, en todos sus celulares
  return r;
}

// ----- Reto del día -----
// Una tabla por idioma que se aprende (supabase/008). Sin ese cambio en el servidor solo hay tabla de inglés.
const dailyRpc = async (name, args, t) => (await rpc(name, { ...args, p_lang: t })) ?? (t === "en" ? rpc(name, args) : null);
export async function cloudDailySubmit(day, result, t) {
  return (await dailyRpc("submit_daily", { p_day: day, p_result: result }, t)) === true;
}
// { total, rank, top: [{ r: jugador, me }] } o null (sin internet o sin la función en el servidor).
export async function cloudDailyBoard(day, t) {
  const r = await dailyRpc("daily_board", { p_day: day }, t);
  return r && typeof r === "object" && Array.isArray(r.top) ? r : null;
}

// ----- Retos directos a un amigo (supabase/007_retos_directos.sql) -----
// "sent" | "not_friends" | "gone" | "full" | null (sin internet o sin la función: queda el enlace).
export const cloudChallengeSend = (id, code, { l, tm, x } = {}) => rpc("challenge_send", { p_id: id, p_code: code, p_lang: l || null, p_team: tm || null, p_phrase: x || null });
export const cloudChallengeInbox = () => rpc("challenge_inbox");
export const cloudChallengeDecline = (id) => rpc("challenge_decline", { p_id: id });

// ----- Amigos (supabase/006_amigos.sql) -----
// Mi tarjeta se guarda en el servidor y regresa { friends: [jugador], requests: [{ id, p }], sent: [{ id, p }] },
// o null (sin internet o si el servidor aún no tiene estas funciones: entonces solo se agregan con enlace).
export async function cloudFriendSync(me) {
  const s = await session();
  const r = s && await rpc("friend_sync", { p_me: me });
  return r && Array.isArray(r.friends) ? { ...r, owner: s.user_id } : null;
}
export const cloudFriendFind = (name, digits) => rpc("friend_find", { p_name: name, p_digits: digits }); // [{ id, p }] o null
export const cloudFriendRequest = (id) => rpc("friend_request", { p_id: id }); // "sent" | "friends" | "full" | null
export const cloudFriendByCode = (code) => rpc("friend_by_code", { p_code: code }); // "friends" | "unknown" | "full" | null
export const cloudFriendAnswer = (id, ok) => rpc("friend_answer", { p_id: id, p_ok: ok });
export const cloudFriendRemove = (code) => rpc("friend_remove", { p_code: code });

// ----- Medición anónima (supabase/009_medicion.sql) -----
export const cloudTrack = (id, rows) => rpc("track", { p_id: id, p_rows: rows });
export const cloudIsStatsOwner = () => rpc("is_stats_owner"); // true solo en la cuenta del dueño
export const cloudStatsReport = (me) => rpc("stats_report", { p_me: me });
