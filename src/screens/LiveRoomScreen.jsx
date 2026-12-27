import React, { useEffect, useRef, useState } from "react";
import { X, Swords, Share2, Volume2, Zap, Wifi, WifiOff, RotateCcw, Plus, Bot } from "lucide-react";
import Axo from "../components/Axo";
import Tag from "../components/Tag";
import ArenaBattle from "../components/ArenaBattle";
import BattleShareCard from "../components/BattleShareCard";
import ConfirmExit from "../components/ConfirmExit";
import LiveInvites from "../components/LiveInvites";
import HotBubble from "../components/HotBubble";
import RaidGame from "../components/RaidGame";
import LilyGame from "../components/LilyGame";
import RaceGame from "../components/RaceGame";
import RopeGame from "../components/RopeGame";
import Boss from "../components/Boss";
import { speakWord, stopSpeech } from "../lib/audio";
import { WORDS } from "../data/words";
import { sfx } from "../lib/sound";
import { track } from "../lib/track";
import { $t, target, lang } from "../lib/i18n";
import { BOT_LEVELS, BOT_NAME, badgesFor, shareLink, cleanPlayerData } from "../lib/challenge";
import { playerId } from "../lib/player";
import { CHALLENGE_XP } from "../hooks/useProgress";
import { joinChannel, isLive, onLive } from "../lib/live";
import { BEAT, GONE_MS, LIVE_GAMES, newCode, duelUrl } from "../lib/liveDuel";
import { myPool, cleanPool, cleanKicks, commonKicks } from "../lib/penalty";
import * as hot from "../lib/hotBubble";
import * as raid from "../lib/raid";
import * as lily from "../lib/lily";
import * as race from "../lib/race";
import * as rope from "../lib/rope";
import { CHAPTERS, bossAl, bossEl } from "../data/regions";
import { QUESTIONS, DELAY, LATE_MS, startToken, answerToken, popToken, placeOf, botMove } from "../lib/hotBubble";

