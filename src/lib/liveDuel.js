// Duelo de burbujas en vivo (1 vs 1): cada acierto lanza una burbuja y le quita 1 de vida al rival.
// Cada quien contesta sus propias palabras (las que ya estudió), así un principiante puede jugar contra alguien avanzado.
import { WORDS, FREE_WORDS, wordsInCategory } from "../data/words";
import { REGIONS } from "../data/regions";
import { buildQuestions, cleanPlayerData, newSeed } from "./challenge";
import { playerId } from "./player";
import { joinChannel, sendTo } from "./live";
import { cleanKicks, cleanAnswers, cleanPool } from "./penalty";
import { cleanPuck, QUESTIONS } from "./puck";
import { $t } from "./i18n";
import { useEffect, useRef, useState } from "react";

export const LIFE = 15; // aciertos para ganar: ~1 minuto (40 s entre rápidos, 90 s entre principiantes)
const BOSS_NEW = 40, BOSS_OLD = 8; // palabras del capítulo del jefe · repaso de los demás capítulos
export const WRONG_MS = 1500; // al fallar se ve la respuesta correcta y se pierde este tiempo
export const OK_MS = 450;
export const BEAT = 2000; // cada cuánto se repite el estado (por si se perdió un mensaje)
export const GONE_MS = 15000; // sin señales del rival: se fue
const POOL = 60, AGAIN = 4; // una palabra fallada vuelve a salir 4 preguntas después

const mix = (l) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// Palabras contra el jefe de un capítulo: primero las que ya estudió ahí y las demás repartidas entre sus regiones.
function bossWords(chapter, seen) {
  const pools = mix(REGIONS.filter((r) => r.chapter === chapter)).map((r) => mix(wordsInCategory(r.cat)));
  const all = Array.from({ length: Math.max(...pools.map((p) => p.length)) }, (_, k) => pools.map((p) => p[k]).filter(Boolean)).flat(); // una de cada región por vuelta
  const mine = all.filter(seen).slice(0, 28), rest = all.filter((w) => !mine.includes(w));
  const old = mix(WORDS.filter((w) => seen(w) && !all.includes(w))).slice(0, BOSS_OLD);
  return [...mine, ...rest.slice(0, BOSS_NEW - mine.length), ...old];
}
// Preguntas de un jugador: la palabra se ve y se oye a la vez (nadie tiene ventaja) y se elige su significado.
// chapter (jefe en equipo): sobre todo palabras de ese capítulo.
export function makeDeck(store, chapter) {
  const seen = (w) => store.cards[w.id] && store.cards[w.id].stage !== "new";
  const own = chapter > 1 ? bossWords(chapter, seen) : null;
  const known = own || mix((chapter ? WORDS.filter((w) => w.free) : WORDS).filter(seen));
  const extra = own ? [] : known.length >= 20 ? [] : mix(FREE_WORDS.slice(0, 30).filter((w) => !known.includes(w))).slice(0, 20 - known.length);
  const words = mix([...known.slice(0, POOL), ...extra]);
  let queue = [], round = 0;
  const fill = () => {
    const ids = (round ? mix(words) : words).map((w) => w.id);
    queue.push(...buildQuestions(ids, newSeed()));
    round += 1;
  };
  fill();
  return {
    words,
    next: () => { if (queue.length <= AGAIN) fill(); return queue.shift(); },
    again: (q) => queue.splice(AGAIN, 0, { ...q, options: mix(q.options) }),
  };
}

// Burbu en vivo: cada cuánto acierta (ms, al azar entre los dos) según su nivel. Cada partida va un poco más rápido o más lento (BOT_FORM).
export const BOT_LIVE = { easy: [5000, 10000], normal: [1650, 3350], hard: [1200, 2450] };
export const BOT_FORM = 0.15;

// ----- Invitaciones -----
const CODE = /^[a-z0-9]{12}$/;
// Juegos en vivo: comparten sala, invitaciones y resultado.
// group = sala de varios (LiveRoomScreen; solo Premium abre la sala). Los demás son 1 vs 1 (LiveDuelScreen, gratis).
export const LIVE_GAMES = {
  duel: { icon: "🫧", name: $t("Duelo de burbujas"), invite: $t("te reta a un duelo EN VIVO"), share: $t("⚔️ ¡Te reto a un duelo de burbujas EN VIVO en VocaFlow! Entra ahora, te espero:") },
  goal: { icon: "⚽", name: $t("Penales"), invite: $t("te reta a unos penales EN VIVO"), share: $t("⚽ ¡Te reto a unos penales EN VIVO en VocaFlow! Entra ahora, te espero:") },
  hockey: { icon: "🏒", name: $t("Hockey de burbuja"), invite: $t("te reta a un hockey EN VIVO"), share: $t("🏒 ¡Te reto a un hockey de burbuja EN VIVO en VocaFlow! Entra ahora, te espero:") },
  hot: { icon: "🔥", name: $t("Burbuja caliente"), group: true, invite: $t("te invita a Burbuja caliente EN VIVO"), share: $t("🔥 ¡Únete a mi Burbuja caliente EN VIVO en VocaFlow! Entra ahora, te espero:") },
  lily: { icon: "🪷", name: $t("Último nenúfar"), group: true, invite: $t("te invita a Último nenúfar EN VIVO"), share: $t("🪷 ¡Únete a mi Último nenúfar EN VIVO en VocaFlow! Entra ahora, te espero:") },
  race: { icon: "🚣", name: $t("Carrera en el lago"), group: true, invite: $t("te invita a una carrera EN VIVO"), share: $t("🚣 ¡Únete a mi carrera en el lago EN VIVO en VocaFlow! Entra ahora, te espero:") },
  rope: { icon: "🪢", name: $t("Jalón de cuerda"), group: true, invite: $t("te invita a un jalón de cuerda EN VIVO"), share: $t("🪢 ¡Únete a mi jalón de cuerda EN VIVO en VocaFlow! Entra ahora, te espero:") },
  raid: { icon: "🐉", name: $t("Jefe en equipo"), group: true, invite: $t("te invita a vencer a un jefe EN VIVO"), share: $t("🐉 ¡Ayúdame a vencer a un jefe EN VIVO en VocaFlow! Entra ahora, te espero:") },
};
export const cleanGame = (g) => (Object.hasOwn(LIVE_GAMES, g) ? g : "duel");
export const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(12)), (n) => (n % 36).toString(36)).join("");
const toB64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
export const duelUrl = (code, me, game) => `${window.location.origin}${window.location.pathname}?duelo=${toB64(JSON.stringify({ c: code, g: game, p: { n: me.n, m: me.m, a: me.a, u: me.u } }))}`;
export function readDuelFromUrl() {
  try {
    const raw = new URLSearchParams(window.location.search).get("duelo");
    if (!raw) return null;
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    const d = JSON.parse(fromB64(raw)), from = cleanPlayerData(d.p);
    return CODE.test(d.c) && from ? { mode: "join", code: d.c, from, game: cleanGame(d.g) } : null;
  } catch (e) { return null; }
}

