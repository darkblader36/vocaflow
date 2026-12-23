import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Volume2, Swords, Share2, RotateCcw, Zap, Shell } from "lucide-react";
import Axo from "../components/Axo";
import { speakWord, speakLater, stopSpeech, NEXT_AUDIO_DELAY } from "../lib/audio";
import { sfx } from "../lib/sound";
import { buildQuestions, pointsFor, topicOf, challengeUrl, shareLink, QUESTION_MS, CHALLENGE_SIZE } from "../lib/challenge";
import { CHALLENGE_XP, CHALLENGE_SHELLS } from "../hooks/useProgress";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const PROMPT = { listen: "Escucha y elige qué significa", meaning: "¿Qué significa?", reverse: "¿Cómo se dice en inglés?" };

function Player({ p, win, label, flip }) {
  return (
    <div className="flex-1 flex flex-col items-center min-w-0">
      <div className="h-7 text-2xl leading-none">{win ? "👑" : ""}</div>
      <div style={flip ? { transform: "scaleX(-1)" } : undefined}>
        <Axo morph={p.m} acc={p.a} expr={win ? "celebrate" : "happy"} size={104} />
      </div>
      <p className="text-[15px] font-extrabold mt-1 truncate max-w-full">{p.n}</p>
      <p className="text-[11px] font-bold tracking-[.12em] text-[#9FB3C2]">{label}</p>
      <p className="text-[32px] font-black leading-none mt-1" style={{ color: win ? "#F5B83D" : "#EAF2F7" }}>{p.p}</p>
      <p className="text-[12px] font-semibold text-[#9FB3C2]">{p.c}/{CHALLENGE_SIZE} correctas</p>
    </div>
  );
}