// Sala en vivo de grupo: Burbuja caliente, Último nenúfar (3 a 5), Carrera (2 a 5), Jefe en equipo (2 a 4) y Jalón de cuerda (2 vs 2). Solo Premium la abre (se revisa en App); los invitados pueden ser gratis.
// Quien la abre ve quién llega, llena lugares con bots y empieza. Ya jugando nadie manda: la burbuja (ficha) la mueve quien la tiene,
// y si alguien se va, los demás siguen. A los bots los mueve el celular de la primera persona presente.
// En los demás juegos (led) la partida (S.t) la lleva esa misma persona (S.ref); los demás mandan lo que van haciendo (S.act).
// data: { mode: "host", game } · { mode: "join", game, code, from }
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #46243A 0%, #1C1A33 58%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const HERE_MS = 6000, LEFT_MS = 12000; // presente · se fue
const NAP_MS = 3000, WAKE_MS = 2600; // mi celular estuvo en pausa · al volver, espera esto (un latido) antes de decidir quién se fue
const BOTS = [
  { n: BOT_NAME, m: "lavanda", a: ["visor"] }, { n: "Tuerca", m: "cobre", a: ["brassgoggles"] },
  { n: "Pixel", m: "melanoide", a: ["headphones"] }, { n: "Chispa", m: "dorado", a: ["aviator"] },
];
// Lo que cambia de un juego a otro: cuántos juegan y cómo se revisa y compara su estado.
const RULES = {
  hot: { MIN: hot.MIN, MAX: hot.MAX, clean: hot.cleanToken, newer: hot.newer, isOver: hot.isOver, size: (t) => t.ps.length },
  raid: { ...raid, clean: raid.cleanRaid, size: (t) => t.pl.length, newAct: (g) => ({ g, r: 0, f: 0, b: 0, w: 0 }), newBot: (t, i) => ({ ...raid.newBot(), r: t.pl[i].r, f: t.pl[i].f }) },
  lily, race, rope,
};
const COUNTDOWN = 2500; // 3, 2, 1, ¡Ya!
const bossOf = (c) => CHAPTERS.find((x) => x.id === c)?.boss || CHAPTERS[0].boss;
// all = los 15 jefes seguidos: c = por cuál van, n y ms = peleas y tiempo que llevan.
const FIGHT = { c: 1, lv: "normal", all: 0, n: 0, ms: 0 };
const runOf = (r) => ({ c: r?.c || 1, n: r?.n || 0, ms: r?.ms || 0 });
const cleanFight = (o) => {
  const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  return o && int(o.c, 1, CHAPTERS.length) && Object.hasOwn(raid.LEVELS, o.lv) && int(o.n || 0, 0, 1e5) && int(o.ms || 0, 0, 1e10) ? { c: o.c, lv: o.lv, all: o.all ? 1 : 0, n: o.n || 0, ms: o.ms || 0 } : null;
};
const clock = (ms) => { const s = Math.round(ms / 1000), p = (x) => String(x).padStart(2, "0"); return s >= 3600 ? `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : `${Math.floor(s / 60)}:${p(s % 60)}`; };
const cleanSeats = (l, MAX) => {
  if (!Array.isArray(l) || !l.length || l.length > MAX) return null;
  const out = l.map((x) => { const p = cleanPlayerData(x?.p || {}); return p && typeof x.s === "string" ? { s: x.s.slice(0, 20), p, b: BOT_LEVELS[x.b] ? x.b : null } : null; });
  return out.every(Boolean) ? out : null;
};

export default function LiveRoomScreen({ data, store, online = {}, call, onJoin, onBusy, onClose }) {
  const host = data.mode === "host", G = LIVE_GAMES[data.game];
  const [code] = useState(() => data.code || newCode());
  const game = data.game, isRaid = game === "raid", led = game !== "hot", isRope = game === "rope", shared = game === "hot" || game === "lily"; // shared: todos ven la misma palabra
  const M = RULES[game], { MIN, MAX, clean, newer, isOver, size } = M;
  const room = `${data.game}:${code}`;
  const [name, setName] = useState("");
  const myName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : store.axo.name || "Axo";
  const me = { n: myName, m: store.axo.morph, a: store.axo.acc, b: store.bubbleSkin, u: playerId(), l: lang };

  const [phase, setPhase] = useState("lobby"); // lobby → play → result
  const [live, setLive] = useState(false);
  const [slow, setSlow] = useState(false);
  const [seats, setSeatsState] = useState([]); // lo que se ve en la sala
  const [level, setLevel] = useState("normal");
  const [fight, setFight] = useState(FIGHT); // jefe y dificultad (los elige quien abre la sala)
  const [token, setToken] = useState(null);
  const [end, setEnd] = useState(null);
  const [note, setNote] = useState(null); // aviso durante la partida
  const [hostGone, setHostGone] = useState(false);
  const [asking, setAsking] = useState(false);
  const [begun, setBegun] = useState(false); // ya pasó el 3, 2, 1
  const [toast, setToast] = useState("");

  // Lo que necesitan los mensajes y relojes sin esperar a que se vuelva a dibujar.
  const R = useRef(null);
  if (!R.current) R.current = { s: Math.random().toString(36).slice(2, 12), pool: myPool(store), people: new Map(), seats: [], qs: null, t: null, at: 0, plan: null, over: true, missed: new Set(), hostSeen: 0, busy: false, fight: FIGHT, act: null, acts: new Map(), bots: [], ref: false, step: 0 };
  const chan = useRef(null), cardRef = useRef(me), storeRef = useRef(store);
  cardRef.current = me; storeRef.current = store;
  R.current.phase = phase;
  const mySeat = R.current.seats.findIndex((x) => x.s === R.current.s);

  const say = (bye) => {
    const S = R.current;
    chan.current?.send("s", { s: S.s, p: cardRef.current, h: host, bye: !!bye, t: S.t, ...(led ? { a: S.act } : {}), ...(host ? { seats: S.seats, ...(isRaid ? { o: S.fight } : {}), ...(shared ? { qs: S.qs } : {}) } : shared && S.over ? S.pool : {}) });
  };
  const setSeats = (l) => { R.current.seats = l; setSeatsState(l); };

  // ----- Quién está -----
  const seen = (seat, ms) => { // seat = índice
    const S = R.current, x = S.seats[seat];
    if (!x || x.b || x.s === S.s) return true;
    const p = S.people.get(x.s);
    return !!p && !p.bye && Date.now() - p.at < ms;
  };
  const gone = (seat) => !seen(seat, LEFT_MS);
  const isBot = (seat) => !!R.current.seats[seat]?.b;
  // El que mueve a los bots y saca a quien se fue: la primera persona presente (sin contar a "not").
  const driving = (not) => { const S = R.current; const i = S.seats.findIndex((x, k) => !x.b && k !== not && seen(k, HERE_MS)); return i >= 0 && S.seats[i].s === S.s; };

  // ----- La partida -----
  const take = (t, mine) => { // ficha nueva
    const S = R.current;
    if (!newer(t, S.t)) return;
    S.t = t; S.at = Date.now();
    if (led) { if (!mine) { S.ref = false; S.step = Math.max(S.step, S.at); } setToken({ ...t, at: Math.max(S.at, S.step) }); if (mine) say(); return; }
    S.plan = isBot(t.h) && !isOver(t) ? { ...botMove(S.seats[t.h].b, S.qs[t.q % S.qs.length][1].indexOf(S.qs[t.q % S.qs.length][0])) } : null;
    setToken(t);
    if (mine) say();
  };
  const begin = (t) => {
    const S = R.current;
    S.over = false; S.missed = new Set();
    setEnd(null); setNote(null); setHostGone(false); setAsking(false);
    S.t = null;
    if (led) { S.act = M.newAct(t.g); S.acts = new Map(); S.bots = []; S.step = Date.now() + COUNTDOWN; }
    take(t, host);
    if (led && host) S.ref = true;
    setBegun(false); clearTimeout(S.cd); if (led) S.cd = setTimeout(() => setBegun(true), COUNTDOWN);
    setPhase("play");
  };
  const right = (t) => { const [w, o] = R.current.qs[t.q % R.current.qs.length]; return o.indexOf(w); };
  // Guarda el resultado (una sola vez) y arma la pantalla final. why: null | "left" (me salí) | "net"
  const finish = (t, why) => {
    const S = R.current;
    if (S.over) return;
    S.over = true; stopSpeech();
    if (isRaid) { finishRaid(t, why); return; }
    const st = storeRef.current, seat = S.seats.findIndex((x) => x.s === S.s), N = S.seats.length;
    // Si me salgo todavía vivo, quedo último de los que siguen.
    if (led) { finishLed(t, why, seat); return; }
    const out = why === "left" && t.al.includes(seat) ? { ...t, al: t.al.filter((x) => x !== seat), out: [...t.out, seat] } : t;
    const place = placeOf(out, seat), key = `r:${code}:${t.g}`;
    const people = S.seats.map((x, i) => i).filter((i) => i !== seat && !S.seats[i].b);
    const beaten = people.filter((i) => out.out.includes(i) && placeOf(out, i) > place).length;
    const missed = [...S.missed].map((id) => WORDS[id - 1]);
    const reward = why !== "net" && st.challengeRewardsLeft > 0;
    if (why !== "net") {
      st.recordLive({ key, rival: null, won: place === 0, missed: missed.map((w) => w.id) });
      if (people.length) {
        if (beaten) st.awardWin(key, beaten);
        if (place === 0) st.recordOutcome(key, "win"); else if (place === N - 1) st.recordOutcome(key, "loss");
        if (place === 0 && people.length >= 2) setTimeout(() => st.unlockBadges(badgesFor({ kind: "group", place: 0, total: N })), 7000);
      }
      track("duel", people.length ? "hot" : "hot_bot");
    }
    if (why === "left") return;
    // rk = lugar (ArenaBattle ordena por puntos; aquí manda quién aguantó más).
    const players = S.seats.map((x, i) => ({ ...x.p, me: i === seat, rk: placeOf(out, i), p: out.ps[i], c: 0, note: $t("Pases: {0}", out.ps[i]) }));
    setEnd({ why, place, N, beaten, reward, missed, players });
    setPhase("result"); setNote(null);
  };

  // Último nenúfar, Carrera (lugares) y Jalón de cuerda (equipos).
  const finishLed = (tk, why, seat) => {
    const S = R.current, t = game === "race" && S.act.f && !tk.pl[seat].f ? { ...tk, pl: tk.pl.map((x, i) => (i === seat ? { ...x, f: S.act.f, p: S.act.p } : x)) } : tk;
    // Irse cuando ya terminé (o ya quedé fuera) no cambia mi lugar.
    const quitting = why === "left" && !isOver(t) && (game === "race" ? !S.act.f : !t.al || t.al.includes(seat));
    const st = storeRef.current, N = S.seats.length, key = `r:${code}:${t.g}`, left = quitting || !!t.pl?.[seat]?.x;
    const place = left ? N - 1 : isRope ? (t.end === rope.teamOf(seat) ? 0 : N - 1) : M.placeOf(t, seat);
    const people = S.seats.map((x, i) => i).filter((i) => i !== seat && !S.seats[i].b);
    const beaten = left ? 0 : people.filter((i) => (isRope ? place === 0 && rope.teamOf(i) !== rope.teamOf(seat) : M.placeOf(t, i) > place)).length;
    const missed = [...S.missed].map((id) => WORDS[id - 1]);
    const reward = why !== "net" && st.challengeRewardsLeft > 0;
    if (why !== "net") {
      st.recordLive({ key, rival: null, won: place === 0, missed: missed.map((w) => w.id) });
      if (people.length) {
        if (beaten) st.awardWin(key, beaten);
        if (place === 0) st.recordOutcome(key, "win"); else if (place === N - 1) st.recordOutcome(key, "loss");
        if (place === 0 && people.length >= 2) setTimeout(() => st.unlockBadges(badgesFor(isRope ? { kind: "team", won: true } : { kind: "group", place: 0, total: N })), 7000);
      }
      track("duel", people.length ? game : `${game}_bot`);
    }
    if (why === "left") return;
    const info = (i) => (isRope ? { t: rope.teamOf(i), ts: rope.scoreOf({ ...t, end: t.end || "A" }), p: t.pl[i].h, note: $t("Jalones: {0}", t.pl[i].h) }
      : game === "race" ? { rk: M.placeOf(t, i), p: t.pl[i].p, note: t.pl[i].x ? $t("Se fue") : t.pl[i].f ? $t("{0} s", (t.pl[i].f / 1000).toFixed(1)) : `${Math.round((t.pl[i].p / race.GOAL) * 100)} %` }
      : { rk: M.placeOf(t, i), p: t.jp[i], note: $t("Se salvó: {0}", t.jp[i]) });
    const players = S.seats.map((x, i) => ({ ...x.p, me: i === seat, c: 0, ...info(i) }));
    setEnd({ why, place, N, beaten, reward, missed, players });
    setPhase("result"); setNote(null);
  };

  const finishRaid = (t, why) => {
    const S = R.current, st = storeRef.current, seat = S.seats.findIndex((x) => x.s === S.s), won = t.end === "win", key = `r:${code}:${t.g}`;
    if (why === "left" && !isOver(t)) return; // salirse no da nada
    const run = S.fight.all ? { lv: S.fight.lv, n: S.fight.n + 1, ms: S.fight.ms + Math.round(raid.timeOf(t.c) - t.tl) } : null, last = !!run && won && t.c === CHAPTERS.length;
    const people = S.seats.filter((x, i) => i !== seat && !x.b && !t.pl[i].x), missed = [...S.missed].map((id) => WORDS[id - 1]);
    const reward = why !== "net" && st.challengeRewardsLeft > 0;
    if (why !== "net") {
      st.recordLive({ key, rival: null, won, missed: missed.map((w) => w.id) });
      if (won && people.length) st.awardWin(key, 1);
      track("duel", people.length ? "raid" : "raid_bot");
      if (last && people.length) setTimeout(() => st.unlockBadges(["raid15"]), 2500);
      if (run && host) { // quien abre la sala guarda por dónde van
        const old = st.raidRuns[run.lv] || {}, next = last ? { c: 1, n: 0, ms: 0 } : { c: won ? t.c + 1 : t.c, n: run.n, ms: run.ms };
        st.saveRaidRun(run.lv, { ...next, done: (old.done || 0) + (last ? 1 : 0), best: last ? Math.min(old.best || Infinity, run.ms) : old.best || 0 });
        S.fight = { ...S.fight, ...next }; setFight(S.fight); say();
      }
    }
    if (why === "left") return;
    // Quién ayudó más: golpes y defensas.
    const crew = S.seats.map((x, i) => ({ ...x.p, me: i === seat, gone: t.pl[i].x, r: t.pl[i].r, bl: t.pl[i].bl })), top = Math.max(...crew.map((x) => x.r + x.bl));
    setEnd({ why, won, crew, top, reward, missed, shell: won && people.length > 0, fight: { c: t.c, lv: t.lv }, run, last, end: t.end, hp: t.hp, max: t.max });
    setPhase("result"); setNote(null);
  };

  const receive = (d) => {
    const S = R.current;
    if (typeof d.s !== "string" || d.s === S.s) return;
    const p = cleanPlayerData(d.p || {});
    if (!p) return;
    const old = S.people.get(d.s);
    S.people.set(d.s, { p, at: Date.now(), bye: !!d.bye, pool: d.w !== undefined ? cleanPool(d) : old?.pool });
    if (host) {
      if (S.over && S.phase === "lobby") {
        if (d.bye) { if (S.seats.some((x) => x.s === d.s)) { setSeats(S.seats.filter((x) => x.s !== d.s)); say(); } }
        else if (!S.seats.some((x) => x.s === d.s)) {
          // La misma persona que volvió a entrar toma su lugar; si está lleno, deja su lugar un bot.
          const rest = S.seats.filter((x) => x.b || !p.u || x.p.u !== p.u);
          const lastBot = rest.map((x) => !!x.b).lastIndexOf(true);
          const list = rest.length < MAX ? rest : lastBot >= 0 ? rest.filter((_, i) => i !== lastBot) : null;
          if (list && p.u !== playerId()) { sfx("reveal"); setSeats([...list, { s: d.s, p, b: null }]); say(); }
        } else setSeats(S.seats.map((x) => (x.s === d.s ? { ...x, p } : x)));
      }
    } else if (d.h) {
      S.hostSeen = Date.now();
      if (d.bye) { if (S.over) setHostGone(true); }
      else {
        if (!old) say(); // que me vea en cuanto llego
        setHostGone(false);
        const t = clean(d.t), list = cleanSeats(d.seats, MAX);
        const o = isRaid && S.over ? cleanFight(d.o) : null;
        if (o && Object.keys(o).some((k) => o[k] !== S.fight[k])) { S.fight = o; setFight(o); }
        if (t && !S.over && t.g > S.t.g && isOver(S.t)) finish(S.t); // ya empezó otra y yo seguía viendo el final de la anterior
        if (list && (S.over || !t)) {
          const qs = !shared ? [] : cleanKicks(d.qs, QUESTIONS);
          // Empezó una partida nueva conmigo adentro.
          if (t && qs && !isOver(t) && size(t) === list.length && list.some((x) => x.s === S.s) && t.g > (S.t?.g || 0)) { setSeats(list); S.qs = qs; S.busy = false; begin(t); return; }
          S.busy = !!t && !isOver(t) && !list.some((x) => x.s === S.s);
          if (S.over) setSeats(list);
        }
      }
    }
    if (!S.over && S.t) {
      const t = clean(d.t);
      if (t && t.g === S.t.g && size(t) === S.seats.length) take(t);
      const a = led && M.cleanAct(d.a);
      if (a && a.g === S.t.g) S.acts.set(d.s, a);
    }
  };
  const receiveRef = useRef(receive);
  receiveRef.current = receive;

  useEffect(() => {
    if (host) setSeats([{ s: R.current.s, p: cardRef.current, b: null }]);
    const ch = joinChannel(room, (event, raw) => { if (event === "s") receiveRef.current(raw); });
    chan.current = ch;
    const off = onLive(() => { const on = isLive(room); setLive(on); if (on) say(); });
    const beat = setInterval(() => say(), BEAT);
    const t = setTimeout(() => setSlow(true), 9000);
    return () => { say(true); clearInterval(beat); clearTimeout(t); off(); ch.leave(); stopSpeech(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Mi celular estuvo en pausa o sin internet: el silencio de los demás fue cosa mía. Se les da tiempo de aparecer
  // y no llevo la partida hasta oír por dónde va.
  const wake = (now) => {
    const S = R.current;
    S.people.forEach((p) => { if (!p.bye) p.at = now; });
    if (S.hostSeen) S.hostSeen = now;
    if (S.over || !S.t) return;
    S.wait = S.seats.some((x) => !x.b && x.s !== S.s) ? now + WAKE_MS : 0;
    if (led) { S.ref = false; S.step = Math.max(S.step, now); } else S.at = Math.max(S.at, now - DELAY[S.t.ev]);
    say();
  };
  // Reloj: mueve a los bots, saca a quien se fue y cuida la conexión.
  const tick = () => {
    const S = R.current, now = Date.now(), nap = now - (S.last || now) > NAP_MS;
    S.last = now;
    if (nap) wake(now);
    if (S.over) {
      if (host && S.phase === "lobby") { const l = S.seats.filter((_, i) => !gone(i)); if (l.length !== S.seats.length) { setSeats(l); say(); } }
      if (!host && S.hostSeen && now - S.hostSeen > LEFT_MS && isLive(room)) setHostGone(true);
      return;
    }
    const others = S.seats.some((x) => !x.b && x.s !== S.s);
    if (others && !isLive(room)) {
      S.down = S.down || now;
      if (now - S.down > 3000) setNote($t("Conectando…"));
      if (now - S.down > GONE_MS) { finish(S.t, "net"); return; }
    } else if (S.down) { S.down = 0; setNote(null); wake(now); }
    const t = S.t;
    if (isOver(t) || S.down || now < (S.wait || 0)) return;
    if (led) { fightTick(now); return; }
    const asked = now - S.at - DELAY[t.ev]; // ms con la pregunta a la vista
    if (S.plan && driving()) {
      if (asked >= t.l) take(popToken(t, gone, isBot), true);
      else if (asked >= S.plan.ms) take(answerToken(t, S.plan.x, S.plan.ms, S.plan.x === right(t), gone), true);
    } else if (!isBot(t.h) && S.seats[t.h].s !== S.s) {
      const left = !!S.people.get(S.seats[t.h].s)?.bye;
      if (asked > 0 && !left && !seen(t.h, 5000)) setNote($t("Esperando a {0}…", S.seats[t.h].p.n)); else setNote(null);
      if ((left || asked > t.l + LATE_MS) && driving(t.h)) take(popToken(t, gone, isBot, "gone"), true);
    } else setNote(null);
  };
  // La pelea avanza solo en un celular. Si el que la llevaba se fue, el siguiente la retoma donde iba.
  const fightTick = (now) => {
    const S = R.current;
    if (!driving()) { S.ref = false; return; }
    if (now <= S.step) return;
    const t = structuredClone(S.t), dt = Math.min(1000, now - S.step);
    let news = false;
    if (!S.ref) { S.ref = true; t.e += 1; news = true; }
    S.step = now;
    const acts = S.seats.map((x, i) => {
      if (x.b) { S.bots[i] = S.bots[i] || M.newBot(t, i); M.botStep(S.bots[i], t, i, x.b, dt); return S.bots[i]; }
      return x.s === S.s ? S.act : S.acts.get(x.s) || null;
    });
    news = M.step(t, dt, acts, gone, isRaid ? undefined : { bot: isBot }) || news;
    if (news) { t.k += 1; take(t, true); } else { S.t = t; S.at = now; }
  };
  const tickRef = useRef(tick);
  tickRef.current = tick;
  useEffect(() => { const t = setInterval(() => tickRef.current(), 150); return () => clearInterval(t); }, []);
  useEffect(() => { onBusy?.(phase !== "lobby"); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Lo que hago yo -----
  // k = la ficha que yo veía: si justo en ese instante cambió (tronó mientras contestaba), ya no cuenta.
  const onAnswer = (k, x, ms, ok) => {
    const t = R.current.t;
    if (t.k !== k || t.h !== mySeat || R.current.over) return;
    if (!ok) R.current.missed.add(R.current.qs[t.q % R.current.qs.length][0]);
    take(answerToken(t, x, ms, ok, gone), true);
  };
  const onPop = (k) => { const S = R.current; if (S.t.k === k && S.t.h === mySeat && !S.over) take(popToken(S.t, gone, isBot), true); };
  const onAct = (kind, x) => { // jefe en equipo: "r" golpe · "b" defensa del ataque x · "w" no alcancé a defenderme del x · "f" fallé la palabra x
    const S = R.current;
    if (S.over || !S.act) return;
    if (kind === "f") S.missed.add(x);
    S.act = { ...S.act, [kind]: kind === "b" || kind === "w" ? x : S.act[kind] + 1 };
    say();
    if (kind === "b") [250, 700].forEach((ms) => setTimeout(() => !S.over && say(), ms)); // si ese mensaje se pierde, el golpe caería: se repite
  };
  const onLed = (a) => { const S = R.current; if (S.over || !S.act) return; S.act = { ...a, g: S.act.g }; say(); }; // nenúfar, carrera y cuerda
  const swapTeams = () => { const [a, b, ...l] = R.current.seats; setSeats([a, ...l, b]); sfx("tap"); say(); }; // otra pareja para quien abrió la sala
  const chooseFight = (p) => {
    const S = R.current, f = { ...S.fight, ...p };
    if (p.reset) { const old = store.raidRuns[f.lv]; store.saveRaidRun(f.lv, { ...runOf(null), done: old?.done || 0, best: old?.best || 0 }); }
    delete f.reset;
    S.fight = f.all ? { ...f, ...runOf(p.reset ? null : store.raidRuns[f.lv]) } : p.all === 0 ? { ...f, c: 1, n: 0, ms: 0 } : f;
    setFight(S.fight); sfx("tap"); say();
  };
  const addBot = () => {
    const S = R.current, used = S.seats.filter((x) => x.b).map((x) => x.p.n), b = BOTS.find((x) => !used.includes(x.n));
    if (S.seats.length >= MAX || !b) return;
    sfx("reveal");
    setSeats([...S.seats, { s: `bot${b.n}`, p: { ...b, b: BOT_LEVELS[level].skin }, b: level }]); say();
  };
  const dropBot = (s) => { setSeats(R.current.seats.filter((x) => x.s !== s)); say(); };
  const changeLevel = (lv) => { setLevel(lv); setSeats(R.current.seats.map((x) => (x.b ? { ...x, b: lv, p: { ...x.p, b: BOT_LEVELS[lv].skin } } : x))); say(); };
  const start = () => {
    const S = R.current;
    if (S.seats.length < MIN) return;
    sfx("whoosh");
    setSeats(S.seats.map((x) => (x.s === S.s ? { ...x, p: cardRef.current } : x)));
    if (isRaid) { begin(raid.startRaid((S.t?.g || 0) + 1, S.seats.length, S.fight.c, S.fight.lv)); return; }
    if (shared) S.qs = commonKicks(S.seats.filter((x) => !x.b).map((x) => (x.s === S.s ? S.pool : S.people.get(x.s)?.pool || { w: "", x: [] })), QUESTIONS);
    begin((led ? M.start : startToken)((S.t?.g || 0) + 1, S.seats.length));
  };
  const regroup = () => { // los que siguen aquí, los mismos bots y quien estaba esperando
    const S = R.current, list = S.seats.filter((x, i) => !gone(i));
    S.people.forEach((p, s) => { if (list.length < MAX && !p.bye && Date.now() - p.at < HERE_MS && !list.some((x) => x.s === s) && p.p.u !== playerId()) list.push({ s, p: p.p, b: null }); });
    setSeats(list);
    return list.length;
  };
  const nextFight = () => { if (regroup() < MIN) { setPhase("lobby"); sfx("tap"); } else start(); }; // los 15 jefes: directo a la siguiente pelea
  const again = () => { // quien abrió la sala vuelve a ella
    if (host) regroup();
    setPhase("lobby"); sfx("tap");
  };
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const sendLink = async () => {
    const r = await shareLink(G.share, duelUrl(code, me, data.game));
    if (r === "copied") flash($t("¡Enlace copiado! Pégalo en WhatsApp"));
    else if (r === "fail") flash($t("No se pudo compartir el enlace"));
  };
  const close = () => {
    const S = R.current;
    if (!S.over && !isOver(S.t) && (game === "race" ? !S.act.f : !S.t.al || S.t.al.includes(mySeat))) { setAsking(true); return; }
    quit();
  };
  const quit = () => { if (!R.current.over) finish(R.current.t, "left"); onClose(); };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap z-10">{toast}</div>}
      {asking && phase === "play" && <ConfirmExit axo={store.axo} title={$t("¿Salir de la partida?")} text={isRaid ? $t("Si sales, tu equipo se queda con uno menos contra el jefe.") : isRope ? $t("Si sales, tu equipo se queda con uno menos.") : $t("Si sales, quedas fuera y los demás siguen jugando.")} onStay={() => setAsking(false)} onLeave={quit} />}
    </div>
  );
  const closeBtn = <button onClick={close} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;
  const tag = <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center justify-center gap-1.5"><Swords size={14} /> {$t("EN VIVO")}</p>;

  // ----- Partida -----
  if (phase === "play" && token && isRaid) {
    return shell(
      <RaidGame key={token.g} token={token} seats={R.current.seats} mySeat={mySeat} store={store} bossName={bossOf(token.c).name} notice={note}
        before={<div className="-ml-1 -mt-1 -mb-1 flex-none">{closeBtn}</div>} onAct={onAct} onEnd={() => finish(R.current.t)} />
    );
  }
  if (phase === "play" && token && led) {
    const Game = { lily: LilyGame, race: RaceGame, rope: RopeGame }[game];
    return shell(
      <Game key={token.g} token={token} qs={R.current.qs} seats={R.current.seats} mySeat={mySeat} store={store} notice={note} ready={begun}
        before={<div className="-ml-1 -mt-1 -mb-1 flex-none">{closeBtn}</div>} onAct={onLed} onMiss={(w) => R.current.missed.add(w.id)} onEnd={() => finish(R.current.t)} />
    );
  }
  if (phase === "play" && token) {
    return shell(
      <HotBubble key={token.g} token={token} qs={R.current.qs} seats={R.current.seats} mySeat={mySeat} notice={note}
        before={<div className="-ml-1 -mt-1 flex-none">{closeBtn}</div>} onAnswer={onAnswer} onPop={onPop} onEnd={() => finish(R.current.t)} />
    );
  }

  // ----- Resultado -----
  const words = (missed) => missed.length > 0 && (
    <div className="w-full mt-4 text-left rounded-[18px] bg-white/[.05] border border-white/10 px-4 py-3">
      <p className="text-[12.5px] font-bold text-[#9FB3C2]">{$t("Palabras que se te fueron (toca para oírlas):")}</p>
      {missed.slice(0, 8).map((w) => (
        <button key={w.id} data-nosfx onClick={() => speakWord(w.en)} className="w-full flex items-center gap-2 py-1.5 text-left">
          <Volume2 size={15} color="#3FD0A8" className="flex-none" /><b {...target()} className="text-[15px]">{w.en}</b><span className="text-[13.5px] text-[#C9D6E0] truncate">{w.es}</span>
        </button>
      ))}
    </div>
  );
  const xpRow = <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full"><Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP</div>;
  const againBtn = host || !hostGone ? (
    <button onClick={again} data-testid="again" className="w-full mt-4 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><RotateCcw size={18} /> {$t("Otra vez")}</button>
  ) : <p className="mt-4 text-[14px] font-bold text-[#C9D6E0]">{$t("{0} salió de la sala.", data.from.n)}</p>;
  const exitBtn = <button onClick={onClose} className="w-full mt-3 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">{store.onboarded ? $t("Volver a Retos") : $t("¡Quiero aprender inglés!")}</button>;
  if (phase === "result" && end && isRaid) {
    const { why, won, crew, top, reward, missed, shell: prize, fight: f, run, last } = end, b = bossOf(f.c);
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col [&>*]:shrink-0 items-center text-center" data-testid="room-result" data-won={won ? 1 : 0} data-why={end.end || why}>
        <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
        {why === "net" ? (
          <div className="mt-6 flex flex-col items-center"><Axo morph={me.m} acc={me.a} expr="sad" size={124} full live /><p className="text-2xl font-black mt-2">{$t("Se perdió la conexión")}</p><p className="text-[14px] font-bold text-[#C9D6E0] mt-1">{$t("Este duelo no cuenta.")}</p></div>
        ) : (
          <>
            {run && <p data-testid="run" className="text-[13px] font-extrabold text-[#C9B8F7] mt-2">{$t("LOS 15 JEFES · {0} de 15", f.c)} · {BOT_LEVELS[f.lv].label}</p>}
            <p className="bb-banner text-[28px] font-black mt-1 leading-tight" style={{ color: won ? "#F5B83D" : "#FF8FAB" }}>{last ? $t("¡VENCIERON A LOS 15 JEFES!") : won ? $t("¡VICTORIA!") : $t("GANÓ EL JEFE")}</p>
            <p className="text-[14.5px] font-bold text-[#C9D6E0] mt-1">{won ? $t("¡Vencieron {0}!", bossAl(b.name)) : end.end === "time" ? $t("Se les acabó el tiempo. Le quedaba {0} % de vida.", Math.max(1, Math.round((end.hp / end.max) * 100))) : $t("{0} atrapó a todos. Le quedaba {1} % de vida.", bossEl(b.name), Math.max(1, Math.round((end.hp / end.max) * 100)))}</p>
            {last && <p className="text-[15px] font-extrabold text-[#F5B83D] mt-1">🏆 {$t("Peleas: {0} · Tiempo peleando: {1}", run.n, clock(run.ms))}</p>}
            {prize && <p className="text-[14px] font-extrabold text-[#F5B83D] mt-1">{$t("🐚 +1 concha por vencer al jefe con amigos")}</p>}
            <Boss chapter={f.c} size={150} face={won ? "defeated" : "laugh"} live className={won ? "bs-crown-gone bs-staff-drop bs-cloud-gone" : "bs-laughing"} />
            <div className="w-full flex flex-col gap-2 mt-2">
              {crew.map((p, i) => (
                <div key={i} data-testid="crew" className="flex items-center gap-3 rounded-[18px] border px-3 py-1.5 text-left" style={{ background: p.me ? "rgba(63,208,168,.12)" : "rgba(255,255,255,.06)", borderColor: p.me ? "rgba(63,208,168,.5)" : "rgba(255,255,255,.13)" }}>
                  <Axo morph={p.m} acc={p.a} expr={won ? "celebrate" : "sad"} size={46} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14.5px] font-extrabold truncate">{p.me ? $t("Tú") : p.n}{p.gone ? <span className="text-[#9FB3C2] font-bold"> · {$t("Se fue")}</span> : p.r + p.bl === top && top > 0 && <span className="text-[#F5B83D]"> · MVP</span>}</span>
                    <span className="block text-[12.5px] font-bold text-[#C9D6E0]">{$t("🫧 Golpes: {0} · 🛡️ Defensas: {1}", p.r, p.bl)}</span>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
        {reward && xpRow}
        {!run || last || why === "net" ? againBtn : host ? <>
          <button onClick={nextFight} data-testid="next-boss" className="w-full mt-4 min-h-14 py-2 px-3 rounded-[18px] font-extrabold text-[16px] leading-tight flex items-center justify-center gap-2" style={GOLD}><Swords size={18} className="flex-none" /> {won ? $t("Siguiente: {0}", bossOf(f.c + 1).name) : $t("Intentarlo otra vez")}</button>
          <button onClick={again} data-testid="again" className="w-full mt-3 h-12 rounded-[18px] border-[1.5px] border-[#F5B83D]/70 text-[#FFE2A8] font-extrabold">{$t("Volver a la sala")}</button>
          <p className="text-[12.5px] font-bold text-[#9FB3C2] mt-2">{$t("Su avance se guarda: pueden seguir otro día.")}</p>
        </> : hostGone ? againBtn : <p className="mt-4 text-[14.5px] font-extrabold text-[#FFE2A8]">{won ? $t("Espera: {0} empieza la siguiente pelea.", data.from.n) : $t("Espera: {0} empieza el siguiente intento.", data.from.n)}</p>}
        {words(missed)}
        {exitBtn}
      </div>
    );
  }
  if (phase === "result" && end) {
    const { why, place, N, beaten, reward, missed, players } = end;
    const title = isRope ? (place === 0 ? $t("¡GANÓ TU EQUIPO!") : $t("¡TU EQUIPO SE MOJÓ!")) : place === 0 ? $t("¡PRIMER LUGAR!") : place === N - 1 ? $t("¡ÚLTIMO LUGAR!") : $t("¡{0}.º LUGAR!", place + 1);
    const color = place === 0 ? "#F5B83D" : place === N - 1 ? "#FF8FAB" : "#fff";
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col [&>*]:shrink-0 items-center text-center" data-testid="room-result" data-place={place}>
        <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
        {why === "net" ? (
          <div className="mt-6 flex flex-col items-center"><Axo morph={me.m} acc={me.a} expr="sad" size={124} full live /><p className="text-2xl font-black mt-2">{$t("Se perdió la conexión")}</p><p className="text-[14px] font-bold text-[#C9D6E0] mt-1">{$t("Este duelo no cuenta.")}</p></div>
        ) : (
          <ArenaBattle kind={isRope ? "team" : "group"} players={players} banner={<>
            <p className="bb-banner text-[28px] font-black" style={{ color }}>{title}</p>
            {beaten > 0 && <p className="bb-banner text-[14px] font-extrabold text-[#F5B83D] -mt-1">{$t("🐚 +{0} {1} por ganar{2}", beaten, beaten === 1 ? $t("concha") : $t("conchas"), isRope ? "" : $t(" (le ganaste a {0})", beaten))}</p>}
          </>} />
        )}
        {reward && xpRow}
        {againBtn}
        {words(missed)}
        {why !== "net" && (
          <BattleShareCard className="mt-3" data={{ kind: isRope ? "team" : "battle", label: G.name, players, title, titleColor: color, detail: isRope ? $t("Mi equipo {0} – {1} rivales", ...(players.find((p) => p.me).t === "A" ? [players[0].ts.A, players[0].ts.B] : [players[0].ts.B, players[0].ts.A])) : $t("Quedé en {0}.º lugar de {1}", place + 1, N) }}
            text={isRope ? $t("🤝 {0} en un 2 vs 2 de VocaFlow. ¿Te animas a la revancha?", title.replace(/[¡!！]/g, "").trim()) : $t("{0} Quedé en {1}.º lugar en {2}, en VocaFlow. ¿Te unes a la próxima?", G.icon, place + 1, G.name)} />
        )}
        {exitBtn}
      </div>
    );
  }

  // ----- Sala -----
  const inside = host || seats.some((x) => x.s === R.current.s);
  const full = !host && !inside && seats.length >= MAX;
  const missing = MIN - seats.length;
  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col [&>*]:shrink-0 items-center text-center" data-testid="room" data-live={live ? 1 : 0} data-seats={seats.length}>
      <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
      {host ? <p className="text-2xl font-black mt-2">{G.icon} {G.name}</p>
        : <p className="text-2xl font-black mt-2"><span className="text-[#3FD0A8]">{data.from.n}<Tag u={data.from.u} /></span> {$t("te invitó")}<span className="block text-[17px] mt-0.5">{G.icon} {G.name}</span></p>}
      <p className="text-[13.5px] font-bold mt-1.5 flex items-center gap-2" style={{ color: hostGone ? "#FFD0DC" : live ? "#3FD0A8" : "#FFC37A" }}>
        {live ? <Wifi size={15} /> : <WifiOff size={15} />}
        {!live ? (slow ? $t("Sin internet. Intenta otra vez.") : $t("Conectando…")) : hostGone ? $t("{0} salió de la sala.", data.from.n)
          : host ? $t("Sala abierta: {0} de {1}", seats.length, MAX) : R.current.busy ? $t("Ya están jugando. Entras en la siguiente.") : full ? $t("La sala está llena.")
          : inside ? $t("¡Estás dentro! Espera a que {0} empiece.", data.from.n) : slow ? $t("{0} no está en la sala. Avísale que ya llegaste.", data.from.n) : $t("Esperando a {0}…", data.from.n)}
      </p>
      {isRaid && (host ? <BossPicker won={store.chaptersWon} runs={store.raidRuns} fight={fight} onPick={chooseFight} /> : (
        <div className="mt-3 flex flex-col items-center"><Boss chapter={fight.c} size={120} live /><p className="text-[14px] font-extrabold text-[#FF8FAB]">{bossOf(fight.c).name} · {BOT_LEVELS[fight.lv].label}</p>{!!fight.all && <p className="text-[13px] font-extrabold text-[#C9B8F7]">{$t("LOS 15 JEFES · {0} de 15", fight.c)}</p>}</div>
      ))}
      {isRope && host && seats.length === 4 && <button onClick={swapTeams} data-testid="swap" className="mt-3 h-9 px-4 rounded-full border border-white/20 bg-white/[.06] text-[13px] font-extrabold flex items-center gap-1.5"><RotateCcw size={14} /> {$t("Cambiar equipos")}</button>}
      <div className={`w-full flex flex-wrap justify-center gap-2 ${isRope ? "mt-3" : "mt-4"}`}>
        {isRope && <p className="w-full text-[12.5px] font-extrabold text-[#3FD0A8] -mb-1">{$t("Equipo {0}", 1)}</p>}
        {Array.from({ length: MAX }, (_, i) => {
          const x = seats[i], mine = x?.s === R.current.s, p = mine ? me : x?.p;
          const wide = isRope ? "w-[46%]" : "w-[30%]";
          const cell = x ? (
            <div key={x.s} data-testid="seat" className={`relative ${wide} rounded-[18px] border px-1 pt-2 pb-2 flex flex-col items-center`} style={{ background: mine ? "rgba(63,208,168,.12)" : "rgba(255,255,255,.06)", borderColor: mine ? "rgba(63,208,168,.5)" : "rgba(255,255,255,.13)" }}>
              <Axo morph={p.m} acc={p.a} expr={mine ? "celebrate" : "happy"} size={68} full live />
              <span className="text-[13px] font-extrabold truncate max-w-full mt-0.5">{mine ? $t("Tú") : p.n}</span>
              <span className="text-[11px] font-bold leading-tight" style={{ color: x.b ? "#C9B8F7" : "#3FD0A8" }}>{x.b ? $t("Bot · {0}", BOT_LEVELS[x.b].label) : $t("✅ Listo")}</span>
              {host && x.b && <button onClick={() => dropBot(x.s)} aria-label={$t("Quitar a {0}", p.n)} className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-[#0B1C29] border border-white/25 flex items-center justify-center"><X size={14} /></button>}
            </div>
          ) : (
            <button key={i} disabled={!host} onClick={addBot} data-testid="add-bot" className={`${wide} min-h-[122px] rounded-[18px] border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 text-[#9FB3C2]`}>
              {host ? <><Plus size={20} /><span className="text-[12px] font-bold leading-tight">{$t("Agregar bot")}</span></> : <span className="text-[12px] font-bold">{$t("Lugar libre")}</span>}
            </button>
          );
          return isRope && i === 2 ? <React.Fragment key="t2"><p className="w-full text-[12.5px] font-extrabold text-[#FF8FAB] -mb-1 mt-1">{$t("Equipo {0}", 2)}</p>{cell}</React.Fragment> : cell;
        })}
      </div>
      {host && seats.some((x) => x.b) && (
        <div className="w-full mt-3 flex items-center gap-2">
          <span className="flex items-center gap-1 text-[12.5px] font-bold text-[#C9B8F7] flex-none"><Bot size={15} /> {$t("Bots:")}</span>
          <div className="flex-1 grid grid-cols-3 gap-1.5">
            {Object.entries(BOT_LEVELS).map(([lv, L]) => (
              <button key={lv} onClick={() => changeLevel(lv)} className="h-9 rounded-full text-[12.5px] font-extrabold border" style={level === lv ? { background: "rgba(201,184,247,.25)", borderColor: "#C9B8F7" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.13)", color: "#9FB3C2" }}>{L.label}</button>
            ))}
          </div>
        </div>
      )}
      {call && call.code !== code && !inside && (
        <button onClick={() => onJoin(call)} className="w-full mt-4 h-12 rounded-[18px] border border-[#F5B83D]/60 font-extrabold text-[14px] truncate px-3">{call.from.n} {LIVE_GAMES[call.game].invite} · {$t("Entrar")}</button>
      )}
      <div className="w-full mt-4 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed text-left">
        {isRaid ? <>
          {$t("🫧 Cada acierto golpea al jefe y carga la burbuja gigante del equipo.")}<br />
          {$t("🛡️ Si te apunta, acierta antes del golpe o pierdes un corazón.")}<br />
          {$t("💚 A veces se cura: golpéenlo rápido para detenerlo.")}<br />
          {$t("🆘 Sin corazones quedas atrapado y no puedes atacar; tu equipo te libera con aciertos.")}<br />
          {$t("🐉 El jefe gana si atrapa a todos o se acaba el tiempo. Con poca vida se enfurece.")}<br />
          {$t("📚 Salen sobre todo palabras del capítulo de ese jefe. Cada jefe es más fuerte que el anterior.")}
        </> : game === "lily" ? <>
          {$t("🪷 Sale una palabra: elige el nenúfar con su significado. Todos saltan a la vez.")}<br />
          {$t("💦 No caben todos: quien falla o llega al último cae al agua y pierde un corazón.")}<br />
          {$t("🏆 Gana el último que quede.")}
        </> : game === "race" ? <>
          {$t("🚣 Cada acierto empuja tu bote. 3 seguidos: ¡turbo!")}<br />
          {$t("🌀 Si fallas, caes en un remolino y pierdes la racha.")}<br />
          {$t("💨 Si te quedas atrás, te empuja el viento.")}<br />
          {$t("📚 A cada quien le tocan sus propias palabras.")}
        </> : isRope ? <>
          {$t("🪢 Cada acierto es un jalón. Si tu compañero acierta casi al mismo tiempo, jalan el doble.")}<br />
          {$t("💦 Gana el equipo que tire al otro al agua, o el que vaya ganando al acabarse el tiempo.")}<br />
          {$t("📚 A cada quien le tocan sus propias palabras.")}
        </> : <>
          {$t("🔥 Si tienes la burbuja, toca el significado correcto para pasarla.")}<br />
          {$t("🫧 Crece y nadie sabe cuándo truena: a quien le truene, sale.")}<br />
          {$t("🏆 Gana el último que quede. Fallar te quita tiempo.")}
        </>}
      </div>
      {!store.onboarded && (
        <label className="mt-4 block w-full text-left">
          <span className="text-[13px] font-bold text-[#9FB3C2]">{$t("Nombre de tu Axo (opcional)")}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && store.setAxoName(name)} maxLength={14} placeholder="Axo" className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
        </label>
      )}
      {host && <LiveInvites store={store} online={online} code={code} game={data.game} me={me} live={live} here={seats.map((x) => x.p.u).filter(Boolean)} />}
      <div className="flex-1" />
      {host && (
        <>
          <button onClick={sendLink} disabled={!live} className="w-full mt-5 h-12 rounded-[18px] border-[1.5px] border-[#F5B83D]/70 text-[#FFE2A8] font-extrabold text-[15px] flex items-center justify-center gap-2 disabled:opacity-60"><Share2 size={18} /> {$t("Mandar enlace para entrar")}</button>
          <button onClick={start} disabled={missing > 0} data-testid="start" className="w-full mt-2 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-50" style={GOLD}>
            <Swords size={20} /> {missing > 0 ? (missing === 1 ? $t("Falta 1 jugador (o un bot)") : $t("Faltan {0} jugadores (o bots)", missing)) : $t("¡Empezar!")}
          </button>
        </>
      )}
      {!host && (hostGone || full) && <button onClick={onClose} className="w-full mt-5 h-12 rounded-[18px] border-[1.5px] border-white/25 font-extrabold">{$t("Salir")}</button>}
    </div>
  );
}

