import React, { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import Axo from "./Axo";
import Countdown from "./Countdown";
import { splash } from "./BubbleBattle";
import { Roma } from "./Practice";
import { WORDS } from "../data/words";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { LIMIT, SHOW, livesFor, placeOf, isOver } from "../lib/lily";

// Último nenúfar: cuatro nenúfares (los significados) y la orilla con los Axos. Mientras eligen no se ve a dónde va cada quien
// (solo que ya eligió); luego saltan todos a la vez. onAct({ q, o, ms }): o = 0 correcto, 1–3 otro nenúfar, −1 no elegí.
const byId = (id) => WORDS[id - 1];
const PAD = [[26, 21], [74, 21], [26, 53], [74, 53]]; // centro de cada nenúfar (%)
const SHORE = 88;

export default function LilyGame({ token: T, qs, seats, mySeat, ready, onAct, onMiss, onEnd, before, notice }) {
  const n = seats.length;
  const [picked, setPicked] = useState(null); // { q, i }
  const [step, setStep] = useState(0); // al ver el resultado: 0 en el aire → 1 se hunden los malos → 2 regresan a la orilla
  const t0 = useRef(0), box = useRef(null), fx = useRef(null), refs = useRef([]);
  const live = useRef({});
  const [wid, opts] = qs[T.q % qs.length], word = byId(wid), g = opts.indexOf(wid);
  const inGame = T.al.includes(mySeat), show = T.ph === "show", over = isOver(T), rs = T.rs;
  const asking = ready && !show && !over, mine = picked?.q === T.q ? picked.i : null;
  live.current = { T, inGame, mine };

  useEffect(() => { preloadWords(qs.map((x) => byId(x[0]).en), LANGS[lang].teaches); return stopSpeech; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Sale la palabra.
  useEffect(() => {
    if (!asking) return undefined;
    t0.current = performance.now(); setStep(0);
    speakLater(word.en, 60);
    const t = setTimeout(() => choose(-1), LIMIT);
    return () => clearTimeout(t);
  }, [T.q, asking]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (i) => {
    const S = live.current;
    if (S.T.ph !== "ask" || !S.inGame || S.mine !== null) return;
    setPicked({ q: S.T.q, i });
    if (i >= 0) sfx("tap");
    if (i !== g) onMiss(word);
    onAct({ q: S.T.q, o: i < 0 ? -1 : (i - g + 4) % 4, ms: Math.min(LIMIT, Math.round(performance.now() - t0.current)) });
  };
  // El salto: vuelan, se hunden los malos, caen los que no cupieron y los demás regresan.
  useEffect(() => {
    if (!show) return undefined;
    const timers = [], later = (ms, f) => timers.push(setTimeout(f, ms));
    stopSpeech(); setStep(0); sfx("whoosh");
    later(850, () => {
      setStep(1);
      const s = box.current.getBoundingClientRect();
      rs.fall.forEach((i, k) => later(k * 90, () => { const r = refs.current[i]?.getBoundingClientRect(); if (r) splash(fx.current, { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * 0.7 }, 0, { scale: i === mySeat ? 0.9 : 0.55, text: i === mySeat || (k === 0 && !rs.fall.includes(mySeat)) ? $t("¡SPLASH!") : "" }); }));
      if (rs.fall.length) sfx("pop");
      if (rs.fall.includes(mySeat)) sfx("wrong"); else if (rs.stay.includes(mySeat)) sfx("correct");
    });
    later(SHOW - 900, () => setStep(2));
    if (over) later(SHOW - 700, () => onEndRef.current());
    return () => timers.forEach(clearTimeout);
  }, [show, T.q, T.g]); // eslint-disable-line react-hooks/exhaustive-deps
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  useEffect(() => { if (over && !show) { const t = setTimeout(() => onEndRef.current(), 900); return () => clearTimeout(t); } return undefined; }, [over, show]);

  // Dónde está cada quien.
  const spot = (i) => {
    const o = show ? rs.o[i] : -1;
    if (!show || step === 2 || o < 0) return { x: ((i + 0.5) / n) * 100, y: SHORE };
    const p = (g + o) % 4, group = rs.o.map((v, k) => (v === o ? k : -1)).filter((k) => k >= 0), k = group.indexOf(i), m = group.length;
    return { x: PAD[p][0] + (m > 1 ? (k / (m - 1) - 0.5) * Math.min(32, 13 * (m - 1)) : 0), y: PAD[p][1] - 8 + (k % 2 && m > 2 ? 4 : 0) };
  };
  const falling = (i) => show && step >= 1 && rs.fall.includes(i);
  const out = (i) => T.out.includes(i) && !(show && rs.fall.includes(i) && step < 2);
  const face = (i) => {
    if (out(i)) return "sad";
    if (!show) return over ? "celebrate" : T.an.includes(i) || (i === mySeat && mine !== null) ? "wink" : "think";
    if (step === 0) return "surprised";
    return rs.fall.includes(i) ? "dizzy" : over ? "celebrate" : rs.stay.includes(i) ? "celebrate" : "surprised";
  };
  const size = n > 4 ? 62 : 70, cap = T.al.length - 1, lives = livesFor(n);
  const late = show && rs.fall.includes(mySeat) && rs.o[mySeat] === 0;
  const tip = !ready ? "…" : show && !step ? $t("¡Listo! Esperando el salto…") : show ? (!rs.stay.length ? $t("Nadie le atinó: nadie pierde") : rs.fall.includes(mySeat) ? (late ? $t("¡Llegaste tarde: ya no cabías!") : $t("¡Al agua!")) : rs.stay.includes(mySeat) ? $t("¡Te salvaste!") : $t("Cayeron: {0}", rs.fall.map((i) => seats[i].p.n).join(", ")))
    : over ? "" : !inGame ? $t("Ya saliste. Mira quién gana 👀") : mine !== null && mine >= 0 ? $t("¡Listo! Esperando el salto…") : cap === 1 ? $t("🪷 Solo cabe 1: ¡gana el más rápido!") : $t("🪷 Solo caben {0}: ¡rápido!", cap);
  return (
    <div className="flex-1 min-h-0 flex flex-col px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]" data-testid="lily" data-g={T.g} data-e={T.e} data-q={T.q} data-ph={ready ? T.ph : "wait"} data-lives={T.lv.join("")} data-out={T.out.join("")} data-place={placeOf(T, mySeat)} data-answer={window.__vfTest ? g : undefined}>
      <div className="flex items-center gap-2 px-1 flex-none">
        {before}
        <p className="flex-1 text-[14px] font-extrabold text-[#7FF0CF]">{$t("Ronda {0}", T.q + 1)}</p>
        <p className="text-[14px] font-extrabold tabular-nums">{over ? "" : $t("Quedan {0}", T.al.length)}</p>
      </div>
      <div className="flex-none flex flex-col items-center text-center">
        <div className="h-[66px] flex flex-col items-center justify-center">
          <p {...target()} {...fit(word.en, 40, 330, 0.4)} data-testid="word" className="text-[40px] font-black leading-tight">{ready ? word.en : "…"}</p>
          {ready && <Roma word={word} size={15} />}
        </div>
        <p className="text-[13px] font-extrabold px-3 py-1 rounded-full" data-testid="lily-tip" style={show && step && rs.fall.includes(mySeat) ? { background: "rgba(255,143,171,.2)", color: "#FFB3C6" } : { background: "rgba(63,208,168,.16)", color: "#7FF0CF" }}>{tip}</p>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mt-2">{asking && <div key={T.q} className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#FF8FAB,#F5B83D)", transformOrigin: "left", animation: `vf-drain ${LIMIT}ms linear forwards` }} />}</div>
      </div>
      <div ref={box} className="relative flex-1 min-h-0 mt-2 rounded-[22px] overflow-hidden" style={{ background: "radial-gradient(90% 60% at 50% 30%,#23809A,#14506B 70%,#0F3B55)" }}>
        <div className="absolute inset-x-0 bottom-0 h-[14%]" style={{ background: "linear-gradient(180deg,#3FB98A 0 8px,#276B54 8px)", borderRadius: "50% 50% 0 0 / 16px 16px 0 0" }} />
        {opts.map((id, i) => {
          const o = byId(id), good = show && step >= 1 && i === g, bad = show && step >= 1 && i !== g;
          return (
            <button key={i} data-nosfx data-testid="pad" disabled={!asking || !inGame || mine !== null} onPointerDown={() => choose(i)} onClick={(e) => { if (e.detail === 0) choose(i); }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[45%] h-[28%]" style={{ left: `${PAD[i][0]}%`, top: `${PAD[i][1]}%`, opacity: bad ? 0.25 : 1, transition: "opacity .4s" }}>
              <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
                <ellipse cx="80" cy="56" rx="78" ry="42" fill="#0A2E42" opacity=".45" />
                <path d="M80 50 L150 26 A78 44 0 1 1 122 11 Z" fill={good ? "#4FD69F" : "#2F8F6B"} stroke={mine === i && !show ? "#F5B83D" : good ? "#C9FFE9" : "#8FF0C4"} strokeWidth={mine === i && !show ? 6 : 3} strokeLinejoin="round" />
                <path d="M80 50 14 38M80 50 30 80M80 50 84 92M80 50 134 74M80 50 64 8" stroke="#1D6A4F" strokeOpacity=".5" strokeWidth="2.5" fill="none" />
              </svg>
              {ready && <span className="relative flex flex-col items-center justify-center h-full px-3"><span className="text-[27px] leading-none">{o.emoji}</span><span className="mt-1 max-w-full rounded-full bg-[#082433]/75 px-2.5 py-0.5 text-[13.5px] font-extrabold leading-tight">{o.es}</span></span>}
            </button>
          );
        })}
        {seats.map((s, i) => {
          const p = spot(i), fall = falling(i), away = out(i), up = show && step === 0 && rs.o[i] >= 0;
          return (
            <div key={i} ref={(e) => { refs.current[i] = e; }} data-testid="lily-axo" className="absolute flex flex-col items-center pointer-events-none" style={{ left: `${p.x}%`, top: `${p.y}%`, width: 76, transform: `translate(-50%,-62%)`, transition: "left .6s cubic-bezier(.3,.6,.4,1), top .6s cubic-bezier(.3,.6,.4,1), opacity .4s", zIndex: i === mySeat ? 3 : 2, opacity: away ? 0.3 : 1 }}>
              <div key={up ? `u${T.q}` : "s"} className={up ? "vf-leap" : ""}>
                <div style={{ transform: fall && step === 1 ? "translateY(16px) scale(.8) rotate(-14deg)" : "none", opacity: fall && step === 1 ? 0.75 : 1, transition: "transform .5s, opacity .5s" }}><Axo morph={s.p.m} acc={s.p.a} expr={face(i)} size={size} full live /></div>
              </div>
              {(!show || step === 2) && (
                <span className="flex flex-col items-center -mt-1.5">
                  <span className="text-[11.5px] font-extrabold max-w-[72px] truncate leading-tight" style={{ color: i === mySeat ? "#C9FFE9" : "#fff" }}>{i === mySeat ? $t("Tú") : s.p.n}</span>
                  <span className="flex gap-0.5">{Array.from({ length: lives }, (_, k) => <Heart key={k} size={11} color={k < T.lv[i] ? "#FF8FAB" : "#0F3B2C"} fill={k < T.lv[i] ? "#FF8FAB" : "none"} strokeWidth={2.5} />)}</span>
                </span>
              )}
              {!show && T.an.includes(i) && <span className="absolute -top-2 right-0 text-[17px]">✅</span>}
            </div>
          );
        })}
        {notice && <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none z-[4]" />
      </div>
      {T.q === 0 && !ready && <Countdown onDone={() => {}} />}
    </div>
  );
}