// Canal personal: por aquí llegan las invitaciones de los amigos y la pregunta "¿estás conectado?".
const inbox = (u) => `u:${u}`;
export const askOnline = (friends) => friends.length ? sendTo(friends.map((r) => [inbox(r.u), "who", { u: playerId() }])) : Promise.resolve();
export const inviteFriend = (u, code, me, game) => sendTo([[inbox(u), "duel", { u: playerId(), c: code, g: game, p: { n: me.n, m: me.m, a: me.a, u: me.u } }]]);
export const cancelInvite = (u, code) => sendTo([[inbox(u), "off", { u: playerId(), c: code }]]);

// Escucha el canal personal mientras la app está a la vista y hay amigos. Solo se atiende a amigos confirmados.
export function useFriendCalls(store, busy) {
  const [call, setCall] = useState(null); // invitación en vivo: { code, game, from, at }
  const [online, setOnline] = useState({}); // amigos conectados: código → { at, busy }
  const [seen, setSeen] = useState(document.visibilityState === "visible");
  const now = useRef({});
  now.current = { rivals: store.rivals, busy };
  const any = store.onboarded && Object.values(store.rivals).some((r) => r.friend === "ok" && r.u);
  useEffect(() => {
    const f = () => setSeen(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  useEffect(() => {
    if (!any || !seen) return undefined;
    const ch = joinChannel(inbox(playerId()), (event, d) => {
      const friend = now.current.rivals[`#${d.u}`];
      if (friend?.friend !== "ok") return;
      if (event === "who") sendTo([[inbox(d.u), "here", { u: playerId(), b: now.current.busy ? 1 : 0 }]]);
      else if (event === "here") setOnline((o) => ({ ...o, [d.u]: { at: Date.now(), busy: !!d.b } }));
      else if (event === "duel" && CODE.test(d.c)) setCall({ code: d.c, game: cleanGame(d.g), from: { ...cleanPlayerData(d.p || {}), n: friend.name, u: d.u }, at: Date.now() });
      else if (event === "off") setCall((c) => (c?.code === d.c ? null : c));
    });
    return ch.leave;
  }, [any, seen]);
  useEffect(() => { // nadie espera más de 90 s
    if (!call) return undefined;
    const t = setTimeout(() => setCall(null), 90000);
    return () => clearTimeout(t);
  }, [call]);
  return { call, clearCall: () => setCall(null), online };
}

// ----- Sala -----
const num = (x, max) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
export const cleanState = (d) => {
  const p = cleanPlayerData(d.p);
  return p && typeof d.s === "string" ? {
    p, s: d.s.slice(0, 20), v: typeof d.v === "string" ? d.v.slice(0, 20) : null, h: !!d.h, rd: num(d.rd, 999),
    r: num(d.r, 999), c: num(d.c, LIFE), a: num(d.a, 999), f: d.f == null ? null : num(d.f, 1e7), e: !!d.e, bye: !!d.bye,
    n: num(d.n, 99), q: cleanAnswers(d.q), pool: cleanPool(d), kicks: cleanKicks(d.d, QUESTIONS), // penales y hockey
    t: cleanPuck(d.t), // hockey: por dónde va la burbuja
  } : null;
};

// Los dos celulares llegan solos al mismo resultado, sin árbitro: gana quien acertó 15 en menos tiempo (f = su cronómetro).
// Quien recibe un final se detiene y contesta con e: así quien terminó sabe que el otro ya no puede ganarle.
// Devuelve "win" | "lose" | null (todavía no se sabe).
export function verdict(me, them, host) {
  if (them.r !== me.r) return null;
  if (them.bye && them.f == null) return "win"; // si terminó antes de irse, cuenta su tiempo
  if (me.f != null && them.f != null) return me.f === them.f ? (host ? "win" : "lose") : me.f < them.f ? "win" : "lose";
  if (them.f != null) return "lose";
  return me.f != null && them.e ? "win" : null;
}
