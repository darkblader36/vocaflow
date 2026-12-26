import ConfirmExit from "../components/ConfirmExit";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { fit } from "../lib/fit";
import { X, Zap, Volume2, Shell, Crown, RotateCcw, Gift } from "lucide-react";
import Axo from "../components/Axo";
import ShareCard from "../components/ShareCard";
import StageIntro from "../components/StageIntro";
import { playPositive, playNegative, speakWord, speakLater, stopSpeech, preloadWords, NEXT_AUDIO_DELAY, SLOW_RATE, SHOW_SLOW_AUDIO } from "../lib/audio";
import { sfx } from "../lib/sound";
import { checkAnswer } from "../lib/answers";
import { XP_EXAM_PASS } from "../lib/game";
import { CHAPTERS, PASS_PCT, BOSS_XP, BOSS_SHELLS, BOSS_SCORE, bossQuestions, bossAl, bossDe } from "../data/regions";
import { itemById, equip } from "../data/items";
import { bubbleSvg } from "../components/BubbleBattle";
import Boss from "../components/Boss";
import { Roma, CantHear } from "../components/Practice";
import BossFinale from "../components/BossFinale";
import { hasBossArt } from "../lib/bosses";
import { WORDS, withRoma } from "../data/words";
import { track } from "../lib/track";
import { $t, target } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #3A2347 0%, #1A1830 55%, #0A1A27 100%)";
const FEEDBACK = {
  ok: { bg: "rgba(63,208,168,.12)", border: "rgba(63,208,168,.45)", color: "#3FD0A8", title: $t("¡Golpe certero!") },
  almost: { bg: "rgba(245,184,61,.12)", border: "rgba(245,184,61,.45)", color: "#F5B83D", title: $t("Casi · cuenta como correcta") },
  wrong: { bg: "rgba(255,143,171,.12)", border: "rgba(255,143,171,.45)", color: "#FF8FAB", title: $t("La respuesta era") },
};
const KIND_LABEL = { write: $t("Escribe en inglés"), listen: $t("Escucha y escribe en inglés"), choose: $t("¿Qué significa?") };

