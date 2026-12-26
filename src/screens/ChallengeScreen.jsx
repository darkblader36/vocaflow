import React, { useEffect, useMemo, useState } from "react";
import { X, Swords, Share2, Zap, Shell, Trophy } from "lucide-react";
import Axo from "../components/Axo";
import BubbleBattle from "../components/BubbleBattle";
import QuestionRound from "../components/QuestionRound";
import BattleShareCard from "../components/BattleShareCard";
import { stopSpeech } from "../lib/audio";
import { sfx } from "../lib/sound";
import {
  buildQuestions, topicOf, challengeUrl, shareLink, rematchWords, BOT_LEVELS, titleFor, badgesFor,
  CHALLENGE_SIZE, PHRASES, WIN_PHRASES, REVENGE_PHRASES,
} from "../lib/challenge";
import { CHALLENGE_XP } from "../hooks/useProgress";
import { cloudEnabled, cloudCreateChallenge, cloudSubmitResult } from "../lib/cloud";
import { track } from "../lib/track";
import { $t, lang, LANGS } from "../lib/i18n";
import { joinPlan, langTag, myCourses, useCourseWords } from "../lib/course";
import { JoinLang, PickLang } from "../components/ChallengeLang";
import { playerId, findRival } from "../lib/player";
import Tag from "../components/Tag";
import SendToFriends from "../components/SendToFriends";
import { friendList } from "../lib/friends";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const ZERO = { w: 0, l: 0, t: 0 };
const addResult = (rec, diff) => ({ w: rec.w + (diff > 0 ? 1 : 0), l: rec.l + (diff < 0 ? 1 : 0), t: rec.t + (diff === 0 ? 1 : 0) });

