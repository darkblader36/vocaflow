import React, { useEffect, useRef, useState } from "react";
import { X, Swords, Share2, Volume2, Zap, Wifi, WifiOff, RotateCcw } from "lucide-react";
import Axo from "../components/Axo";
import Tag from "../components/Tag";
import BubbleBattle from "../components/BubbleBattle";
import BattleShareCard from "../components/BattleShareCard";
import DuelArena from "../components/DuelArena";
import PenaltyGame from "../components/PenaltyGame";
import Countdown from "../components/Countdown";
import ConfirmExit from "../components/ConfirmExit";
import { Roma } from "../components/Practice";
import { fit } from "../lib/fit";
import { speakWord, speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { track } from "../lib/track";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { langTag } from "../lib/course";
import { BOT_LEVELS, BOT_NAME, badgesFor, shareLink } from "../lib/challenge";
import { friendList } from "../lib/friends";
import { playerId, findRival } from "../lib/player";
import { joinChannel, isLive, onLive } from "../lib/live";
import {
  LIFE, WRONG_MS, OK_MS, BEAT, GONE_MS, BOT_LIVE, makeDeck, newCode, duelUrl, cleanState, verdict, askOnline, inviteFriend, cancelInvite,
} from "../lib/liveDuel";
import { SHOTS, myPool, makeKicks, tally } from "../lib/penalty";
import { CHALLENGE_XP } from "../hooks/useProgress";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const OPT = {
  idle: { background: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.13)" },
  ok: { background: "rgba(63,208,168,.2)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.16)", borderColor: "#FF8FAB" },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.45 },
};
const FRESH = { rd: 0, r: 0, c: 0, a: 0, f: null, e: false, bye: false, n: 0, q: [] };
const newSession = () => Math.random().toString(36).slice(2, 12);
const makeRival = (lv) => ({ n: BOT_NAME, m: "lavanda", a: ["visor"], b: BOT_LEVELS[lv].skin });

