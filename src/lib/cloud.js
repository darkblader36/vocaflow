// Servidor (Supabase) sin librerías: fetch directo a su API.
// - Cuenta anónima automática por dispositivo/navegador (sin registro).
// - Retos: crear, mandar resultado y leer "mis retos" (funciones de supabase/schema.sql).
// Si algo falla (sin internet, servidor dormido), la app sigue funcionando solo con enlaces.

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
    if (!res.ok) throw new Error(data?.message || data?.msg || `HTTP ${res.status}`);
    return data;
  } finally { clearTimeout(t); }
}

function fromAuth(d) {
  return { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000, user_id: d.user?.id };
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
          const ns = fromAuth(d); saveSession(ns); return ns;
        } catch (e) { /* sesión vieja inválida: se crea otra */ }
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

export async function cloudSubmitResult(id, result, phrase) {
  if (!isCloudId(id)) return false;
  return (await rpc("submit_result", { p_id: id, p_result: result, p_phrase: phrase || null })) === true;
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
