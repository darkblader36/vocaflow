import React, { useEffect, useMemo, useRef, useState } from "react";
import Axo from "./Axo";
import Boss from "./Boss";
import Countdown from "./Countdown";
import { bubbleSvg, bubbleGlow, splash } from "./BubbleBattle";
import { Roma } from "./Practice";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { bossPoint } from "../lib/bosses";
import { attackFx, attackHit } from "../lib/bossAttack";
import { makeDeck, OK_MS, WRONG_MS } from "../lib/liveDuel";
import { HEARTS, HIT, giantNeed, giantHit, phaseOf, isOver, LATE } from "../lib/raid";

// Jefe en equipo: el jefe arriba, el equipo abajo y mi pregunta. La pelea (token T) la lleva un solo celular; aquí se dibuja
// lo que cambió entre un estado y el siguiente. onAct("r" golpe | "b" defensa | "w" no alcancé a defenderme | "f" fallo, palabra) avisa lo que hago yo.
// T.at = cuándo llegó este estado (para seguir los relojes sin esperar al siguiente).
const OPT = {
  idle: { background: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.2)" },
  def: { background: "rgba(255,143,171,.12)", borderColor: "rgba(255,143,171,.65)" },
  ok: { background: "rgba(63,208,168,.24)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.2)", borderColor: "#FF8FAB" },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.35 },
};
const MOVES = ["bb-throw", "bb-hit-light", "bb-cheer"];
const FLIGHT = 480;
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export default function RaidGame({ token: T, seats, mySeat, store, bossName, onAct, onEnd, before, notice }) {
  const n = seats.length, tg = LANGS[lang].teaches;
  const deck = useMemo(() => makeDeck(store, T.c), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [q, setQ] = useState(() => deck.next());
  const [picked, setPicked] = useState(null);
  const [go, setGo] = useState(false);
  const [boss, setBoss] = useState({ face: "angry", cls: "", rig: "" });
  const [faces, setFaces] = useState({});
  const [hp, setHp] = useState(T.hp); // la barra baja cuando revienta la burbuja
  const [now, setNow] = useState(Date.now());
  const [shout, setShout] = useState(null); // aviso grande: { id, text, color }
  const [ko, setKo] = useState(false);
  const blocked = useRef(0); // último ataque que ya bloqueé
  const missed = useRef(0); // último ataque del que ya no alcancé a defenderme
  const aimed = useRef({ i: 0, at: 0 }); // el ataque de ahora y cuándo empezó en mi pantalla
  const stage = useRef(null), fx = useRef(null), bossEl = useRef(null), axos = useRef([]);
  const timers = useRef([]), prev = useRef(T), live = useRef(T), busy = useRef(null);
  live.current = T;
  // Mi reloj del ataque nunca se adelanta: si un mensaje llega más rápido que otro, no pierdo tiempo.
  if (T.mv) { const at = T.at - T.mv.u; aimed.current = aimed.current.i === T.mv.i ? { i: T.mv.i, at: Math.max(aimed.current.at, at) } : { i: T.mv.i, at }; }
  const later = (ms, f) => { const t = setTimeout(() => { if (stage.current) f(); }, ms); timers.current.push(t); return t; };

  useEffect(() => {
    preloadWords(deck.words.map((w) => w.en), tg);
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => { clearInterval(t); timers.current.forEach(clearTimeout); stopSpeech(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const trapped = T.pl[mySeat].h <= 0; // sin corazones: no se puede contestar hasta que el equipo me libere
  useEffect(() => { if (go && !trapped && !isOver(live.current)) speakLater(q.word.en, 60); }, [q, go, trapped]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (trapped) { stopSpeech(); setPicked(null); setQ(deck.next()); } }, [trapped]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Dibujo -----
  const rel = (el, x, y) => { const a = el.getBoundingClientRect(), b = fx.current.getBoundingClientRect(); return { x: a.left - b.left + a.width * x, y: a.top - b.top + a.height * y }; };
  const bossAt = (name) => rel(bossEl.current, ...bossPoint(T.c, name));
  const axoAt = (i, x = 0.5, y = 0.4) => rel(axos.current[i], x, y);
  const shake = () => { const e = stage.current; if (!e) return; e.classList.remove("bb-shake"); void e.offsetWidth; e.classList.add("bb-shake"); };
  const move = (i, cls) => { const e = axos.current[i]; if (!e) return; e.classList.remove(...MOVES); void e.offsetWidth; e.classList.add(cls); };
  const face = (i, f, ms) => { setFaces((s) => ({ ...s, [i]: f })); later(ms, () => setFaces((s) => (s[i] === f ? { ...s, [i]: null } : s))); };
  const pose = (p, ms) => { // el jefe hace algo y regresa a su pose
    if (busy.current === "end") return;
    clearTimeout(busy.current);
    setBoss((s) => ({ face: "angry", cls: "", rig: "", ...p, id: (s.id || 0) + 1 }));
    busy.current = later(ms, () => setBoss({ face: "angry", cls: "", rig: "" }));
  };
  const say = (text, color = "#F5B83D") => { const id = Math.random(); setShout({ id, text, color }); later(1500, () => setShout((s) => (s?.id === id ? null : s))); };
  const float = (p, text, color, size = 24) => {
    const el = document.createElement("b");
    el.className = "absolute pointer-events-none font-black";
    el.textContent = text;
    Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, color, fontSize: `${size}px`, textShadow: "0 2px 6px rgba(0,0,0,.7)" });
    fx.current.appendChild(el);
    el.animate([{ transform: "translate(-50%,0) scale(.5)", opacity: 0 }, { transform: "translate(-50%,-18px) scale(1.15)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-54px) scale(1)", opacity: 0 }], { duration: 950, easing: "ease-out", fill: "forwards" }).onfinish = () => el.remove();
  };
  const lob = (a, b, skin, size, ms, height) => {
    const el = document.createElement("i");
    el.className = "absolute pointer-events-none";
    Object.assign(el.style, { left: `${a.x - size / 2}px`, top: `${a.y - size / 2}px`, width: `${size}px`, height: `${size}px`, filter: `drop-shadow(0 0 8px ${bubbleGlow(skin)})` });
    el.innerHTML = bubbleSvg(skin);
    el.firstChild.setAttribute("width", size); el.firstChild.setAttribute("height", size);
    fx.current.appendChild(el);
    const frames = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return { transform: `translate(${(b.x - a.x) * k + Math.sin(Math.PI * k) * height}px, ${(b.y - a.y) * k}px) rotate(${k * 200}deg)` }; });
    el.animate(frames, { duration: ms, easing: "cubic-bezier(.35,.1,.6,1)", fill: "forwards" }).onfinish = () => el.remove();
  };
  const shoot = (i) => { // burbuja de ese Axo al jefe
    if (!axos.current[i] || busy.current === "end") return;
    move(i, "bb-throw"); face(i, "squint", 420);
    if (i === mySeat) sfx("throw");
    const to = bossAt("head"), b = { x: to.x + (i - (n - 1) / 2) * 16, y: to.y + 14 + (i % 2) * 16 };
    lob(axoAt(i, 0.5, 0), b, seats[i].p.b || "classic", 34, FLIGHT, (i - (n - 1) / 2) * 18);
    later(FLIGHT, () => {
      splash(fx.current, b, 0, { scale: 0.55, text: null });
      if (i === mySeat) sfx("pop");
      float({ x: b.x + 26, y: b.y - 6 }, `-${HIT}`, i === mySeat ? "#F5B83D" : "#fff", i === mySeat ? 25 : 18);
      if (!live.current.mv) pose({ face: "hit" }, 300);
    });
  };
  const giant = () => {
    const from = { x: fx.current.clientWidth / 2, y: axoAt(0, 0.5, -0.1).y }, to = bossAt("head");
    seats.forEach((_, i) => { if (live.current.pl[i].h && !live.current.pl[i].x) { move(i, "bb-throw"); face(i, "celebrate", 1200); } });
    say($t("¡BURBUJA GIGANTE!")); sfx("throw");
    lob(from, to, seats[mySeat]?.p.b || "classic", 118, 650, 0);
    later(650, () => {
      splash(fx.current, to, 0, { scale: 1.7, text: $t("¡PLOP!") }); sfx("pop"); shake();
      float({ x: to.x + 50, y: to.y }, `-${giantHit(T.pl.filter((p) => !p.x).length)}`, "#F5B83D", 38);
      pose({ face: "dizzy", cls: "boss-hit-anim" }, 1100);
    });
  };
  const shield = (i) => { // escudo alrededor de quien se defendió: el golpe rebota
    const p = axoAt(i, 0.5, 0.5), w = size + 22, el = document.createElement("i");
    el.className = "vf-shield";
    Object.assign(el.style, { left: `${p.x - w / 2}px`, top: `${p.y - w / 2}px`, width: `${w}px`, height: `${w}px` });
    fx.current.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  };
  const strike = (L) => { // el golpe del jefe
    pose({ face: "laugh", rig: "bs-slam bs-glow bs-breath", cls: "boss-step" }, 1500);
    const all = [...L.h, ...L.b];
    if (!all.length) return;
    L.b.forEach((i) => axos.current[i] && shield(i));
    sfx("throw"); shake();
    all.slice(0, 4).forEach((i, k) => later(k * 90, () => axos.current[i] && attackFx(T.c, { layer: fx.current, stage: stage.current, from: bossAt, to: (x, y) => axoAt(i, x, y), down: true })));
    later(640, () => {
      sfx("pop");
      L.h.forEach((i, k) => {
        const p = axoAt(i, 0.5, 0.3);
        splash(fx.current, p, 0, { scale: i === mySeat ? 1 : 0.7, ...attackHit(T.c), ...(k && i !== mySeat ? { text: null } : null) });
        float({ x: p.x, y: p.y - 26 }, L.w > 1 ? "-2" : "-1", "#FF8FAB", 22);
        move(i, "bb-hit-light"); face(i, "dizzy", 1300);
      });
      L.b.forEach((i) => { if (axos.current[i]) { float(axoAt(i, 0.5, 0.05), $t("¡Bloqueado!"), "#6CC4FF", i === mySeat ? 22 : 15); face(i, "celebrate", 900); } });
      if (L.h.includes(mySeat)) { shake(); sfx("boing"); }
    });
  };

  // ----- Lo que cambió -----
  useEffect(() => {
    const P = prev.current;
    prev.current = T;
    if (P === T || P.g !== T.g || !stage.current) { setHp(T.hp); return; }
    T.pl.forEach((p, i) => {
      const o = P.pl[i];
      if (i !== mySeat && p.r > o.r) shoot(i);
      if (o.dn && !p.dn && p.h) { sfx("claim"); say(i === mySeat ? $t("¡Te liberaron!") : $t("¡Liberaron a {0}!", seats[i].p.n), "#3FD0A8"); face(i, "celebrate", 1500); splash(fx.current, axoAt(i), 0, { scale: 0.7, text: null }); }
      if (!o.dn && p.dn) later(900, () => say(i === mySeat ? $t("¡Quedaste atrapado!") : $t("¡{0} quedó atrapado!", seats[i].p.n), "#FF8FAB"));
    });
    if (T.gn > P.gn) giant();
    if (T.last && T.last.i !== (P.last?.i || 0)) {
      if (T.last.t !== "heal") strike(T.last);
      else if (T.last.heal) { pose({ face: "laugh", rig: "bs-glow" }, 1300); sfx("wrong"); float(bossAt("head"), `+${T.last.heal}`, "#7CFFB2", 34); say($t("El jefe se curó"), "#FF8FAB"); }
      else { pose({ face: "hit", cls: "boss-hit-anim" }, 700); sfx("claim"); say($t("¡Le cortaron la curación!"), "#3FD0A8"); }
    }
    if (T.mv && T.mv.i !== P.mv?.i) sfx("reveal");
    if (phaseOf(T) > phaseOf(P) && !isOver(T)) later(700, () => { say(phaseOf(T) === 2 ? $t("¡El jefe está FURIOSO!") : $t("¡El jefe se enojó!"), "#FF8FAB"); shake(); });
    later(T.hp < P.hp ? FLIGHT : 0, () => setHp(live.current.hp));
    if (isOver(T) && !isOver(P)) {
      stopSpeech();
      const won = T.end === "win", at = (ms, p, f) => later(ms, () => { setBoss(p); f?.(); });
      const start = T.gn > P.gn ? 700 : FLIGHT;
      busy.current && clearTimeout(busy.current); busy.current = "end";
      if (won) {
        at(start, { face: "hit", rig: "bs-crown-fly bs-staff-drop", cls: "boss-hit-anim" }, () => { sfx("pop"); shake(); seats.forEach((_, i) => face(i, "celebrate", 9000)); });
        at(start + 900, { face: "dizzy", rig: "bs-crown-gone bs-staff-drop", cls: "" }, () => sfx("boing"));
        at(start + 1700, { face: "defeated", rig: "bs-crown-gone bs-staff-drop bs-cloud-gone", cls: `boss-fall fall-c${T.c}` });
        at(start + 2600, { face: "defeated", rig: "bs-crown-gone bs-staff-drop bs-cloud-gone", cls: `boss-fall-done fall-c${T.c}` }, () => { setKo(true); sfx("complete"); shake(); });
        later(start + 4000, onEnd);
      } else {
        at(900, { face: "laugh", rig: "bs-raise bs-glow bs-laughing", cls: "" }, () => { sfx("wrong"); say(T.end === "time" ? $t("¡Se acabó el tiempo!") : $t("¡Atrapó a todo el equipo!"), "#FF8FAB"); seats.forEach((_, i) => face(i, "sad", 9000)); });
        later(3600, onEnd);
      }
    }
  }, [T]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Mi pregunta -----
  const M = T.mv, over = isOver(T), mePl = T.pl[mySeat], passed = Math.max(0, now - T.at);
  const inDanger = M && M.to.includes(mySeat) && !M.b.includes(mySeat) && blocked.current !== M.i && missed.current !== M.i && mePl.h > 0;
  // Se llenó la barra y no contesté: lo aviso y el jefe da el golpe.
  useEffect(() => {
    if (!inDanger || over) return undefined;
    const id = M.i, t = setTimeout(() => { if (blocked.current === id) return; missed.current = id; onAct("w", id); setNow(Date.now()); }, Math.max(0, aimed.current.at + M.d + LATE - Date.now()));
    return () => clearTimeout(t);
  }, [inDanger, over, M?.i, aimed.current.at]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (o) => {
    if (picked || over || !go || trapped) return;
    const ok = o.id === q.word.id, cur = live.current, m = cur.mv;
    setPicked(o.id);
    if (ok) {
      sfx("correct");
      if (m && m.to.includes(mySeat) && !m.b.includes(mySeat) && blocked.current !== m.i && missed.current !== m.i) { blocked.current = m.i; onAct("b", m.i); } else { onAct("r"); shoot(mySeat); }
    } else { stopSpeech(); sfx("wrong"); onAct("f", q.word.id); deck.again(q); speakLater(q.word.en, 200); }
    later(ok ? OK_MS : WRONG_MS, () => { if (isOver(live.current) || live.current.pl[mySeat].h <= 0) return; stopSpeech(); setPicked(null); setQ(deck.next()); });
  };

  const left = Math.max(0, T.tl - (go && !over ? passed : 0)), ph = phaseOf({ ...T, hp }), alive = T.pl.filter((p) => !p.x).length;
  const tall = window.innerHeight > 740, size = (n > 3 ? 74 : n > 2 ? 84 : 94) + (tall ? 8 : 0), bs = window.innerHeight > 800 ? 226 : tall ? 200 : 158;
  const word = q.word, gi = Math.min(1, T.gi / giantNeed(alive || 1));
  const tip = over ? null : mePl.dn ? { c: "#6CC4FF", t: $t("🫧 Aciertos para liberarte: {0}", mePl.dn) }
    : !M ? { c: "#C9D6E0", t: $t("🫧 Acierta para lanzarle burbujas") }
    : M.t === "heal" ? { c: "#7CFFB2", t: $t("💚 ¡Se está curando! Golpes para detenerlo: {0}", M.need) }
    : inDanger ? { c: "#FF8FAB", t: M.w > 1 ? $t("🛡️ ¡Golpe furioso contra ti! ¡Defiéndete!") : $t("🛡️ ¡Te va a atacar! Acierta para defenderte") }
    : missed.current === M.i ? { c: "#FF8FAB", t: $t("⏱️ ¡Se acabó el tiempo para defenderte!") }
    : M.to.includes(mySeat) ? { c: "#3FD0A8", t: $t("🛡️ ¡Te defendiste!") }
    : { c: "#FFC37A", t: $t("⚠️ Va a atacar a {0}", M.to.map((i) => seats[i].p.n).join(", ")) };
  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]" data-testid="raid" data-g={T.g} data-e={T.e} data-hp={T.hp} data-end={T.end || ""} data-go={go ? 1 : 0} data-hearts={T.pl.map((p) => p.h).join("")} data-gone={T.pl.map((p) => p.x).join("")} data-mv={M ? `${M.t}:${M.to.join("")}` : ""} data-mi={M?.i || 0} data-due={M?.d || 0} data-danger={inDanger ? 1 : 0} data-gn={T.gn} data-answer={window.__vfTest ? q.options.findIndex((o) => o.id === word.id) : undefined}>
      <div className="flex items-center gap-2">
        {before}
        <p className="flex-1 min-w-0 truncate text-[15px] font-extrabold text-[#FF8FAB]">{bossName}</p>
        <p className="text-[15px] font-extrabold tabular-nums" style={{ color: left < 20000 ? "#FF8FAB" : "#C9D6E0" }}>⏱️ {mmss(left)}</p>
      </div>
      <div className="relative h-[18px] mt-1 rounded-full bg-black/40 border border-white/15 overflow-hidden flex-none">
        <div className="h-full rounded-full" style={{ width: `${(hp / T.max) * 100}%`, transition: "width .35s cubic-bezier(.2,.8,.3,1)", background: ph === 2 ? "linear-gradient(180deg,#FF6A5A,#B01E2A)" : ph === 1 ? "linear-gradient(180deg,#FF9F6B,#D0503A)" : "linear-gradient(180deg,#FF9FC0,#D04A7E)" }} />
        {[60, 30].map((x) => <i key={x} className="absolute top-0 bottom-0 w-[2px] bg-black/50" style={{ left: `${x}%` }} />)}
        <span className="absolute inset-0 text-[11px] font-black text-white text-center leading-[17px] tabular-nums" style={{ textShadow: "0 1px 2px rgba(0,0,0,.8)" }}>{hp} / {T.max}</span>
      </div>

      <div ref={stage} className="relative flex-1 min-h-0 w-full max-h-[440px] my-auto">
        <div className="absolute inset-x-6 h-14 rounded-[50%]" style={{ top: bs - 24, background: `radial-gradient(ellipse, ${ph === 2 ? "rgba(255,80,60,.35)" : "rgba(255,143,171,.2)"}, transparent 70%)` }} />
        <div className="absolute left-1/2 top-1" style={{ width: bs, height: bs, marginLeft: -bs / 2, filter: M?.t === "heal" ? "drop-shadow(0 0 16px rgba(124,255,178,.9))" : ph === 2 ? "drop-shadow(0 0 14px rgba(255,60,40,.7))" : undefined }}>
          <div ref={bossEl} className={boss.cls} style={{ width: bs, height: bs }}>
            <Boss chapter={T.c} size={bs} face={boss.face} live={!ko} className={boss.rig || (M ? `${M.t === "heal" ? "" : "bs-raise "}bs-glow` : "")} />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex justify-around">
          {seats.map((s, i) => {
            const p = T.pl[i], aim = M && M.to.includes(i) && !M.b.includes(i) && !(i === mySeat && blocked.current === M.i), safe = M && M.to.includes(i) && !aim;
            return (
              <div key={i} data-testid="raid-seat" className="relative flex flex-col items-center transition-opacity duration-500" style={{ width: `${100 / n}%`, opacity: p.x ? 0.25 : 1 }}>
                {aim && <span className="vf-aim" style={{ width: size + 6, height: size + 6 }} />}
                <div ref={(e) => { axos.current[i] = e; }} className="relative" style={{ width: size, height: size }}>
                  <Axo morph={s.p.m} acc={s.p.a} expr={faces[i] || (p.dn ? "sad" : p.h === 1 ? "grumpy" : aim ? "surprised" : "happy")} size={size} full live />
                  {p.dn > 0 && <span className="vf-trap"><b>{p.dn}</b></span>}
                  {safe && <span className="absolute -right-1 top-1 text-[24px]">🛡️</span>}
                </div>
                <span className="text-[12px] font-extrabold leading-tight max-w-[88px] truncate" style={{ color: i === mySeat ? "#3FD0A8" : "#EAF2F7" }}>{i === mySeat ? $t("Tú") : s.p.n}</span>
                <span className="flex gap-0.5 text-[14px] leading-none mt-0.5 h-4">{Array.from({ length: HEARTS }, (_, k) => <i key={k} className="not-italic transition-all duration-300" style={k < p.h ? undefined : { filter: "grayscale(1) brightness(.5)", opacity: 0.6 }}>❤️</i>)}</span>
              </div>
            );
          })}
        </div>
        {shout && <p key={shout.id} className="absolute inset-x-0 text-center text-[23px] font-black boss-ko z-[5] pointer-events-none" style={{ top: "46%", color: shout.color, textShadow: "0 2px 0 rgba(0,0,0,.6), 0 0 16px rgba(0,0,0,.8)" }}>{shout.text}</p>}
        {ko && <p className="absolute inset-x-0 top-[34%] text-center text-[64px] font-black boss-ko z-[5]" style={{ color: "#F5B83D", textShadow: "0 4px 0 #7A3A00, 0 0 24px rgba(245,184,61,.6)" }}>K.O.</p>}
        {notice && <div className="absolute top-1 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none z-[4]" />
      </div>

      <div className="flex items-center gap-2 mt-2 flex-none">
        <div className="flex-1 h-[10px] rounded-full bg-black/35 border border-white/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${gi * 100}%`, transition: "width .3s", background: "linear-gradient(90deg,#6CC4FF,#C9B8F7,#F5B83D)" }} /></div>
        <span className="text-[11.5px] font-extrabold text-[#C9D6E0]">{$t("🫧 Burbuja gigante")}</span>
      </div>
      <div className="relative mt-1.5 h-[30px] rounded-full overflow-hidden flex-none border" data-testid="raid-tip" style={{ borderColor: `${tip?.c || "#C9D6E0"}66`, background: "rgba(255,255,255,.05)" }}>
        {M && !over && <Charge key={M.i} m={M} at={aimed.current.at} color={M.t === "heal" ? "#7CFFB2" : inDanger ? "#FF5A7A" : "#FFC37A"} />}
        <p className="absolute inset-0 flex items-center justify-center px-2 text-[13px] font-extrabold whitespace-nowrap" style={{ color: tip?.c }}>{tip?.t}</p>
      </div>
      <div className="relative flex-none" data-testid="raid-pad" data-trapped={trapped ? 1 : 0}>
      <div className="h-[62px] flex flex-col items-center justify-center text-center flex-none">
        <p {...target()} {...fit(word.en, 36, 330, 0.4)} data-testid="word" className="text-[36px] font-black leading-tight">{go && !trapped ? word.en : "…"}</p>
        {go && !trapped && <Roma word={word} size={14} />}
      </div>
      <div className="grid grid-cols-2 gap-2 flex-none" data-testid="options">
        {q.options.map((o, i) => {
          const st = picked ? (o.id === word.id ? "ok" : o.id === picked ? "bad" : "dim") : inDanger ? "def" : "idle";
          return (
            <button key={`${word.id}:${i}`} data-nosfx disabled={!!picked || over || !go || trapped} onClick={() => tap(o)} className="rounded-[16px] border-2 px-2 h-[60px] flex items-center justify-center gap-2" style={OPT[st]}>
              {go && !trapped && <><span className="text-[25px] leading-none flex-none">{o.emoji}</span><span className="text-[14.5px] font-bold leading-tight min-w-0 break-words">{o.es}</span></>}
            </button>
          );
        })}
      </div>
      {trapped && !over && (
        <div className="absolute inset-0 rounded-[20px] border-2 border-[#6CC4FF]/50 flex flex-col items-center justify-center text-center px-5" style={{ background: "linear-gradient(180deg,#16384F,#0F2636)" }}>
          <p className="text-[21px] font-black text-[#BFE6FF] leading-tight">{$t("¡Estás atrapado!")}</p>
          <p className="text-[14.5px] font-bold text-[#C9D6E0] mt-1.5 leading-snug">{alive > 1 ? $t("No puedes atacar hasta que tu equipo te libere.") : $t("Te quedaste sin corazones.")}</p>
        </div>
      )}
      </div>
      {!go && <Countdown key={T.g} onDone={() => setGo(true)} />}
    </div>
  );
}

// Barra que se llena hasta que cae el golpe.
function Charge({ m, at, color }) {
  const ref = useRef(null);
  useEffect(() => {
    const u = Math.min(m.d, Date.now() - at); // at: cuándo empezó el aviso en esta pantalla
    const a = ref.current.animate([{ width: `${(u / m.d) * 100}%` }, { width: "100%" }], { duration: Math.max(1, m.d - u), fill: "forwards" });
    return () => a.cancel();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className="absolute left-0 top-0 bottom-0" style={{ background: color, opacity: 0.32 }} />;
}
