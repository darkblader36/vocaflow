import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Volume2, Swords, Share2, Zap, Shell, Trophy } from "lucide-react";
import Axo from "../components/Axo";
import BubbleBattle from "../components/BubbleBattle";
import { speakWord, speakLater, stopSpeech, NEXT_AUDIO_DELAY } from "../lib/audio";
import { sfx } from "../lib/sound";
import {
  buildQuestions, pointsFor, topicOf, challengeUrl, shareLink, rematchWords,
  QUESTION_MS, CHALLENGE_SIZE, PHRASES, WIN_PHRASES, REVENGE_PHRASES,
} from "../lib/challenge";
import { CHALLENGE_XP, CHALLENGE_SHELLS } from "../hooks/useProgress";
import { cloudEnabled, cloudCreateChallenge, cloudSubmitResult } from "../lib/cloud";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const PROMPT = { listen: "Escucha y elige qué significa", meaning: "¿Qué significa?", reverse: "¿Cómo se dice en inglés?" };
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const ZERO = { w: 0, l: 0, t: 0 };
const addResult = (rec, diff) => ({ w: rec.w + (diff > 0 ? 1 : 0), l: rec.l + (diff < 0 ? 1 : 0), t: rec.t + (diff === 0 ? 1 : 0) });

// Marcador de la serie contra un amigo ("Tú 3 – 2 Ana").
function Tally({ rec, rival }) {
  if (!rec || rec.w + rec.l + rec.t === 0) return null;
  return (
    <div className="flex items-center justify-center gap-2 text-[13px] font-bold rounded-full px-3.5 py-1.5 bg-white/[.07] border border-white/10">
      <Trophy size={14} color="#F5B83D" />
      <span>Historial:</span>
      <span className="text-[#3FD0A8]">Tú {rec.w}</span>
      <span className="opacity-50">–</span>
      <span className="text-[#FF8FAB]">{rec.l} {rival}</span>
      {rec.t > 0 && <span className="text-[#9FB3C2] font-semibold">· {rec.t} {rec.t === 1 ? "empate" : "empates"}</span>}
    </div>
  );
}

