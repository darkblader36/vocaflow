import React, { useEffect, useRef, useState } from "react";
import { Roma } from "./Practice";
import Countdown from "./Countdown";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { WRONG_MS, OK_MS, makeDeck } from "../lib/liveDuel";

const OPT = {
  idle: { background: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.13)" },
  ok: { background: "rgba(63,208,168,.2)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.16)", borderColor: "#FF8FAB" },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.45 },
};

// Preguntas sin fin con mis propias palabras (Duelo, Carrera, Jalón): la palabra siempre sale escrita y con su audio;
// se elige su significado. Fallar enseña la respuesta y cuesta 1.5 s. small = la escena de arriba ocupa casi todo.
export default function QuestionPad({ store, frozen, onGo, onHit, onMiss, small, tip }) {
  const [deck] = useState(() => makeDeck(store));
  const [q, setQ] = useState(() => deck.next());
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [going, setGoing] = useState(false);
  const [combo, setCombo] = useState(0);
  const tg = LANGS[lang].teaches;
  const timer = useRef(null);
  useEffect(() => { preloadWords(deck.words.map((w) => w.en), tg); return () => { clearTimeout(timer.current); stopSpeech(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (going && !frozen) speakLater(q.word.en, 60); }, [n, going]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (o) => {
    if (picked || !going || frozen) return;
    const ok = o.id === q.word.id;
    setPicked(o.id); setCombo(ok ? combo + 1 : 0);
    if (ok) onHit(); else { stopSpeech(); sfx("wrong"); onMiss(q.word); deck.again(q); speakLater(q.word.en, 200); }
    timer.current = setTimeout(() => { stopSpeech(); setPicked(null); setQ(deck.next()); setN((x) => x + 1); }, ok ? OK_MS : WRONG_MS);
  };
  const veil = going ? "" : "invisible"; // en la cuenta regresiva no se ve la palabra ni las opciones (guardan su lugar)
  return (
    <div className={`${small ? "flex-none pb-[max(14px,env(safe-area-inset-bottom))]" : "flex-1 min-h-0 pb-[max(20px,env(safe-area-inset-bottom))]"} flex flex-col px-5`}>
      <div className={`${small ? "h-[92px] flex-none" : "flex-1 min-h-0"} flex flex-col items-center justify-center text-center relative`}>
        {tip || <p className={`${small ? "text-[12.5px]" : "text-[14px]"} font-bold text-[#9FB3C2]`}>{$t("¿Qué significa?")}</p>}
        <p {...target()} {...fit(q.word.en, small ? 38 : 44, 310, 0.4)} data-testid="word" className={`${veil} ${small ? "text-[38px]" : "text-[44px] mt-2"} font-black leading-tight`}>{q.word.en}</p>
        {going && <Roma word={q.word} size={small ? 15 : 18} />}
        {!small && combo >= 3 && <span key={combo} className="bb-banner absolute top-2 right-0 px-2.5 py-1 rounded-full bg-[#FF8F3D]/20 text-[#FFB070] text-[12.5px] font-bold">{$t("🔥 Racha x{0}", combo)}</span>}
      </div>
      <div className="grid grid-cols-2 gap-2.5 transition-opacity" style={{ opacity: frozen && !picked ? 0.4 : 1 }} data-testid="options" data-answer={window.__vfTest ? q.options.findIndex((o) => o.id === q.word.id) : undefined}>
        {q.options.map((o) => {
          const st = !picked ? "idle" : o.id === q.word.id ? "ok" : o.id === picked ? "bad" : "dim";
          return (
            <button key={`${n}:${o.id}`} data-nosfx onClick={() => answer(o)} className={`rounded-[18px] border-2 px-2 ${small ? "py-1.5 min-h-[62px]" : "py-2 min-h-[72px]"} flex flex-col items-center justify-center gap-0.5`} style={OPT[st]}>
              <span className={`${veil} ${small ? "text-[23px]" : "text-[26px]"} leading-none`}>{o.emoji}</span>
              <span className={`${veil} ${small ? "text-[14px]" : "text-[15px]"} font-bold leading-tight`}>{o.es}</span>
            </button>
          );
        })}
      </div>
      <Countdown onDone={() => { onGo?.(); setGoing(true); }} />
    </div>
  );
}