// Barra de vida del jefe: cada acierto le quita un golpe. Con 80% de aciertos queda vencido.
function BossBar({ boss, hits, total, shake }) {
  const need = Math.ceil((total * PASS_PCT) / 100);
  const left = Math.max(0, need - hits);
  return (
    <div className="px-5 mt-3">
      <div className="flex items-center gap-2">
        {hasBossArt(boss.chapter)
          ? <span className={shake ? "boss-hit" : ""} key={hits}><Boss chapter={boss.chapter} head size={44} face={shake ? "hit" : "angry"} /></span>
          : <span className={`text-[34px] leading-none ${shake ? "boss-hit" : ""}`} key={hits}>{boss.emoji}</span>}
        <div className="flex-1">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-[#FFC2D2]">{boss.name}</span>
            <span className="text-[#C9D6E0]">{left > 0 ? $t("Faltan {0} aciertos", left) : $t("¡Vencido!")}</span>
          </div>
          <div className="h-3 rounded-full bg-white/10 mt-1 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(left / need) * 100}%`, background: "linear-gradient(90deg,#FF5C86,#FF8FAB)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Result({ chapter, boss, stats, failed, store, firstPass, startLevel, onRetry, onReview, onDone }) {
  const pct = Math.round(((stats.ok + stats.almost) / stats.total) * 100);
  const passed = pct >= PASS_PCT;
  const item = itemById(chapter.boss.item);
  const next = CHAPTERS.find((c) => c.id === chapter.id + 1);
  const nextLocked = next && next.premium && !store.isPremium;
  const leveledUp = store.level.level > startLevel;
  const collected = WORDS.filter((w) => store.cards[w.id].stage !== "new").length;
  // Axo se pone el premio para la foto de la victoria.
  const acc = passed && item ? equip(store.axo.acc, item.id) : store.axo.acc;

  return (
    <div className="flex-1 overflow-y-auto px-5 pt-6 pb-8 flex flex-col items-center text-center">
      <div className="relative">
        {passed && <div className="absolute inset-0 -m-8 rounded-full lake-glow" style={{ background: "radial-gradient(circle, rgba(245,184,61,.45), transparent 65%)" }} />}
        <Axo morph={store.axo.morph} acc={acc} expr={passed ? "celebrate" : "happy"} size={150} full live />
      </div>
      <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">{passed ? $t("¡JEFE VENCIDO!") : $t("EL JEFE RESISTIÓ")}</p>
      <p className="text-[56px] font-black leading-none mt-1">{pct}%</p>
      <p className="text-base font-extrabold mt-2">{passed ? $t("Venciste {0}", bossAl(boss.name)) : boss.name}</p>
      <p className="text-[13px] font-bold text-[#C9D6E0] mt-0.5">{$t("Tú {0}% · {1} {2}%", pct, boss.name, BOSS_SCORE)}</p>
      <p className="text-sm text-[#9FB3C2] mt-1">
        {passed ? $t("Dominas el capítulo {0}: {1}.", chapter.id, chapter.title) : $t("Necesitas {0}% para abrir el capítulo {1}.", PASS_PCT, chapter.id + 1)}
      </p>

      <div className="flex gap-2 mt-4 w-full">
        {[[$t("correctas"), stats.ok, "#3FD0A8"], [$t("casi"), stats.almost, "#F5B83D"], [$t("falladas"), stats.wrong, "#FF8FAB"]].map(([l, n, c]) => (
          <div key={l} className="flex-1 rounded-2xl bg-white/[.06] border border-white/10 py-2">
            <p className="text-xl font-extrabold" style={{ color: c }}>{n}</p>
            <p className="text-[11px] font-semibold text-[#9FB3C2]">{l}</p>
          </div>
        ))}
      </div>

      {passed && (
        <div className="w-full flex flex-col gap-2 mt-3 text-left">
          {leveledUp && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-[#F5B83D]/15 border border-[#F5B83D]/40 text-white font-bold">{$t("⬆️ ¡Subiste al nivel {0}!", store.level.level)}</div>
          )}
          <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-white/[.06] text-[#C9D6E0]">
            <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{XP_EXAM_PASS + (firstPass ? BOSS_XP : 0)}</b> XP
            {firstPass && <><span className="mx-1 opacity-40">·</span><Shell size={16} color="#F5B83D" strokeWidth={2.2} /> <b className="text-white">+{BOSS_SHELLS}</b> {$t("conchas")}</>}
          </div>
          {firstPass && item && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-[#FF8FAB]/12 border border-[#FF8FAB]/40 text-[#FFE1E8]">
              <Gift size={16} color="#FF8FAB" strokeWidth={2.4} /> {$t("Accesorio exclusivo:")} <b className="text-white">{item.name}</b>
            </div>
          )}
          {firstPass && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2 bg-[#6CC4FF]/12 border border-[#6CC4FF]/40 text-[#DDF1FF]">
              <span className="w-8 h-8 flex-none" dangerouslySetInnerHTML={{ __html: bubbleSvg(`c:${chapter.id}`) }} />
              <span className="flex-1">{$t("Burbuja nueva para tus retos:")} <b className="text-white">{$t("la {0}", bossDe(chapter.boss.name))}</b></span>
              <button onClick={() => store.setBubbleSkin(`c:${chapter.id}`)} className="text-[12px] font-extrabold rounded-full px-2.5 py-1 bg-white/15">{store.bubbleSkin === `c:${chapter.id}` ? $t("✓ Puesta") : $t("Usar")}</button>
            </div>
          )}
          {next && (
            <div className="flex items-center gap-2 text-sm rounded-2xl px-3 py-2.5 bg-white/[.06] text-[#C9D6E0]">
              {nextLocked ? <Crown size={16} color="#F5B83D" /> : "🗺️"} {$t("Capítulo {0}:", next.id)} <b className="text-white">{next.title}</b>{nextLocked ? $t(" (Premium)") : $t(" desbloqueado")}
            </div>
          )}
        </div>
      )}

      {failed.length > 0 && (
        <div className="w-full mt-3 text-left rounded-2xl px-3 py-2.5 bg-white/[.05] border border-white/10">
          <p className="text-[13px] font-bold text-white">{passed ? $t("Para repasar") : $t("Para volver a retarlo")}</p>
          {!passed && <p className="text-[12.5px] text-[#9FB3C2] mt-0.5">{$t("Repasa estas palabras en Repaso y el jefe te dejará intentarlo otra vez (o vuelve mañana).")}</p>}
          <p className="text-[13px] leading-7 mt-1">
            {failed.map((w) => <span key={w.id} className="inline-block mr-1.5 px-2 rounded-full bg-[#FF8FAB]/15 text-[#FF8FAB] font-bold leading-6">{withRoma(w)}</span>)}
          </p>
        </div>
      )}

      {passed && (
        <div className="w-full mt-5">
          <ShareCard kind="chapter" axo={{ ...store.axo, acc }} pct={pct} chapterId={chapter.id} chapterTitle={chapter.title} bossName={boss.name}
            correct={stats.ok + stats.almost} total={stats.total} level={store.level.level} streak={store.streak} words={collected} />
        </div>
      )}
      <div className="w-full flex gap-2 mt-3">
        {!passed && failed.length > 0 && (
          <button onClick={onReview} className="flex-1 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center justify-center gap-2">
            <RotateCcw size={18} strokeWidth={2.5} /> {$t("Ir a Repaso")}
          </button>
        )}
        {!passed && failed.length === 0 && (
          <button onClick={onRetry} className="flex-1 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold">{$t("Reintentar")}</button>
        )}
        <button onClick={onDone} className="flex-1 h-14 rounded-[18px] border-[1.5px] border-white/30 text-white font-extrabold">{$t("Volver al lago")}</button>
      </div>
    </div>
  );
}

// Examen final del capítulo: 30 preguntas mezcladas (escribir, escuchar y escribir, elegir la traducción).
export default function BossExamScreen({ chapterId, store, onClose, onDone, onGoReview }) {
  const [reading, setReading] = useState(null); // pregunta en la que no pudo escuchar: se le muestra el significado
  useEffect(() => stopSpeech, []); // al salir, que no siga sonando la voz
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  const boss = useMemo(() => ({ ...chapter.boss, chapter: chapter.id }), [chapter]);
  const [round, setRound] = useState(0);
  const questions = useMemo(() => bossQuestions(chapterId, store.cards), [chapterId, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = questions.length;
  const [idx, setIdx] = useState(0);
  const [leaving, setLeaving] = useState(false); // aviso antes de salir a medias
  const [answer, setAnswer] = useState("");
  const [check, setCheck] = useState(null); // { result, range, picked }
  const [stats, setStats] = useState({ ok: 0, almost: 0, wrong: 0, total });
  const [failed, setFailed] = useState([]);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [intro, setIntro] = useState(true);
  const [startLevel] = useState(store.level.level);
  const [firstPass, setFirstPass] = useState(false);
  const [finale, setFinale] = useState(hasBossArt(chapterId)); // escena del ataque antes del resultado
  const inputRef = useRef(null);
  const q = questions[idx];

  useEffect(() => {
    if (intro || finished || check) return;
    preloadWords([questions[idx + 1]?.word.en]);
    if (q.kind !== "write") speakLater(q.word.en, idx === 0 ? 250 : NEXT_AUDIO_DELAY);
    if (q.kind !== "choose") inputRef.current?.focus();
  }, [idx, intro, round]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!finished) return;
    const pct = Math.round(((stats.ok + stats.almost) / stats.total) * 100);
    setFirstPass(pct >= PASS_PCT && !store.chapterExams[chapterId]?.passed);
    sfx(pct >= PASS_PCT ? "complete" : "wrong");
    track(pct >= PASS_PCT ? "boss_win" : "boss_lose", String(chapterId));
    store.recordChapterExam(chapterId, pct, stats.ok + stats.almost, failed.map((w) => w.id));
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = () => {
    setRound((r) => r + 1); setIdx(0); setAnswer(""); setCheck(null);
    setStats({ ok: 0, almost: 0, wrong: 0, total }); setFailed([]); setCombo(0); setFinished(false); setFinale(hasBossArt(chapterId));
  };

  if (finished) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
        {finale ? (
          <BossFinale chapter={chapter.id} boss={boss} axo={store.axo} skin={store.bubbleSkin} pct={Math.round(((stats.ok + stats.almost) / stats.total) * 100)} onDone={() => setFinale(false)} />
        ) : <Result chapter={chapter} boss={boss} stats={stats} failed={failed} store={store} firstPass={firstPass} startLevel={startLevel}
          onRetry={retry} onReview={onGoReview} onDone={onDone} />}
      </div>
    );
  }

  const grade = (result, picked) => {
    setCheck({ ...result, picked });
    setStats((s) => ({ ...s, [result.result]: s[result.result] + 1 }));
    if (result.result === "wrong") {
      setCombo(0); setFailed((f) => [...f, q.word]); store.markExamFailure(q.word.id); playNegative();
    } else {
      setCombo((n) => n + 1); store.markCorrect(q.word.id); playPositive();
    }
    if (q.kind !== "choose") speakLater(q.word.en, 350);
  };
  const submit = () => { if (answer.trim()) grade(checkAnswer(answer, q.word.en, q.word)); };
  const choose = (opt) => { if (!check) grade({ result: opt.id === q.word.id ? "ok" : "wrong" }, opt.id); };
  const next = () => {
    stopSpeech();
    setAnswer(""); setCheck(null);
    if (idx + 1 < total) setIdx((i) => i + 1); else setFinished(true);
  };
  const fb = check && FEEDBACK[check.result];
  const hits = stats.ok + stats.almost;

  return (
    <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {leaving && <ConfirmExit axo={store.axo} title={$t("¿Salir de la prueba?")} text={$t("Si sales ahora, esta prueba no cuenta y tendrás que empezarla de nuevo.")} onStay={() => setLeaving(false)} onLeave={onClose} />}
      {intro && <StageIntro kind="boss" title={$t("Capítulo {0} · {1}", chapter.id, boss.name)} boss={boss} count={total} axo={store.axo} onDone={() => setIntro(false)} />}
      <div className="flex items-center gap-3 px-4 pt-4">
        <button onClick={() => setLeaving(true)} aria-label={$t("Salir")}><X size={22} color="#9FB3C2" strokeWidth={2.5} /></button>
        <div className="flex-1 text-center">
          <p className="text-[10.5px] font-extrabold tracking-[.14em] text-[#FF8FAB]">{$t("EXAMEN FINAL · CAPÍTULO {0}", chapter.id)}</p>
          <p className="text-[13px] font-bold text-[#C9D6E0]">{$t("Pregunta {0} de {1}", idx + 1, total)}</p>
        </div>
        <span className={`flex items-center gap-0.5 text-[13px] font-black px-2.5 py-1 rounded-full ${combo >= 2 ? "bg-[#F5B83D] text-[#1E1400]" : "opacity-0"}`}>
          <Zap size={13} fill="#1E1400" strokeWidth={2} /> x{combo}
        </span>
      </div>
      <BossBar boss={boss} hits={hits} total={total} shake={check && check.result !== "wrong"} />

      <div className="flex-1 overflow-y-auto px-6 pt-4">
        <div className="rounded-3xl px-4 py-5 bg-white/[.06] border border-white/10 flex flex-col items-center">
          <p className="text-xs font-bold text-[#9FB3C2]">{KIND_LABEL[q.kind]}</p>
          {q.kind === "write" && (
            <>
              <p className="text-[68px] leading-none mt-3">{q.word.emoji}</p>
              <p className="text-[34px] font-black mt-2 text-center leading-tight">{q.word.es}</p>
            </>
          )}
          {q.kind === "listen" && (
            <div className="flex items-center gap-3 mt-3">
              <button data-nosfx onClick={() => speakWord(q.word.en)} aria-label={$t("Escuchar")}
                className="w-[76px] h-[76px] rounded-full bg-[#3FD0A8] flex items-center justify-center" style={{ boxShadow: "0 0 28px rgba(63,208,168,.4)" }}>
                <Volume2 size={34} color="#08322A" strokeWidth={2.4} />
              </button>
              {SHOW_SLOW_AUDIO && <button data-nosfx onClick={() => speakWord(q.word.en, SLOW_RATE)} aria-label={$t("Escuchar despacio")}
                className="w-12 h-12 rounded-full bg-white/10 border border-white/15 text-[22px]">🐌</button>}
            </div>
          )}
          {q.kind === "listen" && (reading === q
            ? <p className="text-[24px] font-black mt-3 leading-tight">{q.word.es}</p>
            : !check && <CantHear onClick={() => setReading(q)} />)}
          {q.kind === "choose" && (
            <button data-nosfx onClick={() => speakWord(q.word.en)} className="flex items-center gap-2 mt-3">
              <span {...target()} {...fit(q.word.en, 38, 260, 0.4)} className="text-[38px] font-black leading-tight">{q.word.en}</span>
              <Volume2 size={22} color="#3FD0A8" strokeWidth={2.4} />
            </button>
          )}
          {q.kind === "choose" && <Roma word={q.word} size={17} />}
        </div>

        {q.kind === "choose" ? (
          <div className="grid grid-cols-1 gap-2 mt-4">
            {q.options.map((o) => {
              const isAns = o.id === q.word.id;
              const style = !check ? "border-white/15 bg-white/[.05]"
                : isAns ? "border-[#3FD0A8] bg-[#3FD0A8]/15" : check.picked === o.id ? "border-[#FF8FAB] bg-[#FF8FAB]/15" : "border-white/10 opacity-50";
              return (
                <button key={o.id} data-nosfx onClick={() => choose(o)} className={`h-[54px] rounded-[16px] border-[1.5px] text-[17px] font-bold ${style}`}>{o.es}</button>
              );
            })}
          </div>
        ) : (
          <input ref={inputRef} value={answer} onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") (check ? next() : submit()); }}
            readOnly={!!check} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done"
            placeholder={$t("Escribe aquí…")}
            className="mt-4 w-full h-[60px] rounded-[18px] bg-black/25 text-center text-2xl font-bold tracking-wide text-white placeholder:text-white/30 outline-none"
            style={{ border: `2px solid ${fb ? fb.color : "#FF8FAB"}` }} />
        )}

        {fb && q.kind !== "choose" && (
          <div className="mt-3 rounded-[18px] px-3.5 py-3 animate-[fadeIn_0.2s_ease]" style={{ background: fb.bg, border: `1px solid ${fb.border}` }}>
            <p className="text-sm font-bold" style={{ color: fb.color }}>{fb.title}</p>
            {check.result !== "ok" && <p {...target()} {...fit(q.word.en, 26, 300, 0.5)} className="text-[26px] font-extrabold tracking-wide mt-1">{q.word.en}</p>}
            <p className="text-[13px] text-[#C9D6E0] mt-0.5">{$t("{0} {1} · se pronuncia", q.word.emoji, q.word.es)} <b className="text-white">{q.word.phon}</b></p>
            {check.result === "wrong" && <p className="text-xs text-[#9FB3C2] mt-1">{$t("Volverá a tu Repaso para que la practiques.")}</p>}
          </div>
        )}
        {fb && q.kind === "choose" && (
          <p className="mt-3 text-center text-sm font-bold" style={{ color: fb.color }}>
            {check.result === "ok" ? $t("¡Golpe certero!") : `${withRoma(q.word)} = ${q.word.es}`}
          </p>
        )}
      </div>

      <div className="px-5 pb-8 pt-3">
        {(q.kind !== "choose" || check) && (
          <button data-nosfx={check ? undefined : ""} onClick={check ? next : submit} disabled={!check && !answer.trim()}
            className="w-full h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] text-[17px] font-extrabold disabled:opacity-40"
            style={{ boxShadow: "0 0 28px rgba(63,208,168,.3)" }}>
            {check ? (idx + 1 < total ? $t("Siguiente") : $t("Ver resultado")) : $t("Comprobar")}
          </button>
        )}
      </div>
    </div>
  );
}
