import React, { useEffect, useRef, useState } from "react";
import { fit } from "../lib/fit";
import { X, Volume2, Snail, Check, RotateCcw } from "lucide-react";
import { speakWord, speakLater, stopSpeech, NEXT_AUDIO_DELAY, SLOW_RATE, SHOW_SLOW_AUDIO } from "../lib/audio";
import { sfx } from "../lib/sound";
import { retryOf, unitsOf, MAX_RETRIES } from "../lib/practice";
import { moraSound } from "../lib/kana";
import { isKana, kana as koreanKana } from "../lib/hangul";
import { $t, target } from "../lib/i18n";
import { withArt } from "../data/words";

const PROMPT = {
  listen: $t("Escucha y elige qué significa"),
  choose: $t("Elige la palabra en inglés"),
  build: $t("Arma la palabra en inglés"),
  pairs: $t("Une cada palabra con su significado"),
  sentence: $t("Completa la frase"),
};

function SpeakButtons({ word, big = false }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button data-nosfx onClick={() => speakWord(word.en)} aria-label={$t("Escuchar")}
        className={`${big ? "w-24 h-24" : "w-12 h-12"} rounded-full flex items-center justify-center`}
        style={{ background: "linear-gradient(160deg,#3FD0A8,#2BA886)", boxShadow: "0 0 30px rgba(63,208,168,.35)" }}>
        <Volume2 size={big ? 42 : 22} color="#08322A" strokeWidth={2.4} />
      </button>
      {SHOW_SLOW_AUDIO && <button data-nosfx onClick={() => speakWord(word.en, SLOW_RATE)} aria-label={$t("Escuchar lento")}
        className={`${big ? "w-14 h-14" : "w-10 h-10"} rounded-full border-[1.5px] border-white/25 flex items-center justify-center`}>
        <Snail size={big ? 24 : 18} color="#C9D6E0" strokeWidth={2.2} />
      </button>}
    </div>
  );
}

// Salida para quien no puede oír (sin volumen, en un lugar público o un teléfono sin voz): se muestra una pista escrita.
export const CantHear = ({ onClick }) => (
  <button onClick={onClick} className="mt-3 px-3 py-1 text-[13.5px] font-semibold text-[#9FB3C2] underline underline-offset-4">{$t("No puedo escuchar ahora")}</button>
);

// Lectura en letras normales bajo una palabra japonesa.
export const Roma = ({ word, size = 12 }) => (word.roma ? <span className="font-semibold text-[#9FB3C2] leading-tight" style={{ fontSize: size }}>{word.roma}</span> : null);

function Option({ children, state, onClick }) {
  const styles = {
    idle: { background: "rgba(255,255,255,.06)", borderColor: "rgba(255,255,255,.12)" },
    sel: { background: "rgba(108,196,255,.14)", borderColor: "#6CC4FF" },
    ok: { background: "rgba(63,208,168,.16)", borderColor: "#3FD0A8" },
    bad: { background: "rgba(255,143,171,.14)", borderColor: "#FF8FAB" },
    dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.45 },
  };
  return (
    <button onClick={onClick} className="rounded-[18px] border-2 px-3 py-3 min-h-[84px] flex flex-col items-center justify-center gap-1 transition-colors"
      style={styles[state]}>
      {children}
    </button>
  );
}

