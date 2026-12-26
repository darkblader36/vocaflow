import React, { useEffect, useRef, useState } from "react";
import { fit } from "../lib/fit";
import ConfirmExit from "../components/ConfirmExit";
import { X, Zap, Volume2, Shell, MapPin, Crown, RotateCcw, Swords } from "lucide-react";
import Axo from "../components/Axo";
import ShareCard from "../components/ShareCard";
import { playPositive, playNegative, speakWord, speakLater, stopSpeech } from "../lib/audio";
import { sfx } from "../lib/sound";
import StageIntro from "../components/StageIntro";
import { checkAnswer } from "../lib/answers";
import { starsFor, XP_EXAM_PASS, SHELLS_FIRST_PASS } from "../lib/game";
import { REGIONS, CHAPTERS, PASS_PCT, regionForCat } from "../data/regions";
import { WORDS, withRoma } from "../data/words";
import { $t, target } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";
const FEEDBACK = {
  ok: { bg: "rgba(63,208,168,.12)", border: "rgba(63,208,168,.45)", color: "#3FD0A8", title: $t("¡Correcto!") },
  almost: { bg: "rgba(245,184,61,.12)", border: "rgba(245,184,61,.45)", color: "#F5B83D", title: $t("Casi · cuenta como correcta") },
  wrong: { bg: "rgba(255,143,171,.12)", border: "rgba(255,143,171,.45)", color: "#FF8FAB", title: $t("La respuesta era") },
};

function Stars({ n, size = 26 }) {
  return (
    <span className="flex gap-1 justify-center" style={{ fontSize: size, lineHeight: 1 }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ color: i < n ? "#F5B83D" : "rgba(255,255,255,.2)" }}>★</span>)}
    </span>
  );
}

function Result({ region, title, stats, store, startLevel, prevBest, failed, onRetry, onDone, onChallenge }) {
  const pct = Math.round(((stats.ok + stats.almost) / stats.total) * 100);
  const passed = pct >= PASS_PCT;
  const firstPass = passed && (prevBest === null || prevBest < PASS_PCT);
  const stars = starsFor(pct);
  const next = firstPass ? (REGIONS[REGIONS.findIndex((r) => r.cat === region?.cat) + 1] || { chapter: -1 }) : null;
  // La última región de un capítulo abre su examen final (no la siguiente región).
  const bossNext = !!next && next.chapter !== region?.chapter;
  const nextLocked = !!next && !bossNext && !store.isPremium && !!CHAPTERS.find((c) => c.id === next.chapter)?.premium;
  const leveledUp = store.level.level > startLevel;
  const collected = WORDS.filter((w) => store.cards[w.id].stage !== "new").length;

  return (
    <div className="flex-1 overflow-y-auto px-5 pt-6 pb-8 flex flex-col items-center text-center">
      <Axo morph={store.axo.morph} acc={store.axo.acc} expr={passed ? "celebrate" : "happy"} size={130} full live />
      <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">{passed ? $t("PRUEBA SUPERADA") : $t("¡CASI LO LOGRAS!")}</p>
      <p className="text-[56px] font-black leading-none mt-1">{pct}%</p>
      <div className="mt-2"><Stars n={stars} /></div>
      <p className="text-base font-extrabold mt-2">{region?.name || title}</p>
      {!passed && <p className="text-sm text-[#9FB3C2] mt-1">{$t("Necesitas {0}% para abrir la siguiente región. ¡Inténtalo otra vez!", PASS_PCT)}</p>}

      <div className="flex gap-2 mt-4 w-full">
        {[[$t("correctas"), stats.ok, "#3FD0A8"], [$t("casi"), stats.almost, "#F5B83D"], [$t("falladas"), stats.wrong, "#FF8FAB"]].map(([l, n, c]) => (
          <div key={l} className="flex-1 rounded-2xl bg-white/[.06] border border-white/10 py-2">
            <p className="text-xl font-extrabold" style={{ color: c }}>{n}</p>
            <p className="text-[11px] font-semibold text-[#9FB3C2]">{l}</p>
          </div>
        ))}
      </div>

      {(passed || leveledUp) && (
        <div className="w-full flex flex-col gap-2 mt-3 text-left">
          {leveledUp && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-[#F5B83D]/15 border border-[#F5B83D]/40 text-white font-bold">
              {$t("⬆️ ¡Subiste al nivel {0}!", store.level.level)}
            </div>
          )}
          {passed && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-white/[.06] text-[#C9D6E0]">
              <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{XP_EXAM_PASS}</b> XP
              {firstPass && <><span className="mx-1 opacity-40">·</span><Shell size={16} color="#F5B83D" strokeWidth={2.2} /> <b className="text-white">+{SHELLS_FIRST_PASS}</b> {$t("conchas")}</>}
            </div>
          )}
          {next && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-white/[.06] text-[#C9D6E0]">
              {bossNext ? <>{$t("⚔️ ¡Examen final desbloqueado!")} <b className="text-white">{CHAPTERS.find((c) => c.id === region.chapter)?.boss.name}</b></> : <>
              {nextLocked ? <Crown size={16} color="#F5B83D" /> : <MapPin size={16} color="#3FD0A8" />}
              {$t("Nueva región:")} <b className="text-white">{next.name}</b>{nextLocked ? $t(" (Premium)") : ""}</>}
            </div>
          )}
        </div>
      )}

      {failed.length > 0 && (
        <p className="text-[13px] text-[#C9D6E0] mt-3 leading-7">
          {$t("A tu Repaso:")} {failed.map((w) => <span key={w.id} className="inline-block ml-1.5 px-2 rounded-full bg-[#FF8FAB]/15 text-[#FF8FAB] font-bold leading-6">{withRoma(w)}</span>)}
        </p>
      )}

      <div className="w-full mt-5">
        <ShareCard axo={store.axo} pct={pct} stars={stars} passed={passed} regionName={region?.name || title}
          correct={stats.ok + stats.almost} total={stats.total} level={store.level.level} streak={store.streak} words={collected} />
      </div>
      {onChallenge && (
        <button onClick={onChallenge} className="w-full mt-2 h-14 rounded-[18px] font-extrabold flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" }}>
          <Swords size={19} /> {$t("Retar a un amigo")}
        </button>
      )}
      <div className="w-full flex gap-2 mt-2">
        {!passed && (
          <button onClick={onRetry} className="flex-1 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center justify-center gap-2">
            <RotateCcw size={18} strokeWidth={2.5} /> {$t("Reintentar")}
          </button>
        )}
        <button onClick={onDone} className="flex-1 h-14 rounded-[18px] border-[1.5px] border-white/30 text-white font-extrabold">
          {$t("Volver al lago")}
        </button>
      </div>
    </div>
  );
}

