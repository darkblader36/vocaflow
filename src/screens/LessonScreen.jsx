import { stopSpeech, preloadWords } from "../lib/audio";
import React, { useEffect, useState } from "react";
import { X, Sparkles, Zap } from "lucide-react";
import WordCard from "../components/WordCard";
import Axo from "../components/Axo";
import ConfirmExit from "../components/ConfirmExit";
import { sfx } from "../lib/sound";
import StageIntro from "../components/StageIntro";
import Practice from "../components/Practice";
import { buildPractice, PRACTICE_BONUS_XP } from "../lib/practice";
import { countsAsReview } from "../lib/srs";
import { XP_PER_WORD } from "../lib/game";
import { WORDS, withRoma, withArt } from "../data/words";
import { track } from "../lib/track";
import { $t } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";

// Lección: cada palabra es una carta ("Mostrar significado" → "Guardar en mi colección"),
// luego una ronda de práctica (escuchar, elegir, armar, unir) y el resumen.
export default function LessonScreen({ words, title, statKey, store, onAdvanceWord, onComplete, onClose, onDone }) {
  useEffect(() => { preloadWords(words.flatMap((w) => [withArt(w), w.en, w.exEn])); return stopSpeech; }, []); // al salir, que no siga sonando la voz // eslint-disable-line react-hooks/exhaustive-deps
  // Lo que cuenta para XP se decide al empezar (repetir antes de tiempo no suma).
  const [counting] = useState(() => words.filter((w) => countsAsReview(store.cards[w.id])).map((w) => w.id));
  const [newIds] = useState(() => words.filter((w) => store.cards[w.id].stage === "new").map((w) => w.id));
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [intro, setIntro] = useState(true);
  const [plan] = useState(() => buildPractice(words));
  const [practice, setPractice] = useState(null); // { firstTry, total } al terminarla
  const [leaving, setLeaving] = useState(false); // aviso antes de salir a medias
  const total = words.length;
  const word = words[idx];

  const available = WORDS.filter((w) => store.isPremium || w.free);
  const collected = available.filter((w) => store.cards[w.id].stage !== "new").length;

  const phase = idx < total ? "cards" : plan.length > 0 && !practice ? "practice" : "done";
  const perfect = !!practice && practice.firstTry === practice.total;
  const bonus = perfect && counting.length > 0 ? PRACTICE_BONUS_XP : 0;

  useEffect(() => { track("lesson_start", statKey); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Al terminar: cuenta para las misiones solo si la lección tuvo algo que sumar.
  useEffect(() => {
    if (phase !== "done") return;
    sfx("complete");
    track("lesson_end", statKey);
    if (counting.length > 0 && onComplete) onComplete(bonus);
  }, [phase === "done"]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    sfx(newIds.includes(word.id) ? "collect" : "correct");
    onAdvanceWord(word.id);
    setRevealed(false);
    setIdx((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {leaving && (
        <ConfirmExit axo={store.axo} title={$t("¿Salir de la lección?")} onStay={() => setLeaving(false)} onLeave={() => { track("lesson_leave", statKey); onClose(); }}
          text={phase === "practice" ? $t("Tus cartas ya están guardadas. Solo te falta terminar la práctica.")
            : idx > 0 ? $t("Vas {0} de {1}. Las cartas que ya guardaste se quedan contigo, pero te falta terminar la lección.", idx, total)
            : $t("Aún no guardas ninguna carta de esta lección.")} />
      )}
      {intro ? (
        <StageIntro kind="lesson" title={title} count={total} axo={store.axo} onDone={() => setIntro(false)} />
      ) : phase === "practice" ? (
        <Practice plan={plan} words={words} onExit={() => setLeaving(true)} onFinish={setPractice} />
      ) : phase === "done" ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-2 overflow-y-auto">
          <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={150} full live />
          <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">{$t("LECCIÓN COMPLETADA")}</p>
          <p className="text-2xl font-extrabold">{title}</p>
          {newIds.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 mt-3 max-w-[300px]">
              {words.filter((w) => newIds.includes(w.id)).map((w) => (
                <span key={w.id} className="flex items-center gap-1 text-[13px] font-bold bg-white/[.08] border border-white/10 rounded-xl px-2 py-1">
                  {w.emoji} {withRoma(w)}
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <span className="flex items-center gap-1 text-sm font-extrabold text-[#6CC4FF] bg-[#6CC4FF]/10 px-3 py-1.5 rounded-full">
              <Zap size={14} fill="#6CC4FF" strokeWidth={2} /> +{counting.length * XP_PER_WORD + bonus} XP
            </span>
            {newIds.length > 0 && (
              <span className="flex items-center gap-1 text-sm font-extrabold text-[#F5B83D] bg-[#F5B83D]/10 px-3 py-1.5 rounded-full">
                <Sparkles size={14} strokeWidth={2.4} /> {$t("+{0} cartas", newIds.length)}
              </span>
            )}
          </div>
          {practice && (
            <p className="text-sm font-bold mt-3" style={{ color: perfect ? "#F5B83D" : "#C9D6E0" }}>
              {perfect ? $t("🎯 ¡Práctica perfecta!{0}", bonus ? $t(" +{0} XP extra", bonus) : "") : $t("Práctica: {0} de {1} a la primera", practice.firstTry, practice.total)}
            </p>
          )}
          {counting.length === 0 && (
            <p className="text-xs text-[#9FB3C2] mt-2 max-w-[260px]">{$t("Estas palabras aún no te toca repasarlas, así que esta vez no suma XP.")}</p>
          )}
          <p className="text-xs text-[#9FB3C2] font-semibold mt-3">{$t("Colección: {0} / {1} cartas", collected, available.length)}</p>
          <button onClick={onDone} className="mt-6 w-full max-w-[320px] h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] text-[17px] font-extrabold"
            style={{ boxShadow: "0 0 28px rgba(63,208,168,.3)" }}>
            {$t("Continuar")}
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 px-4 pt-4">
            <button onClick={() => setLeaving(true)} aria-label={$t("Cerrar")}><X size={22} color="#9FB3C2" strokeWidth={2.5} /></button>
            <div className="flex-1 flex gap-1">
              {words.map((w, i) => (
                <i key={w.id} className="flex-1 h-2 rounded-full" style={{ background: i < idx ? "#3FD0A8" : i === idx ? "linear-gradient(90deg,#3FD0A8 50%,rgba(255,255,255,.12) 50%)" : "rgba(255,255,255,.12)" }} />
              ))}
            </div>
            <span className="text-xs font-bold text-[#9FB3C2]">{idx + 1}/{total}</span>
          </div>
          <p className="text-center text-xs font-bold text-[#9FB3C2] mt-3">{title}</p>
          <p className="flex items-center justify-center gap-1.5 text-[13px] font-bold text-[#F5B83D] mt-1 mb-3 h-5">
            {newIds.includes(word.id) && <><Sparkles size={14} strokeWidth={2.4} /> {$t("¡Nueva carta para tu colección!")}</>}
          </p>
          <div className="flex-1 overflow-y-auto px-6 pb-4">
            <WordCard word={word} revealed={revealed} />
          </div>
          <div className="px-5 pb-8 pt-2">
            {!revealed ? (
              <button data-nosfx onClick={() => { setRevealed(true); sfx("reveal"); }} className="w-full h-14 rounded-[18px] border-[1.5px] border-white/30 text-white text-[17px] font-extrabold">
                {$t("Mostrar significado")}
              </button>
            ) : (
              <button data-nosfx onClick={save} className="w-full h-14 rounded-[18px] text-[#3A2600] text-[17px] font-extrabold"
                style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.35)" }}>
                {newIds.includes(word.id) ? $t("Guardar en mi colección") : $t("Siguiente")}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