// Escucha y elige (significado) o elige la palabra en inglés.
function ChoiceExercise({ ex, status, picked, setPicked }) {
  const listen = ex.type === "listen";
  const [reading, setReading] = useState(false); // no puede escuchar ahora: se muestra la palabra escrita
  useEffect(() => { setReading(false); if (listen) speakLater(ex.word.en, NEXT_AUDIO_DELAY); }, [ex.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const stateOf = (o) => {
    if (!status) return picked === o.id ? "sel" : "idle";
    if (o.id === ex.word.id) return "ok";
    return picked === o.id ? "bad" : "dim";
  };
  return (
    <>
      {listen ? (
        <div className="py-6 flex flex-col items-center">
          <SpeakButtons word={ex.word} big />
          {reading ? <p {...target()} className="text-[24px] font-extrabold mt-3">{ex.word.en}</p> : !status && <CantHear onClick={() => setReading(true)} />}
        </div>
      ) : (
        <div className="flex flex-col items-center py-4">
          <span className="text-[84px] leading-none">{ex.word.emoji}</span>
          <p className="text-[26px] font-extrabold mt-2">{ex.word.es}</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        {ex.options.map((o) => (
          <Option key={o.id} state={stateOf(o)} onClick={() => { if (status) return; setPicked(o.id); if (!listen) speakWord(o.en); }}>
            {listen ? (
              <>
                <span className="text-[42px] leading-none">{o.emoji}</span>
                <span className="text-[15px] font-bold">{o.es}</span>
              </>
            ) : (
              <><span {...target()} {...fit(o.en, 19, 142)} className="text-[19px] font-extrabold">{o.en}</span><Roma word={o} /></>
            )}
          </Option>
        ))}
      </div>
    </>
  );
}

// Completa la frase: la frase de ejemplo con un hueco y su traducción como pista.
function SentenceExercise({ ex, status, picked, setPicked }) {
  const { before, match, after } = ex.parts;
  const chosen = ex.options.find((o) => o.id === picked);
  const fill = status ? match : chosen ? chosen.en : null;
  const color = status === "ok" ? "#3FD0A8" : status === "wrong" ? "#3FD0A8" : "#6CC4FF";
  const stateOf = (o) => {
    if (!status) return picked === o.id ? "sel" : "idle";
    if (o.id === ex.word.id) return "ok";
    return picked === o.id ? "bad" : "dim";
  };
  return (
    <>
      <div className="rounded-[20px] bg-white/[.05] border border-white/10 px-4 py-5 mt-2 mb-5">
        <p {...target()} className="text-[22px] font-extrabold leading-snug text-center">
          {before}
          <span className="inline-block min-w-[86px] mx-0.5 px-1.5 border-b-[3px] text-center" style={{ borderColor: color, color }}>
            {fill || "\u00A0"}
          </span>
          {after}
        </p>
        {status && ex.word.exRoma && <p className="text-[14px] text-[#DCE6EE] text-center mt-2">{ex.word.exRoma}</p>}
        <p className="text-[14px] text-[#9FB3C2] text-center mt-3">{ex.word.exEs}</p>
        {status && <div className="mt-3"><SpeakButtons word={{ en: ex.word.exEn }} /></div>}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {ex.options.map((o) => (
          <Option key={o.id} state={stateOf(o)} onClick={() => { if (!status) setPicked(o.id); }}>
            <span {...target()} {...fit(o.en, 19, 142)} className="text-[19px] font-extrabold">{o.en}</span><Roma word={o} />
          </Option>
        ))}
      </div>
    </>
  );
}

// Arma la palabra tocando letras.
function BuildExercise({ ex, status, picked, setPicked }) {
  const target = unitsOf(ex.word);
  const kana = !!ex.word.kana;
  const used = new Set(picked);
  return (
    <>
      <div className="flex flex-col items-center py-2">
        <span className="text-[80px] leading-none">{ex.word.emoji}</span>
        <p className="text-[24px] font-extrabold mt-2">{ex.word.es}</p>
        <div className="mt-3"><SpeakButtons word={ex.word} /></div>
      </div>
      <div className="flex justify-center flex-wrap gap-1.5 mt-5">
        {target.map((_, i) => {
          const tile = picked[i];
          const letter = tile !== undefined ? ex.letters[tile] : "";
          const color = status === "ok" ? "#3FD0A8" : status === "wrong" ? "#FF8FAB" : letter ? "#FFFFFF" : "rgba(255,255,255,.25)";
          return (
            <button key={i} disabled={!!status || tile === undefined} onClick={() => setPicked(picked.filter((_, j) => j !== i))}
              className={`${kana ? "w-[46px] text-[20px]" : "w-[34px] text-[24px]"} h-[44px] rounded-xl border-b-[3px] flex items-center justify-center font-extrabold`}
              style={{ borderColor: color, color, background: letter ? "rgba(255,255,255,.07)" : "transparent" }}>
              {letter}
            </button>
          );
        })}
      </div>
      {status === "wrong" && <p className="text-center text-sm font-bold text-[#3FD0A8] mt-2">{ex.word.kana ? `${ex.word.kana} · ${ex.word.roma}` : ex.word.en}</p>}
      <div className="flex justify-center flex-wrap gap-2 mt-6">
        {ex.letters.map((l, i) => (
          <button key={i} disabled={!!status || used.has(i) || picked.length >= target.length}
            onClick={() => setPicked([...picked, i])}
            className={`${kana ? "w-[54px] h-[58px] text-[21px] leading-none flex flex-col items-center justify-center gap-1" : "w-[46px] h-[50px] text-[24px]"} rounded-[14px] font-extrabold border-2 transition-opacity`}
            style={{ background: "rgba(255,255,255,.08)", borderColor: "rgba(255,255,255,.16)", opacity: used.has(i) ? 0.15 : 1 }}>
            {l}{kana && <span className="text-[12px] font-bold text-[#9FB3C2]">{isKana(ex.word.roma) ? koreanKana(l) : moraSound(l)}</span>}
          </button>
        ))}
      </div>
    </>
  );
}

// Une parejas: inglés a la izquierda, español a la derecha.
function PairsExercise({ ex, status, onSolved }) {
  const [left, setLeft] = useState(null);
  const [right, setRight] = useState(null);
  const [matched, setMatched] = useState([]);
  const [bad, setBad] = useState(null);
  const [mistakes, setMistakes] = useState(0);

  const tryMatch = (l, r) => {
    if (l === null || r === null) return;
    if (l === r) {
      const next = [...matched, l];
      setMatched(next); setLeft(null); setRight(null);
      if (next.length === ex.left.length) { sfx("correct"); onSolved(mistakes === 0); } else sfx("collect");
    } else {
      sfx("wrong"); setMistakes((m) => m + 1); setBad([l, r]);
      setTimeout(() => { setBad(null); setLeft(null); setRight(null); }, 550);
    }
  };
  const stateOf = (id, side) => {
    if (matched.includes(id)) return "ok";
    if (bad && bad[side === "l" ? 0 : 1] === id) return "bad";
    return (side === "l" ? left : right) === id ? "sel" : "idle";
  };
  const cell = (id, side, content) => (
    <Option key={side + id} state={stateOf(id, side)} onClick={() => {
      if (status || matched.includes(id) || bad) return;
      if (side === "l") { setLeft(id); const w = ex.left.find((x) => x.id === id); speakWord(w.en); tryMatch(id, right); }
      else { setRight(id); tryMatch(left, id); }
    }}>
      {content}
    </Option>
  );
  return (
    <div className="grid grid-cols-2 gap-2.5 mt-2">
      <div className="flex flex-col gap-2.5">
        {ex.left.map((w) => cell(w.id, "l", <><span {...fit(w.en, 18, 142)} className="text-[18px] font-extrabold">{w.en}</span><Roma word={w} /></>))}
      </div>
      <div className="flex flex-col gap-2.5">
        {ex.right.map((w) => cell(w.id, "r", <span className="text-[15px] font-bold flex items-center gap-1.5"><span className="text-[26px]">{w.emoji}</span>{w.es}</span>))}
      </div>
    </div>
  );
}

// Ronda de práctica completa. Un fallo regresa el ejercicio al final (máximo MAX_RETRIES veces).
export default function Practice({ plan, words, onExit, onFinish }) {
  const [queue, setQueue] = useState(plan);
  const [pos, setPos] = useState(0);
  const [status, setStatus] = useState(null); // null | ok | wrong
  const [picked, setPicked] = useState(plan[0]?.type === "build" ? [] : null); // id (opciones) o lista de letras (armar)
  const [firstTry, setFirstTry] = useState(0);
  const checkedAt = useRef(0);
  const ex = queue[pos];

  const result = (ok) => {
    setStatus(ok ? "ok" : "wrong");
    if (ok && !ex.retries) setFirstTry((n) => n + 1);
    if (!ok && (ex.retries || 0) < MAX_RETRIES) setQueue((q) => [...q, retryOf(ex, words)]);
  };
  const check = () => {
    const ok = ex.type === "build" ? picked.map((i) => ex.letters[i]).join("") === unitsOf(ex.word).join("") : picked === ex.word.id;
    sfx(ok ? "correct" : "wrong");
    result(ok);
    checkedAt.current = Date.now();
    speakLater(ex.type === "sentence" ? ex.word.exEn : ex.word.en, 250); // en "completa la frase" se oye la frase entera
  };
  const next = () => {
    if (Date.now() - checkedAt.current < 400) return; // evita pasar sin querer con un doble toque
    stopSpeech();
    if (pos + 1 < queue.length) {
      setPicked(queue[pos + 1].type === "build" ? [] : null);
      setStatus(null);
      setPos((p) => p + 1);
    } else onFinish({ firstTry, total: plan.length });
  };

  if (!ex) return null;
  const ready = ex.type === "build" ? picked?.length === unitsOf(ex.word).length : picked !== null;
  const done = pos + (status ? 1 : 0);

  return (
    <>
      <div className="flex items-center gap-3 px-4 pt-4">
        <button onClick={onExit} aria-label={$t("Cerrar")}><X size={22} color="#9FB3C2" strokeWidth={2.5} /></button>
        <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${(done / queue.length) * 100}%`, background: "linear-gradient(90deg,#FF8FAB,#F5B83D)" }} />
        </div>
        <span className="text-xs font-bold text-[#9FB3C2]">{Math.min(pos + 1, queue.length)}/{queue.length}</span>
      </div>
      <p className="text-center text-[11px] font-extrabold tracking-[.16em] text-[#FF8FAB] mt-3">{$t("PRÁCTICA{0}", ex.retries ? $t(" · OTRA VEZ") : "")}</p>
      <p className="text-center text-[19px] font-extrabold mt-0.5 px-6">{PROMPT[ex.type]}</p>

      <div key={ex.key} className="flex-1 overflow-y-auto px-5 pt-3 pb-4 vf-rise">
        {(ex.type === "listen" || ex.type === "choose") && <ChoiceExercise ex={ex} status={status} picked={picked} setPicked={setPicked} />}
        {ex.type === "sentence" && <SentenceExercise ex={ex} status={status} picked={picked} setPicked={setPicked} />}
        {ex.type === "build" && <BuildExercise ex={ex} status={status} picked={picked} setPicked={setPicked} />}
        {ex.type === "pairs" && <PairsExercise ex={ex} status={status} onSolved={(clean) => { setStatus("ok"); if (clean && !ex.retries) setFirstTry((n) => n + 1); }} />}
      </div>

      {status ? (
        <div className="px-5 pt-4 pb-8 rounded-t-[24px] vf-rise" style={{ background: status === "ok" ? "rgba(63,208,168,.14)" : "rgba(255,143,171,.13)" }}>
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center flex-none" style={{ background: status === "ok" ? "#3FD0A8" : "#FF8FAB" }}>
              {status === "ok" ? <Check size={20} color="#08322A" strokeWidth={3} /> : <RotateCcw size={18} color="#3A0A18" strokeWidth={3} />}
            </div>
            <div>
              <p className="font-extrabold text-[17px]" style={{ color: status === "ok" ? "#3FD0A8" : "#FF8FAB" }}>
                {status === "ok" ? (ex.type === "pairs" ? $t("¡Todas las parejas!") : $t("¡Muy bien!")) : $t("Casi. Te la vuelvo a preguntar")}
              </p>
              {ex.word && (
                <p className="text-sm text-[#C9D6E0]"><b className="text-white">{withArt(ex.word)}</b> · {ex.word.phon} · {ex.word.es}</p>
              )}
            </div>
          </div>
          <button onClick={next} className="w-full h-14 rounded-[18px] text-[17px] font-extrabold"
            style={status === "ok"
              ? { background: "#3FD0A8", color: "#08322A", boxShadow: "0 0 28px rgba(63,208,168,.3)" }
              : { background: "#FF8FAB", color: "#3A0A18" }}>
            {$t("Continuar")}
          </button>
        </div>
      ) : (
        <div className="px-5 pb-8 pt-2">
          {ex.type !== "pairs" && (
            <button data-nosfx onClick={check} disabled={!ready}
              className="w-full h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] text-[17px] font-extrabold disabled:opacity-35"
              style={{ boxShadow: ready ? "0 0 28px rgba(63,208,168,.3)" : "none" }}>
              {$t("Comprobar")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