// Reto por enlace. data.mode:
//  "create"   → el jugador pone su récord con estas palabras y luego manda el enlace.
//  "incoming" → llegó un reto de un amigo (data.rival): jugar las mismas preguntas y comparar.
//  "reply"    → el amigo respondió a un reto propio: solo se ve el resultado.
export default function ChallengeScreen({ data, store, onClose, onRematch }) {
  useEffect(() => stopSpeech, []);
  const { mode, seed, words, rival } = data;
  const questions = useMemo(() => buildQuestions(words, seed), [words, seed]);
  const topic = useMemo(() => topicOf(words), [words]);
  const stored = store.challenges.played[String(seed)];
  const [phase, setPhase] = useState(mode === "reply" || stored ? "result" : "intro");
  const [name, setName] = useState(store.playerName);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [scores, setScores] = useState([]); // puntos por pregunta
  const [gain, setGain] = useState(null);
  const [reward, setReward] = useState(false);
  const [toast, setToast] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);

  const me = mode === "reply" ? data.me : stored?.me || {
    n: store.playerName || name, m: store.axo.morph, a: store.axo.acc,
    p: scores.reduce((a, b) => a + b, 0), c: scores.filter((x) => x > 0).length, q: scores,
  };

  // Reloj de la pregunta (para el bono de rapidez).
  const q = questions[idx];
  useEffect(() => {
    if (phase !== "play") return undefined;
    startRef.current = performance.now(); setElapsed(0);
    if (q.kind === "listen") speakLater(q.word.en, idx === 0 ? 400 : NEXT_AUDIO_DELAY);
    const t = setInterval(() => setElapsed(performance.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [phase, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    if (!store.playerName) { if (!name.trim()) return; store.setPlayerName(name); }
    sfx("whoosh"); setPhase("play");
  };

  const answer = (opt) => {
    if (picked) return;
    const ms = performance.now() - startRef.current;
    const ok = opt.id === q.word.id;
    const pts = pointsFor(ok, ms, q.kind);
    setPicked(opt.id); setGain(pts);
    sfx(ok ? "correct" : "wrong");
    if (q.kind !== "listen") speakLater(q.word.en, 250); // siempre se oye la palabra en inglés
    const next = [...scores, pts];
    setScores(next);
    setTimeout(() => {
      setPicked(null); setGain(null);
      if (idx + 1 < questions.length) { stopSpeech(); setIdx(idx + 1); return; }
      const mine = { n: store.playerName || name.trim(), m: store.axo.morph, a: store.axo.acc, p: next.reduce((a, b) => a + b, 0), c: next.filter((x) => x > 0).length, q: next };
      setReward(store.challengeRewardsLeft > 0);
      store.recordChallenge({ seed, me: mine, them: rival || null, sent: mode === "create" });
      if (!rival || mine.p >= rival.p) sfx("complete");
      setPhase("result");
    }, 1000);
  };

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const share = async (text, payload) => {
    const r = await shareLink(text, challengeUrl(payload));
    if (r === "copied") flash("¡Enlace copiado! Pégalo en WhatsApp");
    else if (r === "fail") flash("No se pudo compartir el enlace");
  };

  const opponent = mode === "reply" ? rival : (mode === "incoming" ? rival : null);
  const sendChallenge = () => share(`⚔️ ¡Te reto en VocaFlow! Hice ${me.p} puntos (${me.c}/${CHALLENGE_SIZE}) con ${topic}. ¿Me ganas?`, { seed, words, from: me });
  const sendReply = () => {
    const d = me.p - opponent.p;
    const text = d > 0 ? `🏆 ¡Te gané en tu reto de VocaFlow! ${me.p} contra ${opponent.p}. ¿Quieres la revancha?`
      : d < 0 ? `😅 Me ganaste en VocaFlow: ${opponent.p} contra mis ${me.p}. ¡La próxima es mía!`
      : `🤝 ¡Empatamos en VocaFlow! ${me.p} puntos cada uno.`;
    share(text, { seed, words, from: opponent, vs: me });
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl">{toast}</div>}
    </div>
  );
  const closeBtn = <button onClick={onClose} aria-label="Cerrar" className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;

  // ----- Presentación -----
  if (phase === "intro") {
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col">
        <div className="flex">{closeBtn}</div>
        <div className="flex flex-col items-center text-center mt-2">
          <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center gap-1.5"><Swords size={14} /> RETO 1 VS 1</p>
          {rival ? (
            <>
              <div className="mt-3"><Axo morph={rival.m} acc={rival.a} expr="happy" size={130} /></div>
              <p className="text-2xl font-black mt-2"><span className="text-[#3FD0A8]">{rival.n}</span> te reta</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">Hizo <b className="text-white">{rival.p} puntos</b> ({rival.c}/{CHALLENGE_SIZE}) con {topic}. ¿Le ganas?</p>
            </>
          ) : (
            <>
              <div className="mt-3"><Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={130} /></div>
              <p className="text-2xl font-black mt-2">Pon tu récord</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">Juega primero y luego manda el reto a un amigo. Le tocarán <b className="text-white">las mismas preguntas</b>.</p>
            </>
          )}
        </div>
        <div className="mt-5 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed">
          ⚡ {questions.length} preguntas rápidas: escuchar, qué significa y cómo se dice.<br />
          🎯 100 puntos por acierto y hasta 50 más si contestas rápido.
        </div>
        {!store.playerName && (
          <label className="mt-4 block">
            <span className="text-[13px] font-bold text-[#9FB3C2]">Tu nombre (lo verá tu amigo)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} placeholder="Escribe tu nombre"
              className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
          </label>
        )}
        <div className="flex-1" />
        <button onClick={start} disabled={!store.playerName && !name.trim()}
          className="mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-40"
          style={{ background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" }}>
          <Swords size={20} /> {rival ? "Aceptar el reto" : "¡A jugar!"}
        </button>
      </div>
    );
  }

  // ----- Preguntas -----
  if (phase === "play") {
    const myTotal = scores.reduce((a, b) => a + b, 0);
    const rivalTotal = rival ? (rival.q || []).slice(0, scores.length).reduce((a, b) => a + b, 0) : null;
    const left = Math.max(0, 1 - elapsed / QUESTION_MS);
    const showEs = q.kind !== "reverse";
    return shell(
      <div className="flex-1 flex flex-col px-5 pt-3 pb-6">
        <div className="flex items-center gap-3">
          {closeBtn}
          <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-[#F5B83D] transition-all" style={{ width: `${(idx / questions.length) * 100}%` }} />
          </div>
          <span className="text-[13px] font-bold text-[#9FB3C2]">{idx + 1}/{questions.length}</span>
        </div>
        <div className="flex justify-between items-center mt-3 text-[13px] font-bold">
          <span className="px-3 py-1.5 rounded-full bg-[#3FD0A8]/15 text-[#3FD0A8]">Tú · {myTotal}</span>
          {rival && <span className="px-3 py-1.5 rounded-full bg-white/[.08] text-[#C9D6E0]">{rival.n} · {rivalTotal}</span>}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center relative">
          <p className="text-[15px] font-bold text-[#9FB3C2]">{PROMPT[q.kind]}</p>
          {q.kind === "listen" && (
            <button data-nosfx onClick={() => speakWord(q.word.en)} aria-label="Escuchar otra vez"
              className="mt-4 w-24 h-24 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(160deg,#3FD0A8,#2BA886)", boxShadow: "0 0 30px rgba(63,208,168,.35)" }}>
              <Volume2 size={42} color="#08322A" strokeWidth={2.4} />
            </button>
          )}
          {q.kind === "meaning" && <p className="text-[44px] font-black mt-3 leading-tight">{q.word.en}</p>}
          {q.kind === "reverse" && (
            <>
              <span className="text-[54px] leading-none mt-3">{q.word.emoji}</span>
              <p className="text-[32px] font-black mt-2 leading-tight">{q.word.es}</p>
            </>
          )}
          {gain !== null && (
            <p className="absolute top-2 right-2 text-xl font-black animate-[fadeIn_0.2s_ease]" style={{ color: gain ? "#F5B83D" : "#FF8FAB" }}>
              {gain ? `+${gain}` : "+0"}
            </p>
          )}
        </div>

        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-3" title="Bono de rapidez">
          <div className="h-full rounded-full" style={{ width: `${(picked ? 0 : left) * 100}%`, background: "linear-gradient(90deg,#F5B83D,#FF8FAB)", transition: "width .1s linear" }} />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {q.options.map((o) => {
            const isAns = o.id === q.word.id;
            const st = !picked ? "idle" : isAns ? "ok" : o.id === picked ? "bad" : "dim";
            const style = {
              idle: { background: "rgba(255,255,255,.06)", borderColor: "rgba(255,255,255,.12)" },
              ok: { background: "rgba(63,208,168,.16)", borderColor: "#3FD0A8" },
              bad: { background: "rgba(255,143,171,.14)", borderColor: "#FF8FAB" },
              dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.45 },
            }[st];
            return (
              <button key={o.id} data-nosfx onClick={() => answer(o)}
                className="rounded-[18px] border-2 px-2 py-3 min-h-[78px] flex flex-col items-center justify-center gap-1 transition-colors" style={style}>
                {showEs && q.kind === "listen" && <span className="text-2xl leading-none">{o.emoji}</span>}
                <span className="text-[15px] font-bold leading-tight">{showEs ? o.es : o.en}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ----- Resultado -----
  const rewardLine = reward && (
    <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2.5 mt-4 bg-white/[.06] text-[#C9D6E0] w-full">
      <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP
      <span className="mx-1 opacity-40">·</span><Shell size={16} color="#F5B83D" strokeWidth={2.2} /> <b className="text-white">+{CHALLENGE_SHELLS}</b> conchas
    </div>
  );
  const finishBtn = (
    <button onClick={onClose} className="flex-1 h-14 rounded-[18px] border-[1.5px] border-white/30 text-white font-extrabold">
      {store.onboarded ? "Volver al lago" : "¡Quiero aprender inglés!"}
    </button>
  );

  if (!opponent) { // récord propio, listo para mandarse
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={130} />
        <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">¡TU RÉCORD ESTÁ LISTO!</p>
        <p className="text-[56px] font-black leading-none mt-1">{me.p}</p>
        <p className="text-sm text-[#9FB3C2] mt-1">puntos · {me.c}/{CHALLENGE_SIZE} correctas · {topic}</p>
        {rewardLine}
        <p className="text-[14px] text-[#C9D6E0] mt-5">Mándale el enlace a un amigo. Jugará las mismas preguntas y verás quién gana.</p>
        <div className="flex-1" />
        <button onClick={sendChallenge} className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" }}>
          <Share2 size={20} /> Mandar el reto
        </button>
        <div className="w-full flex mt-2">{finishBtn}</div>
      </div>
    );
  }

  const diff = me.p - opponent.p;
  const title = diff > 0 ? "¡GANASTE!" : diff < 0 ? (diff > -60 ? "¡PERDISTE POR POCO!" : "ESTA VEZ GANÓ") : "¡EMPATE!";
  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
      <div className="flex w-full">{closeBtn}</div>
      <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center gap-1.5"><Swords size={14} /> RETO 1 VS 1 · {topic}</p>
      <p className="text-[34px] font-black mt-1">{title}</p>
      {mode === "reply" && <p className="text-sm text-[#C9D6E0]">{opponent.n} respondió tu reto</p>}
      <div className="flex items-start w-full mt-4 gap-2">
        <Player p={me} win={diff > 0} label="TÚ" />
        <div className="self-center text-xl font-black text-[#9FB3C2] mt-8">VS</div>
        <Player p={opponent} win={diff < 0} label="RIVAL" flip />
      </div>
      {rewardLine}
      <div className="flex-1" />
      {mode !== "reply" && (
        <button onClick={sendReply} className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" }}>
          <Share2 size={20} /> Mandarle mi resultado
        </button>
      )}
      <button onClick={() => onRematch(words)} className="w-full mt-2 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center justify-center gap-2">
        <RotateCcw size={18} strokeWidth={2.5} /> Revancha: ahora retas tú
      </button>
      <div className="w-full flex mt-2">{finishBtn}</div>
    </div>
  );
}