// Juegos 1 vs 1 en vivo: "duel" (burbujas) y "goal" (penales); cambia solo la partida. data: { game, y además
//  mode: "host" } (abre la sala) · { mode: "join", code, from } (entra) · { mode: "bot", level }.
// call = otra invitación en vivo que llegó mientras espero; onBusy avisa si estoy ocupado (jugando) o solo esperando.
export default function LiveDuelScreen({ data, store, online = {}, call, onJoin, onBusy, onClose }) {
  const [bot, setBot] = useState(data.mode === "bot" ? data.level : null);
  const [code] = useState(() => data.code || newCode());
  const [name, setName] = useState("");
  const host = data.mode !== "join";
  const game = data.game || "duel", goal = game === "goal", room = `${game}:${code}`;
  const myName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : store.axo.name || "Axo";
  const me = { n: myName, m: store.axo.morph, a: store.axo.acc, b: store.bubbleSkin, u: playerId(), l: lang };

  const [phase, setPhase] = useState(data.mode === "bot" ? "ready" : "lobby"); // lobby → ready → play → result
  const [them, setThem] = useState(null); // último estado del rival
  const [mine, setMine] = useState(FRESH);
  const [live, setLive] = useState(false);
  const [slow, setSlow] = useState(false); // lleva mucho sin conectarse o sin que aparezca nadie
  const [full, setFull] = useState(null); // "full" | "own"
  const [quiet, setQuiet] = useState(false); // el rival no da señales
  const [end, setEnd] = useState(null); // { won, why, left, right, rec, reward, missed }
  const [invited, setInvited] = useState([]);
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState("");

  // Lo que necesitan los mensajes y relojes sin esperar a que se vuelva a dibujar.
  const R = useRef({ s: newSession(), me: FRESH, them: null, seen: 0, over: true, phase, t0: 0, missed: new Set(), kicks: null, pool: null });
  if (goal && !R.current.pool) R.current.pool = myPool(store);
  const first = host === (R.current.me.r % 2 === 1); // penales: quién tira primero se alterna en cada partida
  R.current.phase = phase;
  const chan = useRef(null), arena = useRef(null), cardRef = useRef(me), botRef = useRef(bot);
  cardRef.current = me;
  const storeRef = useRef(store); // los relojes viven toda la pantalla: siempre el progreso de ahora
  storeRef.current = store;
  const gameKey = () => { const S = R.current; return botRef.current ? `v:${S.s}:${S.me.r}` : `${goal ? "p" : "v"}:${code}:${S.me.r}:${[S.s, S.them.s].sort().join("")}`; };

  const say = () => chan.current?.send("s", { ...R.current.me, p: cardRef.current, s: R.current.s, v: (!R.current.them?.bye && R.current.them?.s) || null, h: host,
    ...(goal && host && R.current.kicks ? { d: R.current.kicks } : {}), ...(goal && !host && R.current.phase !== "play" ? R.current.pool : {}) });
  const update = (patch) => { R.current.me = { ...R.current.me, ...patch }; setMine(R.current.me); say(); };

  const finish = (result, why) => {
    const S = R.current;
    if (S.over) return;
    S.over = true;
    stopSpeech();
    const won = result === "win", isBot = !!botRef.current;
    const rival = S.them.p, store = storeRef.current;
    const rec0 = !isBot && findRival(store.rivals, rival);
    const rec = isBot ? null : { w: (rec0?.w || 0) + (won ? 1 : 0), l: (rec0?.l || 0) + (won ? 0 : 1) };
    const count = why !== "net";
    const note = (s) => $t("{0} de {1} respuestas", s.c, Math.max(s.a, s.c));
    if (goal) { const t = tally(S.kicks, S.me.q, S.them.q, host === (S.me.r % 2 === 1), host); S.me = { ...S.me, c: t.goals[0], a: t.saves[0] }; S.them = { ...S.them, c: t.goals[1], a: t.saves[1] }; }
    const under = goal ? (s) => $t("Atajadas: {0}", s.a) : note;
    const res = {
      won, why, rec, missed: [...S.missed], reward: count && store.challengeRewardsLeft > 0,
      left: { ...cardRef.current, p: S.me.c, note: under(S.me) }, right: { ...rival, p: S.them.c, note: under(S.them) },
    };
    if (count) {
      store.recordLive({ key: gameKey(), rival: isBot ? null : rival, won, missed: [...S.missed].map((w) => w.id) });
      const streak = won ? store.duelStats.streak + 1 : 0;
      setTimeout(() => store.unlockBadges(badgesFor(isBot ? { won, bot: botRef.current } : { won, mode: "friend", streak })), 5600);
    }
    track("duel", `${goal ? "goal" : "live"}${isBot ? "_bot" : ""}`);
    setTimeout(() => { setEnd(res); setPhase("result"); setQuiet(false); }, why || goal ? 0 : 900);
  };

  const begin = () => { // empieza una partida (los dos están listos)
    const S = R.current;
    S.me = { ...FRESH, r: S.me.rd, rd: S.me.rd }; S.over = false; S.seen = Date.now(); S.t0 = 0; S.missed = new Set();
    if (S.them) S.them = { ...S.them, r: S.me.r, c: 0, a: 0, f: null, e: false, n: botRef.current ? 99 : 0, q: [] };
    setThem(S.them); setMine(S.me); setEnd(null); setPhase("play"); say();
  };

  // Penales: quien abrió la sala escoge las palabras (que los dos ya estudiaron) y las manda al decir que está listo.
  const start = (d) => { const S = R.current; if (goal && !host) { if (!d.kicks) return; S.kicks = d.kicks; } begin(); };

  // Llegó el estado del rival.
  const receive = (raw) => {
    const S = R.current;
    // Un latido de la partida anterior no trae nada de esta.
    const d = S.over || raw.r === S.me.r ? raw : { ...raw, c: 0, a: 0, f: null, e: false, n: 0, q: [] };
    if (d.p.u && d.p.u === playerId()) { if (!host) setFull("own"); return; }
    if (S.them && d.s !== S.them.s) { // alguien más: o es un tercero, o el mismo amigo que volvió a entrar
      const same = d.p.u && d.p.u === S.them.p.u;
      if (!same && !S.them.bye) { if (host) say(); return; }
      if (!S.over) return; // a media partida nadie toma su lugar
    }
    if (d.bye && S.them?.s !== d.s) return; // se fue antes de que lo viera
    if (!host && !d.h) return; // el invitado solo escucha a quien abrió la sala
    if (host && d.h) return;
    if (!host && d.v && d.v !== S.s) { if (!S.them) setFull("full"); return; }
    if (!host) setFull(null);
    const before = S.them;
    if (raw.pool?.w || !before || before.s !== d.s) S.theirPool = raw.pool; // solo viene mientras no juega
    S.them = d; S.seen = Date.now(); setQuiet(false);
    if (!before || before.s !== d.s) {
      if (before) { S.me = { ...FRESH }; setMine(S.me); }
      sfx("reveal"); setPhase("ready"); say();
    } else if (!before.v) say();
    setThem(d);
    if (!S.over) {
      if (d.r === S.me.r) {
        if (d.c > before.c && !d.bye) arena.current?.hit("right", LIFE - d.c);
        if (d.f != null && !S.me.e) { S.me = { ...S.me, e: true }; setMine(S.me); say(); }
      }
      const v = d.bye ? "win" : verdict(S.me, d, host);
      if (v) finish(v, d.bye ? "left" : null);
    } else if (S.phase !== "play" && !d.bye && S.me.rd > S.me.r && d.rd === S.me.rd) start(d);
  };
  const receiveRef = useRef(receive);
  receiveRef.current = receive;

  // La sala: un canal con el código; cada quien repite su estado cada 2 s.
  useEffect(() => {
    if (data.mode === "bot") return undefined;
    const ch = joinChannel(room, (event, raw) => {
      if (event !== "s" || botRef.current) return;
      const d = cleanState(raw);
      if (d) receiveRef.current(d);
    });
    chan.current = ch;
    const offLive = onLive(() => { const on = isLive(room); setLive(on); if (on && !botRef.current) say(); });
    const beat = setInterval(() => { if (!botRef.current) say(); }, BEAT);
    const t = setTimeout(() => setSlow(true), 9000);
    return () => { if (!botRef.current) { R.current.me = { ...R.current.me, bye: true }; say(); } clearInterval(beat); clearTimeout(t); offLive(); ch.leave(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Vigila que los dos sigan ahí. Si quien se fue soy yo (cambié de app), el hueco entre latidos me delata.
  useEffect(() => {
    let last = Date.now(), down = 0;
    const t = setInterval(() => {
      const now = Date.now(), S = R.current, gap = now - last;
      last = now;
      if (botRef.current || S.over || !S.them) return;
      if (gap > GONE_MS) { finish("lose", "away"); return; }
      if (gap > 3000) S.seen = now; // acabo de volver: se le da tiempo al rival de contestar
      if (!isLive(room)) { down += gap; setQuiet(true); if (down > GONE_MS) finish("lose", "net"); return; }
      if (down) { down = 0; S.seen = now; }
      const silent = now - S.seen;
      setQuiet(silent > 5000);
      if (silent > GONE_MS || (S.me.f != null && silent > 4500)) finish("win", S.me.f != null ? null : "left");
    }, 500);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Amigos conectados: se pregunta al abrir y cada 15 s mientras espero.
  const friends = friendList(store).filter((r) => r.friend === "ok" && r.u);
  useEffect(() => {
    if (!host || phase !== "lobby") return undefined;
    askOnline(friends);
    const t = setInterval(() => askOnline(friends), 15000);
    return () => clearInterval(t);
  }, [phase, friends.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onBusy?.(phase !== "lobby"); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const invitedRef = useRef([]);
  invitedRef.current = invited;
  // Al empezar con alguien o irme, las invitaciones pendientes se quitan solas.
  const withdraw = () => invitedRef.current.forEach((u) => u !== R.current.them?.p.u && cancelInvite(u, code));
  useEffect(() => { if (phase !== "lobby" && invitedRef.current.length) withdraw(); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (R.current.phase === "lobby") withdraw(); stopSpeech(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Burbu -----
  const playBot = (level) => {
    const S = R.current;
    if (S.them && !botRef.current) { S.me = { ...S.me, bye: true }; say(); }
    botRef.current = level; setBot(level);
    S.them = { ...FRESH, p: makeRival(level), s: "bot" }; S.me = { ...FRESH, r: S.me.r, rd: S.me.r + 1 };
    if (goal) S.kicks = makeKicks(S.pool, S.pool);
    begin();
  };
  useEffect(() => { if (data.mode === "bot") playBot(data.level); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const botGo = () => {
    const [min, max] = BOT_LIVE[botRef.current], S = R.current, round = S.me.r;
    const step = () => setTimeout(() => {
      if (S.over || S.me.r !== round || !botRef.current) return;
      const c = S.them.c + 1;
      S.them = { ...S.them, c, a: S.them.a + (Math.random() < 0.8 ? 1 : 2) };
      setThem(S.them);
      arena.current?.hit("right", LIFE - c);
      if (c >= LIFE) finish("lose"); else step();
    }, min + Math.random() * (max - min));
    step();
  };

  const onHit = () => {
    const S = R.current;
    if (S.over || S.me.e) return;
    const c = S.me.c + 1;
    arena.current?.hit("left", LIFE - c);
    update({ c, a: S.me.a + 1, ...(c >= LIFE ? { f: Math.round(performance.now() - S.t0) } : {}) });
    if (c >= LIFE) { const v = botRef.current ? "win" : verdict(S.me, S.them, host); if (v) finish(v); }
  };
  const onMiss = (word) => { R.current.missed.add(word); update({ a: R.current.me.a + 1 }); };

  const ready = () => {
    const S = R.current;
    if (botRef.current) { playBot(botRef.current); return; }
    if (!store.onboarded && name.trim()) store.setAxoName(name);
    sfx("whoosh");
    if (goal && host && S.me.rd === S.me.r) S.kicks = makeKicks(S.pool, S.theirPool || S.them.pool);
    update({ rd: S.me.r + 1 });
    if (S.them && !S.them.bye && S.them.rd === S.me.rd) start(S.them);
  };

  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const sendLink = async () => {
    const r = await shareLink(goal ? $t("⚽ ¡Te reto a unos penales EN VIVO en VocaFlow! Entra ahora, te espero:") : $t("⚔️ ¡Te reto a un duelo de burbujas EN VIVO en VocaFlow! Entra ahora, te espero:"), duelUrl(code, me, game));
    if (r === "copied") flash($t("¡Enlace copiado! Pégalo en WhatsApp"));
    else if (r === "fail") flash($t("No se pudo compartir el enlace"));
  };
  const close = () => { if (phase === "play" && !R.current.over) { setAsking(true); return; } onClose(); };
  const quit = () => {
    if (!R.current.over) { const S = R.current; S.over = true; if (!bot) store.recordLive({ key: gameKey(), rival: S.them.p, won: false, missed: [...S.missed].map((w) => w.id) }); }
    onClose();
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap">{toast}</div>}
      {asking && <ConfirmExit axo={store.axo} title={$t("¿Salir del duelo?")} text={bot ? $t("Es un entrenamiento: no pierdes nada.") : $t("Si sales, {0} gana el duelo.", them?.p.n)} onStay={() => setAsking(false)} onLeave={quit} />}
    </div>
  );
  const closeBtn = <button onClick={close} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;
  const tag = <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center justify-center gap-1.5"><Swords size={14} /> {bot ? $t("ENTRENAMIENTO · {0}", BOT_LEVELS[bot].label.toUpperCase()) : goal ? $t("PENALES EN VIVO") : $t("DUELO EN VIVO")}</p>;
  const botRow = (title) => (
    <div className="w-full mt-4">
      <p className="text-[12.5px] font-bold text-[#9FB3C2] text-left">{title}</p>
      <div className="grid grid-cols-3 gap-2 mt-1.5">
        {Object.entries(BOT_LEVELS).map(([lv, L]) => (
          <button key={lv} onClick={() => playBot(lv)} className="h-11 rounded-2xl font-extrabold text-[14px] border border-white/15 bg-white/[.06]">{L.label}</button>
        ))}
      </div>
    </div>
  );
  const nameBox = !store.onboarded && (
    <label className="mt-4 block w-full text-left">
      <span className="text-[13px] font-bold text-[#9FB3C2]">{$t("Nombre de tu Axo (opcional)")}</span>
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Axo"
        className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
    </label>
  );
  const rules = (
    <div className="w-full mt-4 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed text-left">
      {goal ? <>
        {$t("⚽ {0} tiros cada quien: toca la esquina con el significado correcto.", SHOTS)}<br />
        {$t("🧤 Cuando atajas, toca esa esquina antes que tu rival.")}<br />
        {$t("📚 Los dos ven la misma palabra, de las que ambos ya estudiaron.")}
      </> : <>
      {$t("🫧 Cada acierto le lanza una burbuja a tu rival.")}<br />
      {$t("❤️ Gana quien acierte {0} primero (más o menos 1 minuto).", LIFE)}<br />
      {$t("📚 A cada quien le tocan sus propias palabras.")}
      </>}
    </div>
  );

  // ----- Sala de espera -----
  if (phase === "lobby") {
    const from = data.from;
    const isOn = (r) => online[r.u] && Date.now() - online[r.u].at < 40000 ? online[r.u] : null;
    const list = [...friends].sort((a, b) => !!isOn(b) - !!isOn(a));
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        {tag}
        <div className="mt-2">{host ? <Axo morph={me.m} acc={me.a} expr="celebrate" size={112} full live /> : <Axo morph={from.m} acc={from.a} expr="wink" size={112} full live />}</div>
        <p className="text-2xl font-black mt-1">{host ? (goal ? $t("Penales") : $t("Duelo de burbujas")) : <><span className="text-[#3FD0A8]">{from.n}<Tag u={from.u} /></span> {$t("te reta")}</>}</p>
        {full ? (
          <p className="text-[15px] text-[#FFD0DC] font-bold mt-3">{full === "own" ? $t("Este es tu propio enlace. Mándaselo a un amigo.") : $t("Este duelo ya empezó con otra persona.")}</p>
        ) : (
          <p className="text-[13.5px] font-bold mt-2 flex items-center gap-2" style={{ color: live ? "#3FD0A8" : "#FFC37A" }} data-testid="room" data-live={live ? 1 : 0}>
            {live ? <Wifi size={15} /> : <WifiOff size={15} />}
            {!live ? (slow ? $t("Sin internet. Intenta otra vez.") : $t("Conectando…")) : host ? $t("Sala abierta. Invita a alguien.") : $t("Esperando a {0}…", from.n)}
          </p>
        )}
        {!host && live && slow && !full && <p className="text-[13.5px] text-[#C9D6E0] mt-2">{$t("{0} no está en la sala. Avísale que ya llegaste.", from.n)}</p>}
        {call && call.code !== code && (
          <button onClick={() => onJoin(call)} data-testid="live-call" className="w-full mt-4 rounded-[18px] border border-[#F5B83D]/60 px-3 py-2.5 flex items-center gap-3 text-left" style={{ background: "linear-gradient(160deg,#3A3270,#1B2145)" }}>
            <Axo morph={call.from.m} acc={call.from.a} expr="wink" size={44} />
            <span className="flex-1 min-w-0"><b className="block text-[15px] truncate">{call.from.n}</b><span className="block text-[12.5px] text-[#D9D4F2]">{call.game === "goal" ? $t("te reta a unos penales EN VIVO") : $t("te reta a un duelo EN VIVO")}</span></span>
            <span className="text-[12.5px] font-extrabold rounded-full px-3 py-2" style={GOLD}>{$t("Entrar")}</span>
          </button>
        )}
        {nameBox}
        {rules}
        {host && list.length > 0 && (
          <div className="w-full mt-4 text-left">
            <p className="text-[12.5px] font-bold text-[#9FB3C2] mb-1.5">{$t("Invita a un amigo:")}</p>
            <div className="flex flex-col gap-1.5">
              {list.map((r) => {
                const on = isOn(r), sent = invited.includes(r.u);
                return (
                  <div key={r.u} className="rounded-2xl bg-white/[.05] border border-white/10 px-3 py-2 flex items-center gap-3">
                    <Axo morph={r.m || "leucistico"} acc={r.a || []} size={38} />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[14.5px] font-extrabold truncate">{r.name}<Tag u={r.u} /></span>
                      <span className="flex items-center gap-1.5 text-[12px] font-bold" style={{ color: on ? (on.busy ? "#FFC37A" : "#3FD0A8") : "#7F95A6" }}>
                        <i className="w-2 h-2 rounded-full" style={{ background: "currentColor" }} />{on ? (on.busy ? $t("Ocupado en una lección o reto") : $t("En la app ahora")) : $t("Sin conexión")}
                      </span>
                    </span>
                    {on && <button disabled={!live || sent} onClick={() => { setInvited((l) => [...l, r.u]); sfx("throw"); inviteFriend(r.u, code, me, game); setTimeout(() => setInvited((l) => l.filter((u) => u !== r.u)), 20000); }}
                      className="h-9 px-3.5 rounded-full text-[12.5px] font-extrabold disabled:opacity-60" style={GOLD}>{sent ? $t("Invitado…") : $t("Invitar")}</button>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="flex-1" />
        {host && (
          <button onClick={sendLink} disabled={!live} className="w-full mt-5 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2 disabled:opacity-60" style={GOLD}>
            <Share2 size={19} /> {$t("Mandar enlace para entrar")}
          </button>
        )}
        {host && <p className="text-[12px] text-[#9FB3C2] mt-1.5">{$t("No cierres esta pantalla: el duelo empieza cuando los dos estén aquí.")}</p>}
        {botRow($t("¿Nadie disponible? Juega contra Burbu:"))}
      </div>
    );
  }

  // ----- Los dos en la sala -----
  if (phase === "ready" && them) {
    const waiting = mine.rd > mine.r, gone = them.bye;
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        {tag}
        <div className="w-full flex items-end justify-center gap-3 mt-5">
          {[{ p: me, l: $t("Tú"), on: waiting, flip: true }, { p: them.p, l: them.p.n, on: them.rd > them.r }].map((x, i) => (
            <div key={i} className="w-[44%] flex flex-col items-center">
              <div style={{ transform: x.flip ? "scaleX(-1)" : undefined }}><Axo morph={x.p.m} acc={x.p.a} expr={x.on ? "celebrate" : "happy"} size={116} full live mirror={x.flip} /></div>
              <p className="text-[17px] font-black truncate max-w-full mt-1">{x.l}</p>
              {x.p.l && <p className="text-[12px] font-bold text-[#9FD8FF]">{langTag(x.p.l)}</p>}
              <p className="text-[12.5px] font-extrabold mt-1" style={{ color: x.on ? "#3FD0A8" : "#7F95A6" }}>{x.on ? $t("✅ Listo") : i ? $t("Esperando…") : "\u00a0"}</p>
            </div>
          ))}
        </div>
        {rules}
        {nameBox}
        <div className="flex-1" />
        {gone ? <><p className="mt-5 font-bold text-[#FFD0DC]">{$t("{0} salió de la sala.", them.p.n)}</p>{botRow($t("¿Nadie disponible? Juega contra Burbu:"))}</> : (
          <button onClick={ready} disabled={waiting} data-testid="ready" className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-60" style={GOLD}>
            <Swords size={20} /> {waiting ? $t("Esperando a {0}…", them.p.n) : $t("¡Empezar!")}
          </button>
        )}
      </div>
    );
  }

  // ----- Penales -----
  if (phase === "play" && them && goal) {
    return shell(
      <PenaltyGame key={mine.r} kicks={R.current.kicks} first={first} host={host} me={me} rival={them.p} mine={mine} them={them} bot={bot} frozen={R.current.over}
        before={<div className="-ml-1 -mr-1 -mt-1 flex-none">{closeBtn}</div>} notice={quiet && (live ? $t("Esperando a {0}…", them.p.n) : $t("Conectando…"))}
        onReady={(n) => update({ n })} onAnswer={(k, x) => { const S = R.current; if (!S.over && S.me.q.length === k) update({ q: [...S.me.q, x] }); }} onMiss={(w) => R.current.missed.add(w)}
        onBot={(k, x) => { const S = R.current; if (S.over || S.them.q.length !== k) return; S.them = { ...S.them, q: [...S.them.q, x] }; setThem(S.them); }}
        onEnd={(won) => finish(won ? "win" : "lose")} />
    );
  }

  // ----- Pelea -----
  if (phase === "play" && them) {
    return shell(
      <>
        <div className="px-4 pt-3">
          <DuelArena key={mine.r} ref={arena} left={me} right={them.p} max={LIFE} before={<div className="-mr-1 flex-none">{closeBtn}</div>}
            notice={quiet && (live ? $t("Esperando a {0}…", them.p.n) : $t("Conectando…"))} />
        </div>
        <Round key={`q${mine.r}`} store={store} frozen={mine.e || mine.c >= LIFE} onGo={() => { R.current.t0 = performance.now(); R.current.seen = Date.now(); if (botRef.current) botGo(); }} onHit={onHit} onMiss={onMiss} />
      </>
    );
  }

  // ----- Resultado -----
  if (phase === "result" && end) {
    const { won, why, left, right } = end;
    const waiting = !bot && mine.rd > mine.r, gone = !bot && (them.bye || !!why);
    const title = won ? $t("¡GANASTE!") : why === "net" ? $t("Se perdió la conexión") : right.p - left.p <= (goal ? 1 : 2) && !why ? $t("¡PERDISTE POR POCO!") : $t("ESTA VEZ GANÓ");
    const because = why === "left" ? $t("{0} salió del duelo.", right.n) : why === "away" ? $t("Saliste de la app durante el duelo.") : why === "net" ? $t("Este duelo no cuenta.") : null;
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full items-center">{closeBtn}<div className="flex-1 -ml-8">{tag}</div></div>
        {why === "net" ? <div className="mt-6 flex flex-col items-center"><Axo morph={me.m} acc={me.a} expr="sad" size={124} full live /><p className="text-2xl font-black mt-2">{title}</p></div> : (
          <BubbleBattle left={left} right={right} outcome={won ? "left" : "right"}
            banner={<>
              <p className={`bb-banner text-[30px] font-black ${won ? "text-[#F5B83D]" : "text-[#FF8FAB]"}`}>{title}</p>
              {won && !bot && <p className="bb-banner text-[14px] font-extrabold text-[#F5B83D] -mt-1">{$t("🐚 +1 concha por ganar")}</p>}
            </>} />
        )}
        {because && <p className="text-[14px] font-bold text-[#C9D6E0] mt-1">{because}</p>}
        {end.rec && why !== "net" && <p className="mt-2 text-[13px] font-bold rounded-full px-3.5 py-1.5 bg-white/[.07] border border-white/10">{$t("Historial:")} <span className="text-[#3FD0A8]">{$t("Tú {0}", end.rec.w)}</span> – <span className="text-[#FF8FAB]">{end.rec.l} {right.n}</span></p>}
        {end.reward && <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full"><Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP</div>}
        {!gone && (
          <button onClick={ready} disabled={waiting} data-testid="again" className="w-full mt-4 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2 disabled:opacity-60" style={GOLD}>
            <RotateCcw size={18} /> {waiting ? $t("Esperando a {0}…", right.n) : !bot && them.rd > them.r ? $t("¡{0} quiere la revancha!", right.n) : $t("Otra vez")}
          </button>
        )}
        {gone && !because && <p className="mt-4 text-[14px] font-bold text-[#C9D6E0]">{$t("{0} salió de la sala.", right.n)}</p>}
        {end.missed.length > 0 && (
          <div className="w-full mt-4 text-left rounded-[18px] bg-white/[.05] border border-white/10 px-4 py-3">
            <p className="text-[12.5px] font-bold text-[#9FB3C2]">{$t("Palabras que se te fueron (toca para oírlas):")}</p>
            {end.missed.slice(0, 8).map((w) => (
              <button key={w.id} data-nosfx onClick={() => speakWord(w.en)} className="w-full flex items-center gap-2 py-1.5 text-left">
                <Volume2 size={15} color="#3FD0A8" className="flex-none" /><b {...target()} className="text-[15px]">{w.en}</b><span className="text-[13.5px] text-[#C9D6E0] truncate">{w.es}</span>
              </button>
            ))}
          </div>
        )}
        {why !== "net" && (
          <BattleShareCard className="mt-3"
            data={{
              kind: "duel", label: bot ? $t("Entrenamiento") : goal ? $t("Penales en vivo") : $t("Duelo en vivo"),
              players: [{ ...left, me: true }, { ...right, me: false }],
              title: won ? $t("¡Le gané a {0}!", right.n) : $t("{0} me ganó… ¡por ahora!", right.n),
              titleColor: won ? "#F5B83D" : "#FF8FAB", detail: `${left.p} – ${right.p}`,
              tally: end.rec ? $t("Historial: Yo {0} – {1} {2}", end.rec.w, end.rec.l, right.n) : null, dueler: null,
            }}
            text={won ? $t("🫧 ¡Le gané a {0} en VocaFlow! {1} – {2}. ¿Tú me ganas?", right.n, left.p, right.p) : $t("😅 {0} me ganó en VocaFlow ({1} – {2}). ¡La revancha es mía!", right.n, right.p, left.p)} />
        )}
        {(bot || gone) && botRow($t("Jugar otra vez contra Burbu:"))}
        <button onClick={onClose} className="w-full mt-3 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">
          {store.onboarded ? $t("Volver a Retos") : $t("¡Quiero aprender inglés!")}
        </button>
      </div>
    );
  }
  return shell(null);
}

// Preguntas sin fin: la palabra siempre sale escrita y con su audio; se elige su significado. Fallar enseña la respuesta y cuesta 1.5 s.
function Round({ store, frozen, onGo, onHit, onMiss }) {
  const [deck] = useState(() => makeDeck(store));
  const [q, setQ] = useState(() => deck.next());
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [going, setGoing] = useState(false);
  const [combo, setCombo] = useState(0);
  const tg = LANGS[lang].teaches;
  const timer = useRef(null);
  useEffect(() => { preloadWords(deck.words.map((w) => w.en), tg); return () => { clearTimeout(timer.current); stopSpeech(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (going) speakLater(q.word.en, 60); }, [n, going]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (o) => {
    if (picked || !going || frozen) return;
    const ok = o.id === q.word.id;
    setPicked(o.id); setCombo(ok ? combo + 1 : 0);
    if (ok) onHit(); else { stopSpeech(); sfx("wrong"); onMiss(q.word); deck.again(q); speakLater(q.word.en, 200); }
    timer.current = setTimeout(() => { stopSpeech(); setPicked(null); setQ(deck.next()); setN((x) => x + 1); }, ok ? OK_MS : WRONG_MS);
  };
  return (
    <div className="flex-1 min-h-0 flex flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom))]">
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center relative">
        <p className="text-[14px] font-bold text-[#9FB3C2]">{$t("¿Qué significa?")}</p>
        <p {...target()} {...fit(q.word.en, 44, 310, 0.4)} data-testid="word" className="text-[44px] font-black mt-2 leading-tight">{q.word.en}</p>
        <Roma word={q.word} size={18} />
        {combo >= 3 && <span key={combo} className="bb-banner absolute top-2 right-0 px-2.5 py-1 rounded-full bg-[#FF8F3D]/20 text-[#FFB070] text-[12.5px] font-bold">{$t("🔥 Racha x{0}", combo)}</span>}
      </div>
      <div className="grid grid-cols-2 gap-2.5" data-testid="options" data-answer={window.__vfTest ? q.options.findIndex((o) => o.id === q.word.id) : undefined}>
        {q.options.map((o) => {
          const st = !picked ? "idle" : o.id === q.word.id ? "ok" : o.id === picked ? "bad" : "dim";
          return (
            <button key={`${n}:${o.id}`} data-nosfx onClick={() => answer(o)} className="rounded-[18px] border-2 px-2 py-2 min-h-[72px] flex flex-col items-center justify-center gap-0.5" style={OPT[st]}>
              <span className="text-[26px] leading-none">{o.emoji}</span>
              <span className="text-[15px] font-bold leading-tight">{o.es}</span>
            </button>
          );
        })}
      </div>
      <Countdown onDone={() => { onGo(); setGoing(true); }} />
    </div>
  );
}