// Prueba de región: el usuario escribe la palabra en inglés.
const EXAM_MAX = 20;

export default function ExamScreen({ title, catKey, candidates, store, onCorrect, onFail, onFinish, onClose, onDone, onChallenge }) {
  useEffect(() => stopSpeech, []); // al salir, que no siga sonando la voz
  const region = regionForCat(catKey);
  // Máximo EXAM_MAX palabras al azar por intento (las regiones grandes tienen hasta 45).
  const total = Math.min(candidates.length, EXAM_MAX);
  const shuffle = () => [...candidates].sort(() => Math.random() - 0.5).slice(0, EXAM_MAX);
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState(shuffle);
  const [idx, setIdx] = useState(0);
  const [leaving, setLeaving] = useState(false); // aviso antes de salir a medias
  const [answer, setAnswer] = useState("");
  const [check, setCheck] = useState(null); // { result, range }
  const [stats, setStats] = useState({ ok: 0, almost: 0, wrong: 0, total });
  const [failed, setFailed] = useState([]);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [startLevel] = useState(store.level.level);
  const [intro, setIntro] = useState(true);
  const [prevBest, setPrevBest] = useState(store.examResults[catKey] ?? null);
  const inputRef = useRef(null);

  // Avisa el resultado una sola vez al terminar cada intento.
  useEffect(() => {
    if (!finished) return;
    const pct = Math.round(((stats.ok + stats.almost) / stats.total) * 100);
    if (pct >= PASS_PCT) sfx("complete");
    if (onFinish) onFinish(pct, stats.ok + stats.almost);
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!intro && !check && !finished) inputRef.current?.focus(); }, [idx, check, finished, round, intro]);


  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <Axo morph={store.axo.morph} acc={store.axo.acc} size={120} full live />
          <p className="text-[#C9D6E0]">{$t("Primero completa una lección de esta región.")}</p>
          <button onClick={onClose} className="px-6 h-12 rounded-2xl bg-[#3FD0A8] text-[#08322A] font-extrabold">{$t("Volver")}</button>
        </div>
      </div>
    );
  }

  const retry = () => {
    setPrevBest((b) => Math.max(b ?? 0, Math.round(((stats.ok + stats.almost) / stats.total) * 100)));
    setQuestions(shuffle()); setIdx(0); setAnswer(""); setCheck(null);
    setStats({ ok: 0, almost: 0, wrong: 0, total }); setFailed([]); setCombo(0);
    setFinished(false); setRound((r) => r + 1);
  };

  if (finished) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
        <Result key={round} region={region} title={title} stats={stats} store={store} startLevel={startLevel}
          prevBest={prevBest} failed={failed} onRetry={retry} onDone={onDone}
          onChallenge={onChallenge ? () => onChallenge(candidates) : undefined} />
      </div>
    );
  }

  const word = questions[idx];

  const submit = () => {
    if (!answer.trim()) return;
    const c = checkAnswer(answer, word.en, word);
    setCheck(c);
    setStats((s) => ({ ...s, [c.result]: s[c.result] + 1 }));
    if (c.result === "wrong") {
      setCombo(0); setFailed((f) => [...f, word]); onFail(word.id); playNegative();
    } else {
      setCombo((n) => n + 1); onCorrect(word.id); playPositive();
    }
    speakLater(word.en, 350);
  };
  const next = () => {
    stopSpeech();
    setAnswer(""); setCheck(null);
    if (idx + 1 < questions.length) setIdx((i) => i + 1); else setFinished(true);
  };

  const fb = check && FEEDBACK[check.result];
  const dots = questions.map((q, i) => {
    if (i === idx) return check ? FEEDBACK[check.result].color : "#F5B83D";
    if (i > idx) return "rgba(255,255,255,.12)";
    return failed.some((f) => f.id === q.id) ? "#FF8FAB" : "#3FD0A8";
  });

  return (
    <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {leaving && <ConfirmExit axo={store.axo} title={$t("¿Salir de la prueba?")} text={$t("Si sales ahora, esta prueba no cuenta y tendrás que empezarla de nuevo.")} onStay={() => setLeaving(false)} onLeave={onClose} />}
      {intro && <StageIntro kind="exam" title={region?.name || title} axo={store.axo} onDone={() => setIntro(false)} />}
      <div className="flex items-center gap-3 px-4 pt-4">
        <button onClick={() => setLeaving(true)} aria-label={$t("Salir")}><X size={22} color="#9FB3C2" strokeWidth={2.5} /></button>
        <div className="flex-1 text-center">
          <p className="text-[10.5px] font-extrabold tracking-[.14em] text-[#F5B83D]">{$t("PRUEBA DE REGIÓN")}</p>
          <p className="text-[17px] font-bold">{region?.name || title}</p>
        </div>
        <span className={`flex items-center gap-0.5 text-[13px] font-black px-2.5 py-1 rounded-full ${combo >= 2 ? "bg-[#F5B83D] text-[#1E1400]" : "opacity-0"}`}>
          <Zap size={13} fill="#1E1400" strokeWidth={2} /> x{combo}
        </span>
      </div>
      <div className="flex justify-center flex-wrap gap-[7px] mt-3 px-6">
        {dots.map((c, i) => <i key={i} className="w-3 h-3 rotate-45 rounded-[3px]" style={{ background: c }} />)}
      </div>

      <div className="flex-1 overflow-y-auto px-6 pt-5">
        <div className="rounded-3xl px-4 py-5 bg-white/[.06] border border-white/10 flex flex-col items-center">
          <p className="text-xs font-bold text-[#9FB3C2]">{$t("Escribe en inglés · {0} de {1}", idx + 1, questions.length)}</p>
          <p className="text-[68px] leading-none mt-3">{word.emoji}</p>
          <p className="text-[34px] font-black mt-2 text-center leading-tight">{word.es}</p>
        </div>
        <input
          ref={inputRef}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") (check ? next() : submit()); }}
          readOnly={!!check}
          autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done"
          placeholder={$t("Escribe aquí…")}
          className="mt-4 w-full h-[60px] rounded-[18px] bg-black/25 text-center text-2xl font-bold tracking-wide text-white placeholder:text-white/30 outline-none"
          style={{ border: `2px solid ${fb ? fb.color : "#F5B83D"}` }}
        />
        {fb && (
          <div className="mt-3 rounded-[18px] px-3.5 py-3 animate-[fadeIn_0.2s_ease]" style={{ background: fb.bg, border: `1px solid ${fb.border}` }}>
            <p className="text-sm font-bold" style={{ color: fb.color }}>{fb.title}</p>
            {check.result !== "ok" && (
              <p {...target()} {...fit(word.en, 26, 270, 0.5)} className="text-[26px] font-extrabold tracking-wide mt-1">
                {check.result === "almost" && check.range[1] > check.range[0] ? (
                  <>
                    {word.en.slice(0, check.range[0])}
                    <mark className="bg-[#F5B83D] text-[#1E1400] rounded-md px-0.5">{word.en.slice(check.range[0], check.range[1])}</mark>
                    {word.en.slice(check.range[1])}
                  </>
                ) : word.en}
              </p>
            )}
            <button onClick={() => speakWord(word.en)} className="flex items-center gap-1.5 text-[13px] text-[#C9D6E0] mt-1">
              <Volume2 size={15} color={fb.color} strokeWidth={2.4} /> {$t("se pronuncia")} <b className="text-white">{word.phon}</b>
            </button>
            {check.result === "wrong" && <p className="text-xs text-[#9FB3C2] mt-1">{$t("Volverá a tu Repaso para que la practiques.")}</p>}
          </div>
        )}
      </div>

      <div className="px-5 pb-8 pt-3">
        <button data-nosfx={check ? undefined : ""} onClick={check ? next : submit} disabled={!check && !answer.trim()}
          className="w-full h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] text-[17px] font-extrabold disabled:opacity-40"
          style={{ boxShadow: "0 0 28px rgba(63,208,168,.3)" }}>
          {check ? (idx + 1 < questions.length ? $t("Siguiente") : $t("Ver resultado")) : $t("Comprobar")}
        </button>
      </div>
    </div>
  );
}
