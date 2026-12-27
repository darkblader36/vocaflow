import React, { useEffect, useRef, useState } from "react";
import Axo from "./Axo";
import QuestionPad from "./QuestionPad";
import { splash } from "./BubbleBattle";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";
import { PULL, TIME, newAct, teamOf, mateOf, isOver } from "../lib/rope";

// Jalón de cuerda: mi equipo siempre a la izquierda. La cuerda (T.r) la lleva un solo celular; mi jalón se ve al instante en mi Axo.
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const SLIDE = 13; // cuánto se mueve la cuerda de un extremo a otro (% del ancho)

export default function RopeGame({ token: T, seats, mySeat, store, onAct, onMiss, onEnd, before, notice }) {
  const act = useRef(newAct(T.g)), stage = useRef(null), fx = useRef(null), axos = useRef([]), prev = useRef(T), timers = useRef([]);
  const [now, setNow] = useState(Date.now());
  const [shout, setShout] = useState(null);
  const [fell, setFell] = useState(false);
  const mate = mateOf(mySeat), foes = [0, 1, 2, 3].filter((i) => teamOf(i) !== teamOf(mySeat));
  const dir = teamOf(mySeat) === "A" ? 1 : -1, r = T.r * dir; // + = voy ganando
  const over = isOver(T), won = over && T.end === teamOf(mySeat);
  const tl = over ? T.tl : Math.max(0, T.tl - Math.max(0, now - T.at));
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => { clearInterval(t); timers.current.forEach(clearTimeout); }; }, []);
  const later = (ms, f) => timers.current.push(setTimeout(() => { if (stage.current) f(); }, ms));
  const tug = (i) => axos.current[i]?.animate([{ transform: "none" }, { transform: `translateX(${teamOf(i) === teamOf(mySeat) ? -9 : 9}px) rotate(${teamOf(i) === teamOf(mySeat) ? -13 : 13}deg)`, offset: 0.35 }, { transform: "none" }], { duration: 460, easing: "ease-out" });

  const hit = () => { act.current = { ...act.current, h: act.current.h + 1 }; onAct(act.current); tug(mySeat); sfx("correct"); };
  const miss = (w) => { act.current = { ...act.current, f: act.current.f + 1 }; onAct(act.current); onMiss(w); };
  useEffect(() => {
    const P = prev.current; prev.current = T;
    if (P.g !== T.g) return;
    T.pl.forEach((x, i) => { if (i !== mySeat && x.h > P.pl[i].h) tug(i); });
    if (T.ev?.two && T.ev.i !== P.ev?.i) { const ours = teamOf(T.ev.by) === teamOf(mySeat); tug(T.ev.by); tug(mateOf(T.ev.by)); sfx(ours ? "whoosh" : "boing"); setShout({ id: T.ev.i, ours }); }
    if (isOver(T) && !isOver(P)) {
      later(350, () => { setFell(true); sfx(won ? "complete" : "wrong"); });
      later(850, () => { const s = fx.current; sfx("pop"); splash(s, { x: s.clientWidth / 2, y: s.clientHeight * 0.8 }, 0, { scale: 1.1, text: $t("¡SPLASH!") }); });
    }
  }, [T]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (over) { const t = setTimeout(onEnd, 2700); return () => clearTimeout(t); } return undefined; }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const shift = (-r / PULL) * SLIDE; // % del ancho: − = hacia mi lado
  const names = (l) => l.map((i) => (i === mySeat ? $t("Tú") : seats[i].p.n)).join(" · ");
  const xs = { [mate]: 9, [mySeat]: 27, [foes[0]]: 73, [foes[1]]: 91 };
  const face = (i) => {
    const mine = teamOf(i) === teamOf(mySeat);
    if (over) return mine === won ? "celebrate" : fell ? "dizzy" : "surprised";
    const lead = mine ? r : -r;
    return lead >= 4 ? "content" : lead <= -4 ? "surprised" : "squint";
  };
  return (
    <div className="flex-1 min-h-0 flex flex-col" data-testid="rope" data-g={T.g} data-e={T.e} data-r={T.r} data-end={T.end || ""} data-gone={T.pl.map((x) => x.x).join("")} data-hits={T.pl.map((x) => x.h).join(",")}>
      <div className="flex items-center gap-2 px-4 pt-3 flex-none">
        {before}
        <p className="flex-1 min-w-0 truncate text-[14.5px] font-extrabold text-[#3FD0A8]">{names([mySeat, mate])}</p>
        <p className="text-[24px] font-black tabular-nums" style={{ color: tl <= 10000 ? "#FF8FAB" : "#F5B83D" }}>{mmss(Math.min(TIME, tl))}</p>
        <p className="flex-1 min-w-0 truncate text-right text-[14.5px] font-extrabold text-[#FF8FAB]">{names(foes)}</p>
      </div>
      <div className="mx-5 mt-2 h-3 rounded-full overflow-hidden bg-[#FF8FAB] flex-none relative"><div className="h-full bg-[#3FD0A8]" style={{ width: `${50 + (r / PULL) * 50}%`, transition: "width .4s" }} /><i className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-white/80 -ml-px" /></div>
      <div ref={stage} className="relative flex-1 min-h-0 mx-3 my-2 rounded-[20px] overflow-hidden" style={{ background: "linear-gradient(180deg,#1B3A5C 0,#2A5B78 62%)" }}>
        {/* orillas y agua */}
        <div className="absolute left-0 bottom-0 w-[37%] h-[38%] rounded-tr-[26px]" style={{ background: "linear-gradient(180deg,#3FB98A 0 14px,#2B7A5E 14px)" }} />
        <div className="absolute right-0 bottom-0 w-[37%] h-[38%] rounded-tl-[26px]" style={{ background: "linear-gradient(180deg,#3FB98A 0 14px,#2B7A5E 14px)" }} />
        {/* cuerda */}
        <div className="absolute" style={{ left: "-8%", right: "-8%", bottom: "calc(38% + 25px)", height: 9, transform: `translateX(${shift / 1.16}%)`, transition: "transform .45s cubic-bezier(.3,.8,.4,1)", opacity: fell ? 0 : 1, borderRadius: 9, border: "2px solid #2B1838", background: "repeating-linear-gradient(115deg,#E9B872 0 7px,#C98F47 7px 12px)" }}>
          <svg viewBox="0 0 30 44" width="30" height="44" className="absolute left-1/2 -translate-x-1/2 -top-[18px]" aria-hidden="true"><path d="M15 4v36" stroke="#2B1838" strokeWidth="6" strokeLinecap="round" /><path d="M15 6 4 14l11 9z" fill="#FF5C7A" stroke="#2B1838" strokeWidth="3" strokeLinejoin="round" /><path d="M15 6l11 8-11 9z" fill="#FF8FAB" stroke="#2B1838" strokeWidth="3" strokeLinejoin="round" /></svg>
        </div>
        {[0, 1, 2, 3].map((i) => {
          const mine = teamOf(i) === teamOf(mySeat), lost = over && mine !== won, down = fell && lost;
          return (
            <div key={i} className="absolute" style={{ left: `${down ? 50 + (mine ? (i === mySeat ? 3 : -9) : (i === foes[0] ? -3 : 9)) : xs[i] + shift}%`, bottom: down ? "10%" : "calc(38% - 8px)", width: 84, marginLeft: -42, transition: down ? "left .5s ease-out, bottom .5s cubic-bezier(.5,-0.4,.8,.6)" : "left .45s cubic-bezier(.3,.8,.4,1)", opacity: T.pl[i].x ? 0.3 : 1, zIndex: i === mySeat ? 2 : 1 }}>
              <div style={{ transform: mine ? "scaleX(-1)" : undefined }}><div ref={(e) => { axos.current[i] = e; }} className="origin-bottom"><Axo morph={seats[i].p.m} acc={seats[i].p.a} expr={face(i)} size={84} full live mirror={mine} /></div></div>
            </div>
          );
        })}
        <div className="absolute left-[33%] right-[33%] bottom-0 h-[30%] z-[2] rounded-t-[10px]" style={{ background: "linear-gradient(180deg,rgba(108,196,255,.75),rgba(24,82,130,.95))", borderTop: "4px solid #BFE9FF" }} />
        {[0, 1, 2, 3].map((i) => <span key={i} className="absolute bottom-1.5 text-[11.5px] font-extrabold -translate-x-1/2 max-w-[18%] truncate z-[1]" style={{ left: `${xs[i]}%`, color: "#fff" }}>{i === mySeat ? $t("Tú") : seats[i].p.n}</span>)}
        {shout && !over && <p key={shout.id} className="absolute inset-x-0 top-[12%] text-center text-[24px] font-black boss-ko z-[3] pointer-events-none" style={{ color: shout.ours ? "#F5B83D" : "#FF8FAB", textShadow: "0 2px 0 rgba(0,0,0,.6), 0 0 16px rgba(0,0,0,.8)" }}>{$t("¡JALÓN DOBLE!")}</p>}
        {!tl && !over && <p className="absolute inset-x-0 top-[12%] text-center text-[18px] font-black text-[#FFC37A] z-[3]">{$t("¡El siguiente jalón gana!")}</p>}
        {notice && <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none z-[4]" />
      </div>
      <QuestionPad small store={store} frozen={over || (!tl && !!r)} onHit={hit} onMiss={miss} tip={<p className="text-[12.5px] font-bold text-[#9FB3C2]">{$t("Si aciertan los dos a la vez, jalan el doble")}</p>} />
    </div>
  );
}