function PhrasePicker({ keys, value, onChange, title }) {
  return (
    <div className="w-full text-left">
      <p className="text-[12.5px] font-bold text-[#9FB3C2] mb-1.5">{title}</p>
      <div className="flex flex-col gap-1.5">
        {keys.map((k) => (
          <button key={k} onClick={() => onChange(k)} className="text-left text-[13.5px] font-semibold rounded-2xl px-3 py-2 border transition-colors"
            style={value === k ? { background: "rgba(245,184,61,.16)", borderColor: "#F5B83D", color: "#fff" } : { background: "rgba(255,255,255,.04)", borderColor: "rgba(255,255,255,.1)", color: "#C9D6E0" }}>
            {PHRASES[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

// Reto por enlace. data.mode:
//  "create"   → el jugador pone su récord con estas palabras y luego manda el enlace
//               (data.rival / data.rec / data.x si es una revancha o un "otra vez").
//  "incoming" → llegó un reto de un amigo (data.rival, data.h, data.x): jugar las mismas preguntas y comparar.
//  "reply"    → el amigo respondió a un reto propio: batalla de burbujas con el resultado.
export default function ChallengeScreen({ data, store, onClose, onRematch }) {
  useEffect(() => stopSpeech, []);
  const { mode, seed, words, rival } = data;
  const questions = useMemo(() => buildQuestions(words, seed), [words, seed]);
  const topic = useMemo(() => topicOf(words), [words]);
  const stored = store.challenges.played[String(seed)];
  const [phase, setPhase] = useState(mode === "reply" || stored ? "result" : "intro");
  const [name, setName] = useState(store.axo.name && store.axo.name !== "Axo" ? store.axo.name : "");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [scores, setScores] = useState([]);
  const [gain, setGain] = useState(null);
  const [reward, setReward] = useState(false);
  const [toast, setToast] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [phrase, setPhrase] = useState(null);
  const startRef = useRef(0);
  // Registro del reto en el servidor: "Mandar el reto" espera a tenerlo (máx. ~4 s) para meter su id al enlace.
  const [cloudId, setCloudId] = useState(() => store.challenges.sent[String(seed)]?.cloud || null);
  const [cloudWait, setCloudWait] = useState(false);
  const [cloudSent, setCloudSent] = useState(false); // el resultado ya llegó al servidor (el amigo lo verá solo)
  useEffect(() => { if (mode === "reply") store.markChallengeSeen(seed); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const myName = store.axo.name || "Axo";
  const me = mode === "reply" ? data.me : stored?.me || { n: myName, m: store.axo.morph, a: store.axo.acc, p: 0, c: 0, q: [] };
  const rivalKey = rival?.n?.trim().toLowerCase();
  // Historial antes de esta partida, desde mi punto de vista.
  const baseRec = data.h ? { w: data.h[1], l: data.h[0], t: data.h[2] } : (rivalKey && store.rivals[rivalKey]) || ZERO;

  const q = questions[idx];
  useEffect(() => {
    if (phase !== "play") return undefined;
    startRef.current = performance.now(); setElapsed(0);
    if (q.kind === "listen") speakLater(q.word.en, idx === 0 ? 400 : NEXT_AUDIO_DELAY);
    const t = setInterval(() => setElapsed(performance.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [phase, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    if (!store.onboarded && name.trim()) store.setAxoName(name);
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
      const finalName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : myName;
      const mine = { n: finalName, m: store.axo.morph, a: store.axo.acc, p: next.reduce((a, b) => a + b, 0), c: next.filter((x) => x > 0).length, q: next };
      let rec = null;
      if (mode === "incoming") {
        rec = addResult(baseRec, mine.p - rival.p);
        store.setRivalRecord(rival.n, rec, { m: rival.m, a: rival.a, seed });
      }
      setReward(store.challengeRewardsLeft > 0);
      const sentInfo = mode === "create" ? { words, x: data.x || null, rival: data.rival?.n || null, h: data.rec ? [data.rec.w, data.rec.l, data.rec.t] : null } : null;
      store.recordChallenge({ seed, me: mine, them: rival || null, sent: sentInfo, rec, words });
      if (cloudEnabled()) {
        if (mode === "create") {
          setCloudWait(true);
          const stop = setTimeout(() => setCloudWait(false), 4000);
          cloudCreateChallenge({ seed, words, result: mine, phrase: data.x || null, tally: sentInfo.h })
            .then((id) => { if (id) { setCloudId(id); store.setChallengeCloudId(seed, id); } })
            .finally(() => { clearTimeout(stop); setCloudWait(false); });
        } else if (mode === "incoming" && data.i) {
          cloudSubmitResult(data.i, mine, null).then((ok) => ok && setCloudSent(true));
        }
      }
      sfx("whoosh");
      setPhase("result");
    }, 1000);
  };

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const share = async (text, payload) => {
    const r = await shareLink(text, challengeUrl(payload));
    if (r === "copied") flash("¡Enlace copiado! Pégalo en WhatsApp");
    else if (r === "fail") flash("No se pudo compartir el enlace");
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap">{toast}</div>}
    </div>
  );
  const finishBtn = (
    <button onClick={onClose} className="w-full mt-2 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">
      {store.onboarded ? (data.fromList ? "Volver a Mis retos" : "Volver al lago") : "¡Quiero aprender inglés!"}
    </button>
  );
  const closeBtn = <button onClick={onClose} aria-label="Cerrar" className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;

  // ----- Reto vencido (nadie lo contestó en 5 días) -----
  if (mode === "expired") {
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        <div className="mt-6"><Axo morph={rival.m} acc={rival.a} expr="sleep" size={124} full live /></div>
        <p className="text-2xl font-black mt-3">Este reto ya venció</p>
        <p className="text-[15px] text-[#C9D6E0] mt-2">Los retos duran 5 días. Pídele a <b className="text-white">{rival.n}</b> que te mande uno nuevo, o rétalo tú.</p>
        <div className="flex-1" />
        <button onClick={() => onRematch({ words: rematchWords(words), rival, rec: baseRec, x: null })}
          className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2" style={GOLD}>
          <Swords size={20} /> Retar a {rival.n}
        </button>
        {finishBtn}
      </div>
    );
  }

  // ----- Presentación -----
  if (phase === "intro") {
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col">
        <div className="flex">{closeBtn}</div>
        <div className="flex flex-col items-center text-center mt-1">
          <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center gap-1.5"><Swords size={14} /> RETO 1 VS 1</p>
          {mode === "incoming" ? (
            <>
              {data.x && (
                <div className="relative mt-4 rounded-2xl bg-white text-[#1E2140] text-[14px] font-bold px-3.5 py-2 shadow-xl bb-says">
                  {PHRASES[data.x]}
                  <span className="absolute -bottom-1.5 left-1/2 -ml-1.5 w-3 h-3 bg-white rotate-45" />
                </div>
              )}
              <div className="mt-2"><Axo morph={rival.m} acc={rival.a} expr="wink" size={124} full live /></div>
              <p className="text-2xl font-black mt-1"><span className="text-[#3FD0A8]">{rival.n}</span> te reta</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">Hizo <b className="text-white">{rival.p} puntos</b> ({rival.c}/{CHALLENGE_SIZE}) con {topic}. ¿Le ganas?</p>
              <div className="mt-3"><Tally rec={baseRec} rival={rival.n} /></div>
            </>
          ) : (
            <>
              <div className="mt-3"><Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={124} full live /></div>
              <p className="text-2xl font-black mt-1">{rival ? `Revancha contra ${rival.n}` : "Pon tu récord"}</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">Juega primero y luego manda el reto. A tu amigo le tocarán <b className="text-white">las mismas preguntas</b>.</p>
              {rival && <div className="mt-3"><Tally rec={data.rec} rival={rival.n} /></div>}
            </>
          )}
        </div>
        <div className="mt-5 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed">
          ⚡ {questions.length} preguntas rápidas: escuchar, qué significa y cómo se dice.<br />
          🎯 100 puntos por acierto y hasta 50 más si contestas rápido.<br />
          🫧 Quien gane le lanza una burbuja al otro.
        </div>
        {!store.onboarded && (
          <label className="mt-4 block">
            <span className="text-[13px] font-bold text-[#9FB3C2]">Nombre de tu Axo (opcional)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Axo"
              className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
          </label>
        )}
        <div className="flex-1" />
        <button onClick={start} className="mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2" style={GOLD}>
          <Swords size={20} /> {mode === "incoming" ? "Aceptar el reto" : "¡A jugar!"}
        </button>
      </div>
    );
  }

  // ----- Preguntas -----
  if (phase === "play") {
    const myTotal = scores.reduce((a, b) => a + b, 0);
    const rivalTotal = mode === "incoming" ? (rival.q || []).slice(0, scores.length).reduce((a, b) => a + b, 0) : null;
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
          {rivalTotal !== null && <span className="px-3 py-1.5 rounded-full bg-white/[.08] text-[#C9D6E0]">{rival.n} · {rivalTotal}</span>}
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
    <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full">
      <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP
      <span className="mx-1 opacity-40">·</span><Shell size={16} color="#F5B83D" strokeWidth={2.2} /> <b className="text-white">+{CHALLENGE_SHELLS}</b> conchas
    </div>
  );

  // Récord propio, listo para mandarse.
  if (mode === "create") {
    // Volver a retar desde "Mis retos": se puede elegir frase (presumir si vas ganando, revancha si vas perdiendo).
    const pickKeys = rival && !data.x && data.rec ? (data.rec.w > data.rec.l ? WIN_PHRASES : data.rec.l > data.rec.w ? REVENGE_PHRASES : null) : null;
    const x = data.x || (pickKeys ? phrase : null);
    const at = store.challenges.sent[String(seed)]?.at || Date.now();
    const sendChallenge = () => share(
      `${x ? `${PHRASES[x]} ` : ""}⚔️ Te reto en VocaFlow: hice ${me.p} puntos (${me.c}/${CHALLENGE_SIZE}) con ${topic}. ¿Me ganas?`,
      { seed, words, from: me, h: data.rec ? [data.rec.w, data.rec.l, data.rec.t] : undefined, x, at, i: cloudId },
    );
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={124} full live />
        <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">¡TU RÉCORD ESTÁ LISTO!</p>
        <p className="text-[54px] font-black leading-none mt-1">{me.p}</p>
        <p className="text-sm text-[#9FB3C2] mt-1">puntos · {me.c}/{CHALLENGE_SIZE} correctas · {topic}</p>
        {rewardLine}
        {pickKeys ? (
          <div className="w-full mt-4"><PhrasePicker keys={pickKeys} value={phrase} onChange={(k) => setPhrase(phrase === k ? null : k)} title="Agrega una frase (opcional):" /></div>
        ) : x && <p className="mt-3 text-[14px] font-bold rounded-2xl bg-white text-[#1E2140] px-3.5 py-2">{PHRASES[x]}</p>}
        {rival && <div className="mt-3"><Tally rec={data.rec} rival={rival.n} /></div>}
        <p className="text-[14px] text-[#C9D6E0] mt-4">Mándale el enlace{rival ? ` a ${rival.n}` : " a un amigo"}. Jugará las mismas preguntas y quien gane lanza la burbuja.</p>
        <div className="flex-1" />
        <button onClick={sendChallenge} disabled={cloudWait} className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-60" style={GOLD}>
          <Share2 size={20} /> {cloudWait ? "Preparando el reto…" : "Mandar el reto"}
        </button>
        {finishBtn}
      </div>
    );
  }

  // Batalla: "incoming" (acabo de jugar el reto de un amigo) o "reply" (mi amigo respondió mi reto).
  const opponent = rival;
  const diff = me.p - opponent.p;
  const iWon = diff > 0, tie = diff === 0;
  const rec = mode === "reply" ? data.rec : stored?.rec || addResult(baseRec, diff);
  const title = iWon ? "¡GANASTE!" : tie ? "¡EMPATE!" : diff > -60 ? "¡PERDISTE POR POCO!" : "ESTA VEZ GANÓ";
  const choices = iWon ? WIN_PHRASES : REVENGE_PHRASES;
  const chosen = phrase || choices[0];
  const says = !iWon && !tie && data.x ? { side: "right", text: PHRASES[data.x] } : null;

  const sendReply = () => {
    const text = iWon ? `🏆 ¡Te gané en tu reto de VocaFlow! ${me.p} contra ${opponent.p}. ${PHRASES[chosen]}`
      : tie ? `🤝 ¡Empatamos en VocaFlow! ${me.p} puntos cada uno.`
      : `😅 Me ganaste en VocaFlow: ${opponent.p} contra mis ${me.p}. Mira mi Axo…`;
    // El historial viaja desde el punto de vista de quien creó el reto (opponent).
    share(text, { seed, words, from: opponent, vs: me, h: [rec.l, rec.w, rec.t], x: iWon ? chosen : undefined });
  };
  const rematch = () => onRematch({ words: rematchWords(words), rival: opponent, rec, x: tie ? null : chosen });

  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
      <div className="flex w-full items-center">
        {closeBtn}
        <p className="flex-1 text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center justify-center gap-1.5 -ml-8"><Swords size={14} /> RETO 1 VS 1</p>
      </div>
      {mode === "reply" && <p className="text-[13px] text-[#C9D6E0] -mt-1">{opponent.n} respondió tu reto · {topic}</p>}
      <BubbleBattle left={me} right={opponent} outcome={tie ? "tie" : iWon ? "left" : "right"} says={says}
        banner={<p className={`bb-banner text-[30px] font-black ${iWon ? "text-[#F5B83D]" : tie ? "text-white" : "text-[#FF8FAB]"}`}>{title}</p>} />
      <div className="mt-2"><Tally rec={rec} rival={opponent.n} /></div>
      {rewardLine}

      {mode === "incoming" && (
        <>
          {iWon && <div className="w-full mt-4"><PhrasePicker keys={WIN_PHRASES} value={chosen} onChange={setPhrase} title={`Elige qué decirle a ${opponent.n}:`} /></div>}
          {cloudSent && (
            <p className="w-full mt-4 text-[13px] font-bold rounded-2xl px-3 py-2.5 bg-[#3FD0A8]/12 border border-[#3FD0A8]/40 text-[#BFF3E3]">
              ✅ {opponent.n} verá el resultado y la burbuja en su app.
            </p>
          )}
          <button onClick={sendReply} className={`w-full ${cloudSent ? "mt-2" : "mt-4"} h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2`} style={GOLD}>
            <Share2 size={19} /> {cloudSent ? `Mandarle un mensaje a ${opponent.n}` : `Mandarle el resultado a ${opponent.n}`}
          </button>
          {!cloudSent && <p className="text-[12px] text-[#9FB3C2] mt-1.5">{opponent.n} solo verá quién ganó (y la burbuja) cuando le mandes esto.</p>}
          {!iWon && (
            <button onClick={rematch} className="w-full mt-3 h-12 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center justify-center gap-2">
              🫧 {tie ? "Desempatar" : "Revancha: devuélvele la burbuja"}
            </button>
          )}
        </>
      )}

      {mode === "reply" && (
        <>
          {!tie && (
            <div className="w-full mt-4">
              <PhrasePicker keys={choices} value={chosen} onChange={setPhrase}
                title={iWon ? `Elige una frase y vuelve a retar a ${opponent.n}:` : `Elige tu frase de revancha:`} />
            </div>
          )}
          <button onClick={rematch} className="w-full mt-4 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2"
            style={iWon || tie ? GOLD : { background: "#3FD0A8", color: "#08322A" }}>
            {iWon ? <><Swords size={19} /> Retarlo otra vez</> : tie ? <>🫧 Desempatar</> : <>🫧 Revancha: devuélvele la burbuja</>}
          </button>
        </>
      )}
      {finishBtn}
    </div>
  );
}