// Elegir jefe: los de los capítulos 1 a 3 y todos los que ya venciste. Los demás salen en sombra.
// O los 15 seguidos: ahí se pelea con el que sigue.
function BossPicker({ won = {}, runs, fight, onPick }) {
  const [sure, setSure] = useState(false), cur = useRef(null), run = runs[fight.lv] || {};
  useEffect(() => { setSure(false); const e = cur.current; if (e) e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - (e.parentNode.clientWidth - e.offsetWidth) / 2; }, [fight.all, fight.lv, fight.c]);
  const list = CHAPTERS.map((ch) => ({ id: ch.id, name: ch.boss.name, open: ch.id <= 3 || !!won[ch.id] }));
  return (
    <div className="w-full mt-3">
      <div className="grid grid-cols-2 gap-1.5 mb-2.5">
        {[$t("Un jefe"), $t("Los 15 jefes")].map((name, i) => (
          <button key={i} onClick={() => !!fight.all !== !!i && onPick({ all: i })} data-testid={`mode-${i}`} className="h-10 rounded-full text-[14px] font-extrabold border" style={!!fight.all === !!i ? { background: "rgba(245,184,61,.22)", borderColor: "#F5B83D", color: "#FFE2A8" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.13)", color: "#9FB3C2" }}>{name}</button>
        ))}
      </div>
      {!!fight.all && (
        <div className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1.5" data-testid="run-row" data-c={fight.c}>
          {CHAPTERS.map((ch) => {
            const done = ch.id < fight.c, now = ch.id === fight.c;
            return (
              <div key={ch.id} ref={now ? cur : undefined} className="relative flex-none w-[98px] rounded-[18px] border px-1 pt-1 pb-1.5 flex flex-col items-center" style={now ? { background: "rgba(255,143,171,.2)", borderColor: "#FF8FAB" } : done ? { background: "rgba(63,208,168,.1)", borderColor: "rgba(63,208,168,.45)" } : { background: "rgba(255,255,255,.04)", borderColor: "rgba(255,255,255,.1)" }}>
                <Boss chapter={ch.id} size={76} head face={done ? "defeated" : "angry"} silhouette={!done && !now} />
                <span className="text-[11.5px] font-extrabold leading-tight min-h-[29px] flex items-center" style={now ? undefined : { color: "#9FB3C2" }}>{done || now ? ch.boss.name : $t("Jefe {0}", ch.id)}</span>
                {done && <span className="absolute top-1 right-1 text-[16px]">✅</span>}
              </div>
            );
          })}
        </div>
      )}
      {!fight.all && <div className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1.5">
        {list.map((b) => (
          <button key={b.id} disabled={!b.open} onClick={() => onPick({ c: b.id })} data-testid="boss-pick" className="flex-none w-[98px] rounded-[18px] border px-1 pt-1 pb-1.5 flex flex-col items-center"
            style={fight.c === b.id ? { background: "rgba(255,143,171,.2)", borderColor: "#FF8FAB" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.13)" }}>
            <Boss chapter={b.id} size={76} head silhouette={!b.open} />
            <span className="text-[11.5px] font-extrabold leading-tight min-h-[29px] flex items-center" style={b.open ? undefined : { color: "#9FB3C2" }}>{b.open ? b.name : $t("🔒 Capítulo {0}", b.id)}</span>
          </button>
        ))}
      </div>}
      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-[12.5px] font-bold text-[#FF8FAB] flex-none">{$t("Jefe:")}</span>
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {Object.keys(raid.LEVELS).map((lv) => (
            <button key={lv} onClick={() => onPick({ lv })} data-testid={`boss-${lv}`} className="h-9 rounded-full text-[12.5px] font-extrabold border" style={fight.lv === lv ? { background: "rgba(255,143,171,.25)", borderColor: "#FF8FAB" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.13)", color: "#9FB3C2" }}>{BOT_LEVELS[lv].label}</button>
          ))}
        </div>
      </div>
      {fight.all ? <>
        <p className="text-[12.5px] font-bold text-[#C9D6E0] mt-2 leading-snug">{$t("Del jefe 1 al 15, cada uno más fuerte. Si pierden, lo intentan otra vez. Su avance se guarda para seguir otro día.")}</p>
        {fight.n > 0 && <p className="text-[12.5px] font-extrabold text-[#C9B8F7] mt-1">{$t("Peleas: {0} · Tiempo peleando: {1}", fight.n, clock(fight.ms))}</p>}
        {run.done > 0 && <p className="text-[12.5px] font-extrabold text-[#F5B83D] mt-1">🏆 {$t("Los 15 vencidos: {0} · Mejor tiempo: {1}", run.done, clock(run.best))}</p>}
        {fight.n > 0 && <button data-testid="run-reset" onClick={() => (sure ? onPick({ reset: 1 }) : setSure(true))} className="mt-1.5 h-9 px-4 rounded-full border text-[12.5px] font-extrabold" style={sure ? { borderColor: "#FF8FAB", color: "#FFD0DC" } : { borderColor: "rgba(255,255,255,.2)", color: "#9FB3C2" }}>{sure ? $t("¿Seguro? Toca otra vez para borrar su avance") : $t("Empezar desde el jefe 1")}</button>}
      </> : <p className="text-[12px] text-[#9FB3C2] mt-1.5">{$t("Vence a más jefes en el Lago para retarlos aquí.")}</p>}
    </div>
  );
}
