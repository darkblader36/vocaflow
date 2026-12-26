import React, { useEffect, useRef, useState } from "react";
import Axo from "./Axo";
import Countdown from "./Countdown";
import { splash } from "./BubbleBattle";
import { Roma } from "./Practice";
import { WORDS } from "../data/words";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { DELAY, isOver, placeOf } from "../lib/hotBubble";

// Burbuja caliente: el círculo de jugadores (yo siempre abajo), la burbuja con quien la tiene y la pregunta.
// Todo se dibuja a partir de la ficha (token). onAnswer(k, opción, ms, bien) y onPop(k) solo salen de quien la tiene.
const OPT = {
  idle: { background: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.2)" },
  watch: { background: "rgba(255,255,255,.04)", borderColor: "rgba(255,255,255,.08)", opacity: 0.6 },
  ok: { background: "rgba(63,208,168,.24)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.2)", borderColor: "#FF8FAB" },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.35 },
};
const byId = (id) => WORDS[id - 1];
// Crece con el tiempo quemado (nunca según lo que le queda: nadie sabe cuándo truena).
const sizeAt = (ms) => 0.72 + 0.62 * Math.min(1, ms / 24000);

export default function HotBubble({ token, qs, seats, mySeat, onAnswer, onPop, onEnd, before, notice }) {
  const T = token, n = seats.length;
  const [stage, setStage] = useState("show"); // show (qué acaba de pasar) → ask
  const [picked, setPicked] = useState(-1);
  const t0 = useRef(0), box = useRef(null), fx = useRef(null), bubble = useRef(null), refs = useRef([]);
  const cb = useRef({});
  cb.current = { onAnswer, onPop, onEnd };
  const mine = T.h === mySeat, inGame = T.al.includes(mySeat), over = isOver(T);
  const popped = T.ev === "pop" || T.ev === "gone";
  // Mientras se ve lo que pasó, sigue a la vista la pregunta anterior con su respuesta.
  const showing = stage === "show" && T.ev !== "start";
  const [wid, opts] = qs[(showing ? T.q - 1 : T.q) % qs.length];
  const word = byId(wid), g = opts.indexOf(wid);

  useEffect(() => { preloadWords(qs.map((x) => byId(x[0]).en), LANGS[lang].teaches); return stopSpeech; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Cada ficha nueva: se ve lo que pasó y luego sale la pregunta. La mecha solo se quema con la pregunta a la vista.
  useEffect(() => {
    const timers = [], later = (ms, f) => timers.push(setTimeout(f, ms));
    setStage("show"); setPicked(-1);
    stopSpeech();
    if (T.ev === "ok") sfx("whoosh");
    if (T.ev === "bad") sfx("wrong");
    if (popped && fx.current) {
      const s = box.current.getBoundingClientRect(), r = refs.current[T.f]?.getBoundingClientRect();
      if (r) splash(fx.current, { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }, 0, { scale: T.f === mySeat ? 1.3 : 0.9 });
      sfx("pop"); later(150, () => sfx("boing"));
    }
    if (over) { later(popped ? 2600 : 900, () => cb.current.onEnd()); return () => timers.forEach(clearTimeout); }
    later(DELAY[T.ev], () => {
      setStage("ask"); t0.current = performance.now();
      const q = byId(qs[T.q % qs.length][0]);
      speakLater(q.en, 60);
      if (T.h === mySeat) later(T.l, () => cb.current.onPop(T.k));
    });
    return () => timers.forEach(clearTimeout);
  }, [T.g, T.k, T.ev]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (i) => {
    if (stage !== "ask" || !mine || picked >= 0) return;
    setPicked(i);
    if (i === g) sfx("correct");
    onAnswer(T.k, i, Math.round(performance.now() - t0.current), i === g);
  };

  // Lugares en el círculo, en el sentido del reloj; yo abajo.
  const spot = (seat, k = 1) => { const a = Math.PI / 2 + ((seat - Math.max(0, mySeat) + n) % n) * (2 * Math.PI / n); return { left: `${50 + 37 * k * Math.cos(a)}%`, top: `${50 + 34 * k * Math.sin(a)}%` }; };
  const hot = T.b > 9000, tag = mine ? $t("¡TÚ!") : seats[T.h].p.n;
  const face = (s) => {
    if (popped && stage === "show" && s === T.f) return "dizzy";
    if (T.out.includes(s)) return "sad";
    if (over) return "celebrate";
    if (popped && stage === "show") return "surprised";
    if (T.ev === "bad" && stage === "show" && s === T.h) return "squint";
    return s === T.h ? (hot ? "squint" : "surprised") : "happy";
  };
  const place = placeOf(T, mySeat) + 1;
  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]" data-testid="hot" data-k={T.k} data-g={T.g} data-stage={stage} data-mine={mine ? 1 : 0} data-alive={T.al.length} data-ev={T.ev} data-out={T.out.join("")} data-answer={window.__vfTest ? g : undefined}>
      <div className="flex items-center gap-2">
        {before}
        <p className="flex-1 text-[14px] font-extrabold text-[#FFB070]">{$t("Burbuja caliente")}</p>
        <p className="text-[14px] font-extrabold tabular-nums">{over ? "" : $t("Quedan {0}", T.al.length)}</p>
      </div>

      <div ref={box} className="relative flex-1 min-h-0 w-full max-h-[430px] my-auto">
        <div className="absolute rounded-[50%] border-2 border-dashed border-[#6CC4FF]/30" style={{ left: "13%", right: "13%", top: "14%", bottom: "14%" }} />
        {seats.map((s, i) => {
          const out = T.out.includes(i) && !(popped && stage === "show" && i === T.f), big = window.innerHeight > 740 ? 14 : 0, size = (i === mySeat ? 90 : n > 4 ? 72 : 82) + big;
          return (
            <div key={i} ref={(e) => { refs.current[i] = e; }} data-testid="hot-seat" className="absolute flex flex-col items-center transition-opacity duration-500" style={{ ...spot(i), transform: "translate(-50%,-50%)", opacity: out ? 0.32 : 1, zIndex: i === mySeat ? 2 : 1 }}>
              <div className={popped && stage === "show" && i === T.f ? "bb-shake" : ""}><Axo morph={s.p.m} acc={s.p.a} expr={face(i)} size={size} full live /></div>
              <span className="text-[12px] font-extrabold leading-tight max-w-[92px] truncate -mt-0.5" style={{ color: i === mySeat ? "#3FD0A8" : "#EAF2F7" }}>{i === mySeat ? $t("Tú") : s.p.n}</span>
            </div>
          );
        })}
        {!over && (
          <div ref={bubble} className="absolute z-[3] pointer-events-none" data-testid="hot-ball" style={{ ...spot(T.h, 0.36), width: 92, height: 92, marginLeft: -46, marginTop: -46, transition: "left .5s cubic-bezier(.3,.6,.3,1), top .5s cubic-bezier(.3,.6,.3,1), opacity .3s", opacity: popped && stage === "show" ? 0 : 1 }}>
            <div className="w-full h-full" style={{ transform: `scale(${stage === "ask" ? sizeAt(T.b + 12000) : sizeAt(T.b)})`, transition: stage === "ask" ? "transform 12s linear" : "transform .3s" }}>
              <div className={`vf-hot ${hot ? "vf-hot-2" : ""}`} />
            </div>
            <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-[17px] font-black text-white leading-tight" style={{ textShadow: "0 2px 6px rgba(60,10,0,.8)" }}><span className="truncate max-w-full">{tag}</span></span>
          </div>
        )}
        {notice && <div className="absolute top-1 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none z-[4]" />
      </div>

      <div className="flex flex-col items-center text-center flex-none">
        <p className="text-[12.5px] font-extrabold px-3 py-1 rounded-full" data-testid="hot-tip" style={mine && !popped ? { background: "rgba(255,138,61,.22)", color: "#FFB070" } : { background: "rgba(255,255,255,.08)", color: "#C9D6E0" }}>
          {popped && stage === "show" ? (T.f === mySeat ? $t("Te tronó: quedaste en {0}.º lugar", place) : T.ev === "gone" ? $t("{0} salió del círculo", seats[T.f].p.n) : $t("¡Le tronó a {0}!", seats[T.f].p.n))
            : T.ev === "bad" && stage === "show" ? (mine ? $t("¡Fallaste! Va otra palabra") : $t("{0} falló", seats[T.h].p.n))
            : mine ? $t("🔥 ¡La tienes tú! Contesta para pasarla") : inGame ? $t("La tiene {0}. ¡Prepárate!", seats[T.h].p.n) : $t("Ya saliste. Mira quién gana 👀")}
        </p>
        <div className="h-[72px] flex flex-col items-center justify-center">
          <p {...target()} {...fit(word.en, 38, 330, 0.4)} data-testid="word" className="text-[38px] font-black leading-tight">{T.ev === "start" && stage === "show" ? "…" : word.en}</p>
          {!(T.ev === "start" && stage === "show") && <Roma word={word} size={15} />}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 flex-none" data-testid="options">
        {opts.map((id, i) => {
          const o = byId(id), hide = T.ev === "start" && stage === "show";
          const st = showing ? (i === g ? "ok" : i === T.x ? "bad" : "dim") : picked >= 0 ? (i === g ? "ok" : i === picked ? "bad" : "dim") : mine ? "idle" : "watch";
          return (
            <button key={`${T.k}:${i}`} data-nosfx disabled={!mine || stage !== "ask"} onClick={() => tap(i)} className="rounded-[16px] border-2 px-2 h-[62px] flex items-center justify-center gap-2" style={OPT[st]}>
              {!hide && <><span className="text-[25px] leading-none flex-none">{o.emoji}</span><span className="text-[14.5px] font-bold leading-tight min-w-0 break-words">{o.es}</span></>}
            </button>
          );
        })}
      </div>
      {T.ev === "start" && T.k === 1 && stage === "show" && <Countdown key={T.g} onDone={() => {}} />}
    </div>
  );
}