// Marcador de la serie contra un amigo ("Tú 3 – 2 Ana").
function Tally({ rec, rival }) {
  if (!rec || rec.w + rec.l + rec.t === 0) return null;
  return (
    <div className="flex items-center justify-center gap-2 text-[13px] font-bold rounded-full px-3.5 py-1.5 bg-white/[.07] border border-white/10">
      <Trophy size={14} color="#F5B83D" />
      <span>{$t("Historial:")}</span>
      <span className="text-[#3FD0A8]">{$t("Tú {0}", rec.w)}</span>
      <span className="opacity-50">–</span>
      <span className="text-[#FF8FAB]">{rec.l} {rival}</span>
      {rec.t > 0 && <span className="text-[#9FB3C2] font-semibold">· {rec.t} {rec.t === 1 ? $t("empate") : $t("empates")}</span>}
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
export default function ChallengeScreen({ data, store, onClose, onRematch, onPlayBot }) {
  useEffect(() => stopSpeech, []);
  const { mode, seed, words, rival } = data;
  // Curso en el que se juega: el de quien reta (data.l), sin cambiar el curso abierto.
  const [plan] = useState(() => (mode === "incoming" && !data.bot ? joinPlan(data.l) : { course: LANGS[data.l] ? data.l : lang, kind: "same" }));
  const [course, setCourse] = useState(plan.course);
  const { list, failed, retry } = useCourseWords(course);
  const questions = useMemo(() => (list ? buildQuestions(words, seed, list) : []), [words, seed, list]);
  const topic = useMemo(() => topicOf(words), [words]);
  const stored = store.challenges.played[String(seed)];
  const [phase, setPhase] = useState(mode === "reply" || stored ? "result" : "intro");
  const [name, setName] = useState(store.axo.name && store.axo.name !== "Axo" ? store.axo.name : "");
  const [reward, setReward] = useState(false);
  const [toast, setToast] = useState("");
  const [phrase, setPhrase] = useState(null);
  // Registro del reto en el servidor: "Mandar el reto" espera a tenerlo (máx. ~4 s) para meter su id al enlace.
  const [cloudId, setCloudId] = useState(() => store.challenges.sent[String(seed)]?.cloud || null);
  const [cloudWait, setCloudWait] = useState(false);
  const [cloudSent, setCloudSent] = useState(false); // el resultado ya llegó al servidor (el amigo lo verá solo)
  useEffect(() => { if (mode === "reply") store.markChallengeSeen(seed); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Al ver el resultado contra un amigo: récord de retador y premio por ganar (1 concha: venciste a 1 jugador).
  // Contra Burbu (entrenamiento) no cuenta para el récord ni da conchas.
  const playedRec = store.challenges.played[String(seed)];
  useEffect(() => {
    if (phase !== "result" || mode === "create" || mode === "expired" || !rival) return;
    const mine = mode === "reply" ? data.me : playedRec?.me;
    if (!mine) return;
    const won = mine.p > rival.p;
    // Los logros se avisan después de la batalla (para no adelantar quién ganó).
    const later = (ids) => setTimeout(() => store.unlockBadges(ids), mode === "reply" || mode === "incoming" ? 4800 : 0);
    if (data.bot) { later(badgesFor({ me: mine, won, bot: data.bot })); return; }
    const key = `d:${seed}`;
    const already = store.duelStats.seen[key];
    const streak = already ? store.duelStats.streak : won ? store.duelStats.streak + 1 : 0;
    store.recordOutcome(key, won ? "win" : mine.p < rival.p ? "loss" : "tie");
    if (won) store.awardWin(key, 1);
    later(badgesFor({ me: mine, won, mode: "friend", streak }));
  }, [phase, playedRec]); // eslint-disable-line react-hooks/exhaustive-deps

  const myName = store.axo.name || "Axo";
  const me = mode === "reply" ? data.me : stored?.me || { n: myName, m: store.axo.morph, a: store.axo.acc, p: 0, c: 0, q: [], b: store.bubbleSkin };
  // Historial antes de esta partida, desde mi punto de vista.
  const baseRec = data.h ? { w: data.h[1], l: data.h[0], t: data.h[2] } : (rival && findRival(store.rivals, rival)) || ZERO;

  const start = () => {
    if (!store.onboarded && name.trim()) store.setAxoName(name);
    sfx("whoosh"); setPhase("play");
  };

  // Terminó las 10 preguntas (next = puntos por pregunta).
  const finish = (next) => {
    {
      const finalName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : myName;
      const mine = { n: finalName, m: store.axo.morph, a: store.axo.acc, p: next.reduce((a, b) => a + b, 0), c: next.filter((x) => x > 0).length, q: next, b: store.bubbleSkin, u: playerId(), l: course };
      let rec = null;
      if (mode === "incoming") {
        rec = addResult(baseRec, mine.p - rival.p);
        store.setRivalRecord(rival, rec, seed);
      }
      setReward(store.challengeRewardsLeft > 0);
      const sentInfo = mode === "create" ? { words, l: course, x: data.x || null, rival: data.rival?.n || null, h: data.rec ? [data.rec.w, data.rec.l, data.rec.t] : null } : null;
      track("duel", data.bot ? "bot" : "friend");
      store.recordChallenge({ seed, me: mine, them: mode === "incoming" ? rival : null, sent: sentInfo, rec, words });
      if (cloudEnabled()) {
        if (mode === "create") {
          setCloudWait(true);
          const stop = setTimeout(() => setCloudWait(false), 4000);
          cloudCreateChallenge({ seed, words, result: mine, phrase: data.x || null, tally: sentInfo.h })
            .then((id) => { if (id) { setCloudId(id); store.setChallengeCloudId(seed, id); } })
            .finally(() => { clearTimeout(stop); setCloudWait(false); });
        } else if (mode === "incoming" && data.i && !data.bot) {
          cloudSubmitResult(data.i, mine, null).then((ok) => ok && setCloudSent(true));
        }
      }
      sfx("whoosh");
      setPhase("result");
    }
  };

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const share = async (text, payload) => {
    const r = await shareLink(text, challengeUrl(payload));
    if (r === "copied") flash($t("¡Enlace copiado! Pégalo en WhatsApp"));
    else if (r === "fail") flash($t("No se pudo compartir el enlace"));
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap">{toast}</div>}
    </div>
  );
  const finishBtn = (
    <button onClick={onClose} className="w-full mt-2 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">
      {store.onboarded ? (data.fromList ? $t("Volver a Retos") : $t("Volver al lago")) : $t("¡Quiero aprender inglés!")}
    </button>
  );
  const closeBtn = <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;

  // ----- Reto vencido (nadie lo contestó en 5 días) -----
  if (mode === "expired") {
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        <div className="mt-6"><Axo morph={rival.m} acc={rival.a} expr="sleep" size={124} full live /></div>
        <p className="text-2xl font-black mt-3">{$t("Este reto ya venció")}</p>
        <p className="text-[15px] text-[#C9D6E0] mt-2">{$t("Los retos duran 5 días. Pídele a")} <b className="text-white">{rival.n}</b> {$t("que te mande uno nuevo, o rétalo tú.")}</p>
        <div className="flex-1" />
        <button onClick={() => onRematch({ words: rematchWords(words), rival, rec: baseRec, x: null })}
          className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2" style={GOLD}>
          <Swords size={20} /> {$t("Retar a {0}", rival.n)}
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
          <p className="text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center gap-1.5"><Swords size={14} /> {data.bot ? $t("ENTRENAMIENTO · {0}", BOT_LEVELS[data.bot].label.toUpperCase()) : $t("RETO 1 VS 1")}</p>
          {mode === "incoming" ? (
            <>
              {data.x && (
                <div className="relative mt-4 rounded-2xl bg-white text-[#1E2140] text-[14px] font-bold px-3.5 py-2 shadow-xl bb-says">
                  {PHRASES[data.x]}
                  <span className="absolute -bottom-1.5 left-1/2 -ml-1.5 w-3 h-3 bg-white rotate-45" />
                </div>
              )}
              <div className="mt-2"><Axo morph={rival.m} acc={rival.a} expr="wink" size={124} full live /></div>
              <p className="text-2xl font-black mt-1"><span className="text-[#3FD0A8]">{rival.n}<Tag u={rival.u} /></span> {data.bot ? $t("quiere entrenar contigo") : $t("te reta")}</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">{$t("Hizo")} <b className="text-white">{$t("{0} puntos", rival.p)}</b> {$t("({0}/{1}) con {2}. ¿Le ganas?", rival.c, CHALLENGE_SIZE, topic)}</p>
              {!data.bot && <JoinLang l={data.l} plan={plan} name={rival.n} />}
              <div className="mt-3"><Tally rec={baseRec} rival={rival.n} /></div>
            </>
          ) : (
            <>
              <div className="mt-3"><Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={124} full live /></div>
              <p className="text-2xl font-black mt-1">{rival ? $t("Revancha contra {0}", rival.n) : $t("Pon tu récord")}</p>
              <p className="text-[15px] text-[#C9D6E0] mt-1.5">{$t("Juega primero y luego manda el reto. A tu amigo le tocarán")} <b className="text-white">{$t("las mismas preguntas")}</b>{$t(".")}</p>
              <PickLang value={course} onChange={setCourse} friend={rival && findRival(store.rivals, rival)} />
              {rival && <div className="mt-3"><Tally rec={data.rec} rival={rival.n} /></div>}
            </>
          )}
        </div>
        <div className="mt-5 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed">
          {$t("⚡ {0} preguntas rápidas: escuchar, qué significa y cómo se dice.", words.length)}<br />
          {$t("🎯 100 puntos por acierto y hasta 50 más si contestas rápido.")}<br />
          {$t("🫧 Quien gane le lanza una burbuja al otro.")}
        </div>
        {!store.onboarded && (
          <label className="mt-4 block">
            <span className="text-[13px] font-bold text-[#9FB3C2]">{$t("Nombre de tu Axo (opcional)")}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Axo"
              className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
          </label>
        )}
        <div className="flex-1" />
        {failed && <p className="mt-4 text-[13.5px] font-bold text-center text-[#FFD0DC]">{$t("Sin internet. Intenta otra vez.")}</p>}
        <button onClick={failed ? retry : start} disabled={!list && !failed} className="mt-6 h-14 disabled:opacity-60 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2" style={GOLD}>
          <Swords size={20} /> {mode === "incoming" ? $t("Aceptar el reto") : $t("¡A jugar!")}
        </button>
        {(plan.kind === "new" || plan.kind === "own") && <button onClick={onClose} className="mt-2 h-11 text-[14px] font-extrabold text-[#9FB3C2]">{$t("Ahora no")}</button>}
      </div>
    );
  }

  // ----- Preguntas -----
  if (phase === "play") {
    return shell(<QuestionRound questions={questions} course={course} ghost={mode === "incoming" ? rival : null} runKey={mode === "incoming" && !data.bot ? `c:${seed}` : null} onClose={onClose} onFinish={finish} />);
  }

  // ----- Resultado -----
  const rewardLine = reward && (
    <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full">
      <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP
    </div>
  );

  // Récord propio, listo para mandarse.
  if (mode === "create") {
    // Volver a retar desde "Mis retos": se puede elegir frase (presumir si vas ganando, revancha si vas perdiendo).
    const pickKeys = rival && !data.x && data.rec ? (data.rec.w > data.rec.l ? WIN_PHRASES : data.rec.l > data.rec.w ? REVENGE_PHRASES : null) : null;
    const x = data.x || (pickKeys ? phrase : null);
    const at = store.challenges.sent[String(seed)]?.at || Date.now();
    // Directo a la app de un amigo: al rival si ya es amigo; si es un reto abierto, a quien se elija.
    const sentTo = store.challenges.sent[String(seed)]?.to || {};
    const rivalFriend = rival && findRival(store.rivals, rival)?.friend === "ok";
    const direct = !!cloudId && (rivalFriend || (!rival && friendList(store).some((r) => r.friend === "ok")));
    const sendChallenge = () => share(
      $t("{0}⚔️ Te reto en VocaFlow: hice {1} puntos ({2}/{3}) con {4}. ¿Me ganas?", x ? `${PHRASES[x]} ` : "", me.p, me.c, CHALLENGE_SIZE, topic),
      { seed, words, from: me, h: data.rec ? [data.rec.w, data.rec.l, data.rec.t] : undefined, x, at, i: cloudId, l: course },
    );
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        <div className="flex w-full">{closeBtn}</div>
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={124} full live />
        <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">{$t("¡TU RÉCORD ESTÁ LISTO!")}</p>
        <p className="text-[54px] font-black leading-none mt-1">{me.p}</p>
        <p className="text-sm text-[#9FB3C2] mt-1">{$t("puntos · {0}/{1} correctas · {2}", me.c, CHALLENGE_SIZE, topic)}</p>
        {rewardLine}
        {pickKeys ? (
          <div className="w-full mt-4"><PhrasePicker keys={pickKeys} value={phrase} onChange={(k) => setPhrase(phrase === k ? null : k)} title={$t("Agrega una frase (opcional):")} /></div>
        ) : x && <p className="mt-3 text-[14px] font-bold rounded-2xl bg-white text-[#1E2140] px-3.5 py-2">{PHRASES[x]}</p>}
        {rival && <div className="mt-3"><Tally rec={data.rec} rival={rival.n} /></div>}
        {direct && <SendToFriends store={store} id={cloudId} to={sentTo} single course={course} only={rivalFriend ? rival.u || findRival(store.rivals, rival).u : null} phrase={x} onSent={(r) => store.markSentTo(seed, r)} />}
        {!direct && <p className="text-[14px] text-[#C9D6E0] mt-4">{$t("Mándale el enlace{0}. Jugará las mismas preguntas y quien gane lanza la burbuja.", rival ? $t(" a {0}", rival.n) : $t(" a un amigo"))}</p>}
        <div className="flex-1" />
        <button onClick={sendChallenge} disabled={cloudWait} className="w-full mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-60"
          style={direct ? { background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)" } : GOLD}>
          <Share2 size={20} /> {cloudWait ? $t("Preparando el reto…") : direct ? $t("Mandar por enlace") : $t("Mandar el reto")}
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
  const title = iWon ? $t("¡GANASTE!") : tie ? $t("¡EMPATE!") : diff > -60 ? $t("¡PERDISTE POR POCO!") : $t("ESTA VEZ GANÓ");
  const choices = iWon ? WIN_PHRASES : REVENGE_PHRASES;
  const chosen = phrase || choices[0];
  const says = !iWon && !tie && data.x ? { side: "right", text: PHRASES[data.x] } : null;

  const sendReply = () => {
    const text = iWon ? $t("🏆 ¡Te gané en tu reto de VocaFlow! {0} contra {1}. {2}", me.p, opponent.p, PHRASES[chosen])
      : tie ? $t("🤝 ¡Empatamos en VocaFlow! {0} puntos cada uno.", me.p)
      : $t("😅 Me ganaste en VocaFlow: {0} contra mis {1}. Mira mi Axo…", opponent.p, me.p);
    // El historial viaja desde el punto de vista de quien creó el reto (opponent).
    share(text, { seed, words, from: opponent, vs: me, h: [rec.l, rec.w, rec.t], x: iWon ? chosen : undefined, l: data.l || undefined });
  };
  // La revancha sigue en el mismo idioma si también lo estoy aprendiendo; si no, en el de mi curso (se puede cambiar).
  const again = myCourses().includes(me.l) ? me.l : lang;
  const rematch = () => onRematch({ words: rematchWords(words), rival: opponent, rec, x: tie ? null : chosen, l: again });

  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
      <div className="flex w-full items-center">
        {closeBtn}
        <p className="flex-1 text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] flex items-center justify-center gap-1.5 -ml-8"><Swords size={14} /> {data.bot ? $t("ENTRENAMIENTO") : $t("RETO 1 VS 1")}</p>
      </div>
      {mode === "reply" && <p className="text-[13px] text-[#C9D6E0] -mt-1">{$t("{0} respondió tu reto · {1}", opponent.n, topic)}</p>}
      {me.l && opponent.l && LANGS[me.l].teaches !== LANGS[opponent.l].teaches
        ? <p className="text-[12.5px] font-bold text-[#FFC37A]">{$t("Cada quien en su idioma")}: {$t("Tú")} {langTag(me.l)} · {opponent.n} {langTag(opponent.l)}</p>
        : me.l && !data.bot && me.l !== lang && <p className="text-[12.5px] font-bold text-[#9FD8FF]">{langTag(me.l)}</p>}
      <BubbleBattle left={me} right={opponent} outcome={tie ? "tie" : iWon ? "left" : "right"} says={says}
        banner={<>
          <p className={`bb-banner text-[30px] font-black ${iWon ? "text-[#F5B83D]" : tie ? "text-white" : "text-[#FF8FAB]"}`}>{title}</p>
          {iWon && !data.bot && <p className="bb-banner text-[14px] font-extrabold text-[#F5B83D] -mt-1">{$t("🐚 +1 concha por ganar")}</p>}
        </>} />
      <div className="mt-2"><Tally rec={rec} rival={opponent.n} /></div>
      <BattleShareCard className="mt-3"
        data={{
          kind: "duel", label: data.bot ? $t("Entrenamiento") : $t("Reto 1 vs 1"),
          players: [{ ...me, me: true }, { ...opponent, me: false }],
          title: iWon ? $t("¡Le gané a {0}!", opponent.n) : tie ? $t("¡Empate!") : $t("{0} me ganó… ¡por ahora!", opponent.n),
          titleColor: iWon ? "#F5B83D" : tie ? "#FFFFFF" : "#FF8FAB",
          detail: `${me.p} – ${opponent.p} · ${topic}`,
          tally: rec && rec.w + rec.l + rec.t > 0 ? $t("Historial: Yo {0} – {1} {2}", rec.w, rec.l, opponent.n) : null,
          dueler: data.bot ? null : $t("Mi título: {0}", titleFor(store.duelStats.wins).title),
        }}
        text={iWon ? $t("🫧 ¡Le gané a {0} en VocaFlow! {1} – {2}. ¿Tú me ganas?", opponent.n, me.p, opponent.p)
          : tie ? $t("🤝 ¡Empatamos en VocaFlow! {0} – {1}.", me.p, opponent.p) : $t("😅 {0} me ganó en VocaFlow ({1} – {2}). ¡La revancha es mía!", opponent.n, opponent.p, me.p)} />
      {rewardLine}

      {mode === "incoming" && data.bot && (
        <>
          <p className="w-full mt-4 text-[12.5px] text-[#9FB3C2]">{$t("Entrenar da XP. Las conchas y tu récord de retador se ganan contra amigos.")}</p>
          <p className="w-full mt-3 text-[12.5px] font-bold text-[#9FB3C2] text-left">{$t("Jugar otra vez contra Burbu:")}</p>
          <div className="w-full grid grid-cols-3 gap-2 mt-1.5">
            {Object.entries(BOT_LEVELS).map(([lv, L]) => (
              <button key={lv} onClick={() => onPlayBot(lv)} className="h-12 rounded-2xl font-extrabold text-[14px] border"
                style={lv === data.bot ? { ...GOLD, borderColor: "transparent" } : { background: "rgba(255,255,255,.06)", borderColor: "rgba(255,255,255,.14)", color: "#EAF2F7" }}>{L.label}</button>
            ))}
          </div>
        </>
      )}

      {mode === "incoming" && !data.bot && (
        <>
          {iWon && <div className="w-full mt-4"><PhrasePicker keys={WIN_PHRASES} value={chosen} onChange={setPhrase} title={$t("Elige qué decirle a {0}:", opponent.n)} /></div>}
          {cloudSent && (
            <p className="w-full mt-4 text-[13px] font-bold rounded-2xl px-3 py-2.5 bg-[#3FD0A8]/12 border border-[#3FD0A8]/40 text-[#BFF3E3]">
              {$t("✅ {0} verá el resultado y la burbuja en su app.", opponent.n)}
            </p>
          )}
          <button onClick={sendReply} className={`w-full ${cloudSent ? "mt-2" : "mt-4"} h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2`} style={GOLD}>
            <Share2 size={19} /> {cloudSent ? $t("Mandarle un mensaje a {0}", opponent.n) : $t("Mandarle el resultado a {0}", opponent.n)}
          </button>
          {!cloudSent && <p className="text-[12px] text-[#9FB3C2] mt-1.5">{$t("{0} solo verá quién ganó (y la burbuja) cuando le mandes esto.", opponent.n)}</p>}
          {!iWon && (
            <button onClick={rematch} className="w-full mt-3 h-12 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center justify-center gap-2">
              🫧 {tie ? $t("Desempatar") : $t("Revancha: devuélvele la burbuja")}
            </button>
          )}
        </>
      )}

      {mode === "reply" && (
        <>
          {!tie && (
            <div className="w-full mt-4">
              <PhrasePicker keys={choices} value={chosen} onChange={setPhrase}
                title={iWon ? $t("Elige una frase y vuelve a retar a {0}:", opponent.n) : $t("Elige tu frase de revancha:")} />
            </div>
          )}
          <button onClick={rematch} className="w-full mt-4 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2"
            style={iWon || tie ? GOLD : { background: "#3FD0A8", color: "#08322A" }}>
            {iWon ? <><Swords size={19} /> {$t("Retarlo otra vez")}</> : tie ? <>{$t("🫧 Desempatar")}</> : <>{$t("🫧 Revancha: devuélvele la burbuja")}</>}
          </button>
        </>
      )}
      {finishBtn}
    </div>
  );
}
