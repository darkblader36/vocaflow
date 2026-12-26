import React, { useEffect, useRef, useState } from "react";
import { fit } from "../lib/fit";
import { Roma, CantHear } from "./Practice";
import { X, Volume2 } from "lucide-react";
import { speakWord, speakLater, stopSpeech, preloadWords, NEXT_AUDIO_DELAY } from "../lib/audio";
import { sfx } from "../lib/sound";
import { pointsFor, QUESTION_MS, loadRun, saveRun, sawNext } from "../lib/challenge";
import { $t, target, lang, LANGS, languageName } from "../lib/i18n";

const PROMPT = { listen: $t("Escucha y elige qué significa"), meaning: $t("¿Qué significa?"), reverse: $t("¿Cómo se dice en inglés?") };
const OPT = {
  idle: { background: "rgba(255,255,255,.06)", borderColor: "rgba(255,255,255,.12)" },
  ok: { background: "rgba(63,208,168,.16)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.14)", borderColor: "#FF8FAB" },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.45 },
};

// Ronda de 10 preguntas rápidas de un reto (1 vs 1, 2 vs 2 o batalla de 5).
// runKey: guarda lo contestado para seguir donde iba si sale a medias (retos de un amigo, de grupo y del día).
// ghost = { n, q } marcador en vivo del rival (solo 1 vs 1). Las palabras premium llevan una estrellita.
export default function QuestionRound({ questions, course = lang, ghost, runKey, onClose, onFinish }) {
  useEffect(() => { preloadWords(questions.map((x) => x.word.en), tg); return stopSpeech; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tg = LANGS[course].teaches; // idioma de las palabras (puede no ser el del curso abierto)
  const attrs = course === lang ? target() : { lang: tg };
  const [before] = useState(() => loadRun(runKey, course).slice(0, questions.length));
  const [stale] = useState(() => (sawNext(runKey, course) ? before.length : -1)); // salió con esta pregunta a la vista: ya no da puntos por rapidez
  const [idx, setIdx] = useState(Math.min(before.length, questions.length - 1));
  const [picked, setPicked] = useState(null);
  const [scores, setScores] = useState(before);
  const [gain, setGain] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [count, setCount] = useState(4); // cuenta regresiva: 4 → "3", 3 → "2", 2 → "1", 1 → "¡Ya!" (0 = jugando)
  const [combo, setCombo] = useState(0); // aciertos seguidos (solo se celebra; no cambia los puntos)
  const [reading, setReading] = useState(-1); // pregunta en la que no pudo escuchar: se le muestra la palabra escrita
  const startRef = useRef(0);
  const q = questions[idx];

  // 3, 2, 1, ¡Ya!: el reloj del bono de rapidez arranca hasta que empieza la primera pregunta.
  useEffect(() => {
    if (count <= 0) return undefined;
    sfx(count === 1 ? "reveal" : "tap");
    const t = setTimeout(() => setCount((c) => c - 1), count === 1 ? 650 : 600);
    return () => clearTimeout(t);
  }, [count]);

  useEffect(() => {
    if (count > 0) return undefined;
    startRef.current = performance.now(); setElapsed(0);
    saveRun(runKey, scores, course, idx);
    if (q.kind === "listen") speakLater(q.word.en, idx === 0 ? 400 : NEXT_AUDIO_DELAY, undefined, tg);
    const t = setInterval(() => setElapsed(performance.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [idx, count > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = (all) => { saveRun(runKey, null, course); onFinish(all); };
  useEffect(() => { if (before.length >= questions.length) done(before); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (opt) => {
    if (picked || count > 0 || scores.length >= questions.length) return;
    const ok = opt.id === q.word.id;
    const pts = pointsFor(ok, idx === stale ? Infinity : performance.now() - startRef.current, q.kind);
    setPicked(opt.id); setGain(pts);
    sfx(ok ? "correct" : "wrong");
    const nextCombo = ok ? combo + 1 : 0;
    setCombo(nextCombo);
    if (nextCombo >= 3 && [3, 5, 7, 10].includes(nextCombo)) setTimeout(() => sfx("claim"), 220);
    if (q.kind !== "listen") speakLater(q.word.en, 250, undefined, tg); // siempre se oye la palabra en el idioma del reto
    const next = [...scores, pts];
    setScores(next);
    saveRun(runKey, next, course, idx);
    setTimeout(() => {
      setPicked(null); setGain(null);
      if (idx + 1 < questions.length) { stopSpeech(); setIdx(idx + 1); return; }
      done(next);
    }, 1000);
  };

  const myTotal = scores.reduce((a, b) => a + b, 0);
  const ghostTotal = ghost ? (ghost.q || []).slice(0, scores.length).reduce((a, b) => a + b, 0) : null;
  const left = idx === stale ? 0 : Math.max(0, 1 - elapsed / QUESTION_MS);
  const showEs = q.kind !== "reverse";
  const veil = count > 0 ? "invisible" : ""; // en la cuenta regresiva no se ve la pregunta ni las opciones (guardan su lugar)
  return (
    <div className="flex-1 flex flex-col px-5 pt-3 pb-6 relative" style={course === lang ? undefined : { fontFamily: tg === "ja" ? "'VF JP', 'Inter', system-ui, sans-serif" : undefined, wordBreak: tg === "ko" ? "keep-all" : undefined }}>
      <div className="flex items-center gap-3">
        <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
        <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full bg-[#F5B83D] transition-all" style={{ width: `${(idx / questions.length) * 100}%` }} />
        </div>
        <span className="text-[13px] font-bold text-[#9FB3C2]">{idx + 1}/{questions.length}</span>
      </div>
      <div className="flex justify-between items-center mt-3 text-[13px] font-bold">
        <span className="flex items-center gap-1.5">
          <span className="px-3 py-1.5 rounded-full bg-[#3FD0A8]/15 text-[#3FD0A8]">{$t("Tú · {0}", myTotal)}</span>
          {combo >= 3 && <span key={combo} className="bb-banner px-2.5 py-1.5 rounded-full bg-[#FF8F3D]/20 text-[#FFB070]">{$t("🔥 Racha x{0}", combo)}</span>}
        </span>
        {ghost && <span className="px-3 py-1.5 rounded-full bg-white/[.08] text-[#C9D6E0]">{ghost.n} · {ghostTotal}</span>}
      </div>

      {count > 0 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0A1A27]/70 backdrop-blur-[2px]" data-testid="countdown">
          <p className="text-[13px] font-extrabold tracking-[.2em] text-[#9FB3C2]">{$t("¿LISTO?")}</p>
          <p key={count} className="bb-banner text-[120px] font-black leading-none text-white">{count === 1 ? $t("¡Ya!") : count - 1}</p>
        </div>
      )}
      <div className={`${veil} flex-1 flex flex-col items-center justify-center text-center relative`} data-testid="question">
        {!q.word.free && (
          <span className="mb-2 text-[11px] font-extrabold tracking-[.12em] px-2.5 py-1 rounded-full bg-[#F5B83D]/15 text-[#F5B83D] border border-[#F5B83D]/40">{$t("⭐ PALABRA PREMIUM")}</span>
        )}
        <p className="text-[15px] font-bold text-[#9FB3C2]">{q.kind === "reverse" && tg !== LANGS[lang].teaches ? $t("¿Cómo se dice en {0}?", languageName(tg)) : PROMPT[q.kind]}</p>
        {q.kind === "listen" && (
          <button data-nosfx onClick={() => speakWord(q.word.en, undefined, tg)} aria-label={$t("Escuchar otra vez")}
            className="mt-4 w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(160deg,#3FD0A8,#2BA886)", boxShadow: "0 0 30px rgba(63,208,168,.35)" }}>
            <Volume2 size={42} color="#08322A" strokeWidth={2.4} />
          </button>
        )}
        {q.kind === "listen" && (reading === idx
          ? <><p {...attrs} {...fit(q.word.en, 30, 310, 0.4)} className="text-[30px] font-black mt-3 leading-tight">{q.word.en}</p><Roma word={q.word} size={16} /></>
          : !picked && <CantHear onClick={() => setReading(idx)} />)}
        {q.kind === "meaning" && <p {...attrs} {...fit(q.word.en, 44, 310, 0.4)} className="text-[44px] font-black mt-3 leading-tight">{q.word.en}</p>}
        {q.kind === "meaning" && <Roma word={q.word} size={18} />}
        {q.kind === "reverse" && (
          <>
            <span className="text-[72px] leading-none mt-3">{q.word.emoji}</span>
            <p className="text-[32px] font-black mt-2 leading-tight">{q.word.es}</p>
          </>
        )}
        {gain !== null && (
          <p className="absolute top-2 right-2 text-xl font-black animate-[fadeIn_0.2s_ease]" style={{ color: gain ? "#F5B83D" : "#FF8FAB" }}>
            {gain ? `+${gain}` : "+0"}
          </p>
        )}
      </div>

      {idx === stale && !veil && <p className="mb-2 text-center text-[12.5px] font-bold text-[#FFC37A]" data-testid="stale">{$t("Ya habías visto esta pregunta: sin puntos por rapidez.")}</p>}
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-3" title={$t("Bono de rapidez")}>
        <div className="h-full rounded-full" style={{ width: `${(picked ? 0 : left) * 100}%`, background: "linear-gradient(90deg,#F5B83D,#FF8FAB)", transition: "width .1s linear" }} />
      </div>
      <div className="grid grid-cols-2 gap-2.5" data-testid="options">
        {q.options.map((o) => {
          const st = !picked ? "idle" : o.id === q.word.id ? "ok" : o.id === picked ? "bad" : "dim";
          return (
            <button key={o.id} data-nosfx onClick={() => answer(o)}
              className="rounded-[18px] border-2 px-2 py-3 min-h-[78px] flex flex-col items-center justify-center gap-1 transition-colors" style={OPT[st]}>
              {showEs && q.kind === "listen" && <span className={`${veil} text-[34px] leading-none`}>{o.emoji}</span>}
              <span {...(showEs ? {} : { ...attrs, ...fit(o.en, 15, 142) })} className={`${veil} text-[15px] font-bold leading-tight`}>{showEs ? o.es : o.en}</span>{!showEs && !veil && <Roma word={o} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
