import React, { useEffect, useRef, useState } from "react";
import Axo from "./Axo";
import QuestionPad from "./QuestionPad";
import { splash } from "./BubbleBattle";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";
import { GOAL, EVERY, newAct, row, windy, placeOf, isOver } from "../lib/race";

// Carrera en el lago: un carril por bote y mi pregunta abajo. Mi bote se mueve al instante con mi propia cuenta (act);
// los demás, con el estado (T) que manda quien lleva la partida.
const COLOR = ["#3FD0A8", "#FF8FAB", "#B69CFF", "#F5B83D", "#6CC4FF"];
const BOAT = 92;

export default function RaceGame({ token: T, seats, mySeat, store, onAct, onMiss, onEnd, before, notice }) {
  const n = seats.length, act = useRef(newAct(T.g)), t0 = useRef(0), live = useRef(T);
  const [my, setMy] = useState(act.current);
  const [spin, setSpin] = useState({}); // bote → vez que cayó en un remolino
  const [turbo, setTurbo] = useState({});
  const [h, setH] = useState(0);
  const box = useRef(null), fx = useRef(null), boats = useRef([]), prev = useRef(T), timers = useRef([]);
  live.current = T;
  const over = isOver(T), pos = (i) => (i === mySeat ? Math.max(my.p, T.pl[i].p) : T.pl[i].p);
  const view = { ...T, pl: T.pl.map((x, i) => (i === mySeat ? { ...x, p: pos(i), f: my.f || x.f } : x)) };
  const wind = !my.f && windy(view, mySeat, my.p), place = placeOf(view, mySeat) + 1;
  const later = (ms, f) => timers.current.push(setTimeout(() => { if (box.current) f(); }, ms));
  useEffect(() => { setH(box.current.clientHeight); return () => timers.current.forEach(clearTimeout); }, []);
  const pop = (i, text, scale = 0.5) => { const a = boats.current[i]?.getBoundingClientRect(), b = fx.current?.getBoundingClientRect(); if (a && b) splash(fx.current, { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height * 0.6 }, 0, { scale, text }); };

  const hit = () => {
    const a = row(act.current, windy(live.current, mySeat, act.current.p), performance.now() - t0.current);
    act.current = a; setMy(a); onAct(a);
    if (a.f) { sfx("complete"); later(420, () => pop(mySeat, $t("¡LLEGASTE!"), 0.7)); } else if (a.s % EVERY === 0) { sfx("throw"); setTurbo((x) => ({ ...x, [mySeat]: Date.now() })); pop(mySeat, $t("¡TURBO!")); } else sfx("correct");
  };
  const miss = (w) => { act.current = { ...act.current, s: 0 }; setMy(act.current); onAct(act.current); onMiss(w); setSpin((x) => ({ ...x, [mySeat]: Date.now() })); };
  // Lo que les pasó a los demás.
  useEffect(() => {
    const P = prev.current; prev.current = T;
    if (P.g !== T.g) return;
    T.pl.forEach((x, i) => {
      if (i === mySeat) return;
      if (x.s > P.pl[i].s && Math.floor(x.s / EVERY) > Math.floor(P.pl[i].s / EVERY)) setTurbo((z) => ({ ...z, [i]: Date.now() }));
      if (x.s === 0 && P.pl[i].s > 0) setSpin((z) => ({ ...z, [i]: Date.now() }));
      if (x.f && !P.pl[i].f) { sfx("reveal"); pop(i, "", 0.5); }
    });
  }, [T]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (over) { const t = setTimeout(onEnd, 1500); return () => clearTimeout(t); } return undefined; }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const lane = h / n, axo = Math.max(40, Math.min(68, lane - 22));
  const streak = my.s % EVERY;
  return (
    <div className="flex-1 min-h-0 flex flex-col" data-testid="race" data-g={T.g} data-e={T.e} data-over={over ? 1 : 0} data-pos={view.pl.map((x) => x.p).join(",")} data-rk={(T.rk || []).join("")} data-gone={T.pl.map((x) => x.x).join("")}>
      <div className="flex items-center gap-2 px-4 pt-3 flex-none">
        {before}
        <p className="flex-1 text-[17px] font-black" data-testid="race-place">{my.f ? $t("¡Llegaste en {0}.º lugar!", place) : $t("Vas en {0}.º lugar", place)}</p>
        <span className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-extrabold bg-[#FF8F3D]/20 text-[#FFB070]">{$t("Turbo")}{Array.from({ length: EVERY }, (_, i) => <i key={i} className="w-2.5 h-2.5 rounded-full border border-[#FFB070]" style={{ background: i < streak || (my.s > 0 && streak === 0) ? "#FF8F3D" : "transparent" }} />)}</span>
      </div>
      <div ref={box} className="relative flex-1 min-h-0 mx-3 my-2 rounded-[20px] overflow-hidden" style={{ background: "linear-gradient(180deg,#14475F,#1E6F8A)" }}>
        <div className="absolute top-0 bottom-0 right-2 w-[14px]" style={{ background: "repeating-conic-gradient(#fff 0 25%, #1B2437 0 50%) 0 0/14px 14px" }} />
        {h > 0 && seats.map((s, i) => {
          const p = pos(i), gone = T.pl[i].x, done = view.pl[i].f, me = i === mySeat, sp = spin[i], tb = turbo[i];
          return (
            <div key={i} className="absolute left-0 right-0" style={{ top: lane * i, height: lane, borderTop: i ? "2px dashed rgba(255,255,255,.18)" : "none", background: me ? "rgba(63,208,168,.13)" : undefined, opacity: gone ? 0.35 : 1 }}>
              <div ref={(e) => { boats.current[i] = e; }} className="absolute bottom-1" style={{ width: BOAT, left: `calc((100% - ${BOAT + 12}px) * ${p / GOAL})`, transition: "left .6s cubic-bezier(.25,.8,.35,1)" }}>
                <div key={sp || 0} className={sp ? "vf-swirl" : ""}>
                  <div className="vf-bob relative flex flex-col items-center" style={{ animationDelay: `${-i * 0.4}s` }}>
                    <Axo morph={s.p.m} acc={s.p.a} expr={done ? "celebrate" : gone ? "sad" : me && wind ? "squint" : "happy"} size={axo} full live />
                    <svg viewBox="0 0 92 30" width={BOAT} height="28" style={{ marginTop: -Math.round(axo * 0.3) }}><path d="M4 4h84q-4 22-20 22H24Q8 26 4 4z" fill={COLOR[i]} stroke="#2B1838" strokeWidth="3" strokeLinejoin="round" /><path d="M3 4h86" stroke="#2B1838" strokeWidth="7" strokeLinecap="round" /><path d="M5 4h82" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg>
                    <span className="absolute z-[2] bottom-[7px] text-[11px] font-extrabold leading-tight text-white max-w-[66px] truncate px-1.5 rounded-full bg-[rgba(8,28,44,.72)]">{me ? $t("Tú") : s.p.n}</span>
                  </div>
                </div>
                {tb && <span key={tb} className="vf-puff absolute right-full bottom-1 text-[24px]">💨</span>}
                {sp && <span key={`s${sp}`} className="vf-puff2 absolute left-1/2 -translate-x-1/2 -bottom-1 text-[34px]">🌀</span>}
              </div>
            </div>
          );
        })}
        {notice && <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none" />
      </div>
      <QuestionPad small store={store} frozen={over || !!my.f} onGo={() => { t0.current = performance.now(); }} onHit={hit} onMiss={miss}
        tip={my.f || over ? <p className="text-[12.5px] font-extrabold text-[#3FD0A8]">{over ? $t("¡Terminó la carrera!") : $t("Esperando a los demás…")}</p> : wind ? <p className="text-[12.5px] font-extrabold text-[#8FD4FF]">{$t("💨 Viento a favor: avanzas más")}</p> : undefined} />
    </div>
  );
}
