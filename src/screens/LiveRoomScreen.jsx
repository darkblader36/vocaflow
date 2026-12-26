import React, { useEffect, useRef, useState } from "react";
import { X, Swords, Share2, Volume2, Zap, Wifi, WifiOff, RotateCcw, Plus, Bot } from "lucide-react";
import Axo from "../components/Axo";
import Tag from "../components/Tag";
import ArenaBattle from "../components/ArenaBattle";
import BattleShareCard from "../components/BattleShareCard";
import ConfirmExit from "../components/ConfirmExit";
import LiveInvites from "../components/LiveInvites";
import HotBubble from "../components/HotBubble";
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
import { MIN, MAX, QUESTIONS, DELAY, LATE_MS, startToken, answerToken, popToken, newer, cleanToken, isOver, placeOf, botMove } from "../lib/hotBubble";

// Sala en vivo de grupo (3 a 5). Solo Premium la abre (se revisa en App); los invitados pueden ser gratis.
// Quien la abre ve quién llega, llena lugares con bots y empieza. Ya jugando nadie manda: la burbuja (ficha) la mueve quien la tiene,
// y si alguien se va, los demás siguen. A los bots los mueve el celular de la primera persona presente.
// data: { mode: "host", game } · { mode: "join", game, code, from }
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #46243A 0%, #1C1A33 58%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const HERE_MS = 6000, LEFT_MS = 12000; // presente · se fue
const BOTS = [
  { n: BOT_NAME, m: "lavanda", a: ["visor"] }, { n: "Tuerca", m: "cobre", a: ["brassgoggles"] },
  { n: "Pixel", m: "melanoide", a: ["headphones"] }, { n: "Chispa", m: "dorado", a: ["aviator"] },
];
const cleanSeats = (l) => {
  if (!Array.isArray(l) || !l.length || l.length > MAX) return null;
  const out = l.map((x) => { const p = cleanPlayerData(x?.p || {}); return p && typeof x.s === "string" ? { s: x.s.slice(0, 20), p, b: BOT_LEVELS[x.b] ? x.b : null } : null; });
  return out.every(Boolean) ? out : null;
};

export default function LiveRoomScreen({ data, store, online = {}, call, onJoin, onBusy, onClose }) {
  const host = data.mode === "host", G = LIVE_GAMES[data.game];
  const [code] = useState(() => data.code || newCode());
  const room = `${data.game}:${code}`;
  const [name, setName] = useState("");
  const myName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : store.axo.name || "Axo";
  const me = { n: myName, m: store.axo.morph, a: store.axo.acc, b: store.bubbleSkin, u: playerId(), l: lang };

  const [phase, setPhase] = useState("lobby"); // lobby → play → result
  const [live, setLive] = useState(false);
  const [slow, setSlow] = useState(false);
  const [seats, setSeatsState] = useState([]); // lo que se ve en la sala
  const [level, setLevel] = useState("normal");
  const [token, setToken] = useState(null);
  const [end, setEnd] = useState(null);
  const [note, setNote] = useState(null); // aviso durante la partida
  const [hostGone, setHostGone] = useState(false);
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState("");

  // Lo que necesitan los mensajes y relojes sin esperar a que se vuelva a dibujar.
  const R = useRef(null);
  if (!R.current) R.current = { s: Math.random().toString(36).slice(2, 12), pool: myPool(store), people: new Map(), seats: [], qs: null, t: null, at: 0, plan: null, over: true, missed: new Set(), hostSeen: 0, busy: false };
  const chan = useRef(null), cardRef = useRef(me), storeRef = useRef(store);
  cardRef.current = me; storeRef.current = store;
  R.current.phase = phase;
  const mySeat = R.current.seats.findIndex((x) => x.s === R.current.s);

  const say = (bye) => {
    const S = R.current;
    chan.current?.send("s", { s: S.s, p: cardRef.current, h: host, bye: !!bye, t: S.t, ...(host ? { seats: S.seats, qs: S.qs } : S.over ? S.pool : {}) });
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
    S.plan = isBot(t.h) && !isOver(t) ? { ...botMove(S.seats[t.h].b, S.qs[t.q % S.qs.length][1].indexOf(S.qs[t.q % S.qs.length][0])) } : null;
    setToken(t);
    if (mine) say();
  };
  const begin = (t) => {
    const S = R.current;
    S.over = false; S.missed = new Set();
    setEnd(null); setNote(null); setHostGone(false); setAsking(false);
    S.t = null; take(t, host);
    setPhase("play");
  };
  const right = (t) => { const [w, o] = R.current.qs[t.q % R.current.qs.length]; return o.indexOf(w); };
  // Guarda el resultado (una sola vez) y arma la pantalla final. why: null | "left" (me salí) | "net"
  const finish = (t, why) => {
    const S = R.current;
    if (S.over) return;
    S.over = true; stopSpeech();
    const st = storeRef.current, seat = S.seats.findIndex((x) => x.s === S.s), N = S.seats.length;
    // Si me salgo todavía vivo, quedo último de los que siguen.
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
        const t = cleanToken(d.t), list = cleanSeats(d.seats);
        if (list && (S.over || !t)) {
          const qs = cleanKicks(d.qs, QUESTIONS);
          // Empezó una partida nueva conmigo adentro.
          if (t && qs && !isOver(t) && t.ps.length === list.length && list.some((x) => x.s === S.s) && t.g > (S.t?.g || 0)) { setSeats(list); S.qs = qs; S.busy = false; begin(t); return; }
          S.busy = !!t && !isOver(t) && !list.some((x) => x.s === S.s);
          if (S.over) setSeats(list);
        }
      }
    }
    if (!S.over && S.t) {
      const t = cleanToken(d.t);
      if (t && t.g === S.t.g && t.ps.length === S.seats.length) take(t);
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

  // Reloj: mueve a los bots, saca a quien se fue y cuida la conexión.
  const tick = () => {
    const S = R.current, now = Date.now();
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
    } else if (S.down) { S.down = 0; setNote(null); S.at = Math.max(S.at, now - DELAY[S.t.ev]); }
    const t = S.t;
    if (isOver(t) || S.down) return;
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
    S.qs = commonKicks(S.seats.filter((x) => !x.b).map((x) => (x.s === S.s ? S.pool : S.people.get(x.s)?.pool || { w: "", x: [] })), QUESTIONS);
    begin(startToken((S.t?.g || 0) + 1, S.seats.length));
  };
  const again = () => { // quien abrió la sala vuelve a ella con los que siguen aquí y los mismos bots
    if (host) {
      const S = R.current;
      const list = S.seats.filter((x, i) => !gone(i));
      S.people.forEach((p, s) => { if (list.length < MAX && !p.bye && Date.now() - p.at < HERE_MS && !list.some((x) => x.s === s) && p.p.u !== playerId()) list.push({ s, p: p.p, b: null }); });
      setSeats(list);
    }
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
    if (!S.over && !isOver(S.t) && S.t.al.includes(mySeat)) { setAsking(true); return; }
    quit();
  };
  const quit = () => { if (!R.current.over) finish(R.current.t, "left"); onClose(); };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap z-10">{toast}</div>}
      {asking && phase === "play" && <ConfirmExit axo={store.axo} title={$t("¿Salir de la partida?")} text={$t("Si sales, quedas fuera y los demás siguen jugando.")} onStay={() => setAsking(false)} onLeave={quit} />}
    </div>
  );
  const closeBtn = <button onClick={close} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;
  const tag = <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center justify-center gap-1.5"><Swords size={14} /> {$t("EN VIVO")}</p>;

  // ----- Partida -----
  if (phase === "play" && token) {
    return shell(
      <HotBubble key={token.g} token={token} qs={R.current.qs} seats={R.current.seats} mySeat={mySeat} notice={note}
        before={<div className="-ml-1 -mt-1 flex-none">{closeBtn}</div>} onAnswer={onAnswer} onPop={onPop} onEnd={() => finish(R.current.t)} />
    );
  }

  // ----- Resultado -----
  if (phase === "result" && end) {
    const { why, place, N, beaten, reward, missed, players } = end;
    const title = place === 0 ? $t("¡PRIMER LUGAR!") : place === N - 1 ? $t("¡ÚLTIMO LUGAR!") : $t("¡{0}.º LUGAR!", place + 1);
    const color = place === 0 ? "#F5B83D" : place === N - 1 ? "#FF8FAB" : "#fff";
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center" data-testid="room-result" data-place={place}>
        <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
        {why === "net" ? (
          <div className="mt-6 flex flex-col items-center"><Axo morph={me.m} acc={me.a} expr="sad" size={124} full live /><p className="text-2xl font-black mt-2">{$t("Se perdió la conexión")}</p><p className="text-[14px] font-bold text-[#C9D6E0] mt-1">{$t("Este duelo no cuenta.")}</p></div>
        ) : (
          <ArenaBattle kind="group" players={players} banner={<>
            <p className="bb-banner text-[28px] font-black" style={{ color }}>{title}</p>
            {beaten > 0 && <p className="bb-banner text-[14px] font-extrabold text-[#F5B83D] -mt-1">{$t("🐚 +{0} {1} por ganar{2}", beaten, beaten === 1 ? $t("concha") : $t("conchas"), $t(" (le ganaste a {0})", beaten))}</p>}
          </>} />
        )}
        {reward && <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full"><Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP</div>}
        {host || !hostGone ? (
          <button onClick={again} data-testid="again" className="w-full mt-4 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><RotateCcw size={18} /> {$t("Otra vez")}</button>
        ) : <p className="mt-4 text-[14px] font-bold text-[#C9D6E0]">{$t("{0} salió de la sala.", data.from.n)}</p>}
        {missed.length > 0 && (
          <div className="w-full mt-4 text-left rounded-[18px] bg-white/[.05] border border-white/10 px-4 py-3">
            <p className="text-[12.5px] font-bold text-[#9FB3C2]">{$t("Palabras que se te fueron (toca para oírlas):")}</p>
            {missed.slice(0, 8).map((w) => (
              <button key={w.id} data-nosfx onClick={() => speakWord(w.en)} className="w-full flex items-center gap-2 py-1.5 text-left">
                <Volume2 size={15} color="#3FD0A8" className="flex-none" /><b {...target()} className="text-[15px]">{w.en}</b><span className="text-[13.5px] text-[#C9D6E0] truncate">{w.es}</span>
              </button>
            ))}
          </div>
        )}
        {why !== "net" && (
          <BattleShareCard className="mt-3" data={{ kind: "battle", label: G.name, players, title, titleColor: color, detail: $t("Quedé en {0}.º lugar de {1}", place + 1, N) }}
            text={$t("{0} Quedé en {1}.º lugar en una {2} de VocaFlow. ¿Te unes a la próxima?", G.icon, place + 1, G.name)} />
        )}
        <button onClick={onClose} className="w-full mt-3 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">{store.onboarded ? $t("Volver a Retos") : $t("¡Quiero aprender inglés!")}</button>
      </div>
    );
  }

  // ----- Sala -----
  const inside = host || seats.some((x) => x.s === R.current.s);
  const full = !host && !inside && seats.length >= MAX;
  const missing = MIN - seats.length;
  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center" data-testid="room" data-live={live ? 1 : 0} data-seats={seats.length}>
      <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
      {host ? <p className="text-2xl font-black mt-2">{G.icon} {G.name}</p>
        : <p className="text-2xl font-black mt-2"><span className="text-[#3FD0A8]">{data.from.n}<Tag u={data.from.u} /></span> {$t("te invitó")}<span className="block text-[17px] mt-0.5">{G.icon} {G.name}</span></p>}
      <p className="text-[13.5px] font-bold mt-1.5 flex items-center gap-2" style={{ color: hostGone ? "#FFD0DC" : live ? "#3FD0A8" : "#FFC37A" }}>
        {live ? <Wifi size={15} /> : <WifiOff size={15} />}
        {!live ? (slow ? $t("Sin internet. Intenta otra vez.") : $t("Conectando…")) : hostGone ? $t("{0} salió de la sala.", data.from.n)
          : host ? $t("Sala abierta: {0} de {1}", seats.length, MAX) : R.current.busy ? $t("Ya están jugando. Entras en la siguiente.") : full ? $t("La sala está llena.")
          : inside ? $t("¡Estás dentro! Espera a que {0} empiece.", data.from.n) : slow ? $t("{0} no está en la sala. Avísale que ya llegaste.", data.from.n) : $t("Esperando a {0}…", data.from.n)}
      </p>
      <div className="w-full flex flex-wrap justify-center gap-2 mt-4">
        {Array.from({ length: MAX }, (_, i) => {
          const x = seats[i], mine = x?.s === R.current.s, p = mine ? me : x?.p;
          return x ? (
            <div key={x.s} data-testid="seat" className="relative w-[30%] rounded-[18px] border px-1 pt-2 pb-2 flex flex-col items-center" style={{ background: mine ? "rgba(63,208,168,.12)" : "rgba(255,255,255,.06)", borderColor: mine ? "rgba(63,208,168,.5)" : "rgba(255,255,255,.13)" }}>
              <Axo morph={p.m} acc={p.a} expr={mine ? "celebrate" : "happy"} size={68} full live />
              <span className="text-[13px] font-extrabold truncate max-w-full mt-0.5">{mine ? $t("Tú") : p.n}</span>
              <span className="text-[11px] font-bold leading-tight" style={{ color: x.b ? "#C9B8F7" : "#3FD0A8" }}>{x.b ? $t("Bot · {0}", BOT_LEVELS[x.b].label) : $t("✅ Listo")}</span>
              {host && x.b && <button onClick={() => dropBot(x.s)} aria-label={$t("Quitar a {0}", p.n)} className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-[#0B1C29] border border-white/25 flex items-center justify-center"><X size={14} /></button>}
            </div>
          ) : (
            <button key={i} disabled={!host} onClick={addBot} data-testid="add-bot" className="w-[30%] min-h-[122px] rounded-[18px] border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 text-[#9FB3C2]">
              {host ? <><Plus size={20} /><span className="text-[12px] font-bold leading-tight">{$t("Agregar bot")}</span></> : <span className="text-[12px] font-bold">{$t("Lugar libre")}</span>}
            </button>
          );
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
        {$t("🔥 Si tienes la burbuja, toca el significado correcto para pasarla.")}<br />
        {$t("🫧 Crece y nadie sabe cuándo truena: a quien le truene, sale.")}<br />
        {$t("🏆 Gana el último que quede. Fallar te quita tiempo.")}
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
