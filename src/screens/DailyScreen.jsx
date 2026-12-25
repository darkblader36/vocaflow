import React, { useEffect, useMemo, useState } from "react";
import { X, RefreshCw, Sunrise, Zap } from "lucide-react";
import Axo from "../components/Axo";
import QuestionRound from "../components/QuestionRound";
import BattleShareCard from "../components/BattleShareCard";
import { sfx } from "../lib/sound";
import { buildQuestions, dailyWords, dailySeed, cleanPlayerData, DAILY_XP, badgesFor } from "../lib/challenge";
import { cloudEnabled, cloudDailySubmit, cloudDailyBoard } from "../lib/cloud";
import { playerId } from "../lib/player";
import Tag from "../components/Tag";
import { $t, locale, lang } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #4A2E56 0%, #1E1A3A 55%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const MEDAL = ["🥇", "🥈", "🥉"];

const untilTomorrow = () => {
  const now = new Date(), t = new Date(now); t.setHours(24, 0, 0, 0);
  const m = Math.max(1, Math.round((t - now) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};
const niceDate = (day) => new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" });

// Primer resultado de hoy en este celular (el que guarda el servidor, uno por persona). Devuelve algo solo si fue en otro curso.
const FIRST_KEY = "vocaflow.dailyfirst.v1";
function firstOfDay(day, me) {
  try {
    const f = JSON.parse(localStorage.getItem(FIRST_KEY) || "null");
    if (f?.day === day) return f.lang === lang ? null : f;
    if (me) localStorage.setItem(FIRST_KEY, JSON.stringify({ day, lang, p: me.p, c: me.c }));
  } catch (e) { /* sin almacenamiento */ }
  return null;
}

// Reto del día: las mismas 10 palabras para todos hoy. Se juega una vez y se ve el lugar entre todos.
export default function DailyScreen({ store, onClose }) {
  const [day] = useState(store.today); // el día en que se abrió: si pasa la medianoche jugando, no cambian las preguntas
  const words = useMemo(() => dailyWords(day), [day]);
  const seed = useMemo(() => dailySeed(day), [day]);
  const questions = useMemo(() => buildQuestions(words, seed), [words, seed]);
  const [mine, setMine] = useState(store.daily.me);
  const played = mine;
  const [first, setFirst] = useState(() => firstOfDay(day)); // si hoy ya jugó en otro curso, en la tabla cuenta aquel resultado
  const [phase, setPhase] = useState(played ? "board" : "intro");
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [justXp, setJustXp] = useState(false);

  const refresh = async () => {
    if (!cloudEnabled()) { setOffline(true); return; }
    setLoading(true);
    const b = await cloudDailyBoard(day);
    setLoading(false);
    if (b) { setBoard(b); setOffline(false); } else setOffline(true);
  };
  // Si ya jugó pero su resultado no llegó al servidor (sin internet), se reintenta.
  const send = async (me) => {
    if (!cloudEnabled()) return false;
    const ok = await cloudDailySubmit(day, me);
    if (ok) store.markDailySent(day);
    return ok;
  };
  useEffect(() => {
    (async () => {
      if (played && !store.daily.sent) await send(played);
      refresh();
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = async (scores) => {
    const me = { n: store.axo.name || "Axo", m: store.axo.morph, a: store.axo.acc, p: scores.reduce((a, b) => a + b, 0), c: scores.filter((x) => x > 0).length, q: scores, b: store.bubbleSkin, u: playerId().slice(0, 4) }; // la tabla la ven todos: solo los 4 dígitos
    store.recordDaily(me, day);
    setMine(me);
    setFirst(firstOfDay(day, me));
    setJustXp(true);
    sfx("complete");
    setPhase("board");
    setLoading(true);
    await send(me);
    await refresh();
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>{children}</div>
  );
  const header = (
    <div className="flex items-center px-5 pt-3">
      <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
      <p className="flex-1 text-center text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] -ml-9">{$t("🌅 RETO DEL DÍA")}</p>
    </div>
  );
  // Logros del reto del día (perfecto, rayo, podio del día, 7 días seguidos).
  useEffect(() => {
    const me = mine;
    if (!me) return;
    store.unlockBadges(badgesFor({ me, dailyRank: first ? null : board?.rank, dailyStreak: store.dailyStreak }));
  }, [mine, board?.rank, store.dailyStreak]); // eslint-disable-line react-hooks/exhaustive-deps

  const top = (board?.top || []).map((t) => ({ ...(cleanPlayerData(t.r) || {}), me: t.me }));

  if (phase === "play") return shell(<QuestionRound questions={questions} runKey={`d:${day}`} onClose={onClose} onFinish={finish} />);

  if (phase === "intro") {
    return shell(
      <>
        {header}
        <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col">
          <div className="flex flex-col items-center text-center mt-2">
            <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={120} full live />
            <p className="text-[26px] font-black mt-1">{$t("Reto del día")}</p>
            <p className="text-[14px] text-[#C9D6E0] first-letter:uppercase">{niceDate(day)}</p>
            <p className="text-[14.5px] text-[#C9D6E0] mt-2">{$t("Hoy")} <b className="text-white">{$t("todos")}</b> {$t("juegan las mismas 10 palabras. Tienes")} <b className="text-white">{$t("un solo intento")}</b>{$t(": ¿en qué lugar quedarás?")}</p>
          </div>
          <div className="mt-4 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3">
            {board ? (
              <>
                <p className="text-[13px] font-bold text-[#9FB3C2]">{board.total ? (board.total === 1 ? $t("1 persona ya jugó hoy") : $t("{0} personas ya jugaron hoy", board.total)) : $t("¡Sé el primero en jugar hoy!")}</p>
                {top.slice(0, 3).map((p, i) => (
                  <div key={i} className="flex items-center gap-2 mt-1.5 text-[14px]">
                    <span className="w-6 text-center">{MEDAL[i]}</span><Axo morph={p.m} acc={p.a} size={28} />
                    <span className="flex-1 font-bold truncate">{p.n}<Tag u={p.u} /></span><span className="font-black tabular-nums">{p.p}</span>
                  </div>
                ))}
              </>
            ) : <p className="text-[13px] text-[#9FB3C2]">{offline ? $t("Sin conexión con el servidor: podrás jugar y ver tu lugar cuando vuelva.") : $t("Cargando la tabla de hoy…")}</p>}
          </div>
          <p className="text-[12.5px] text-[#9FB3C2] mt-3 text-center">{$t("⚡ +{0} XP por jugar · cuenta para tu misión diaria{1}", DAILY_XP, store.dailyStreak > 0 ? $t(" · 🔥 llevas {0} {1}", store.dailyStreak, store.dailyStreak === 1 ? $t("día") : $t("días")) : "")}</p>
          <div className="flex-1" />
          <button onClick={() => { sfx("whoosh"); setPhase("play"); }} className="mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2" style={GOLD}>
            <Sunrise size={20} /> {$t("¡A jugar!")}
          </button>
        </div>
      </>
    );
  }

  // ----- Tabla del día -----
  const me = mine && first ? { ...mine, p: first.p, c: first.c } : mine;
  const rank = board?.rank, total = board?.total;
  const meInTop = top.some((p) => p.me);
  return shell(
    <>
      {header}
      <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col items-center text-center">
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr={rank && rank <= 3 ? "celebrate" : "content"} size={104} full live />
        {rank ? (
          <>
            <p className="text-[52px] font-black leading-none mt-1">{rank <= 3 ? MEDAL[rank - 1] : ""} #{rank}</p>
            <p className="text-[14px] text-[#C9D6E0] mt-1">{$t("de {0} {1} hoy · {2} puntos", total, total === 1 ? $t("jugador") : $t("jugadores"), me?.p)}</p>
          </>
        ) : (
          <>
            <p className="text-[48px] font-black leading-none mt-1">{me?.p ?? 0}</p>
            <p className="text-[14px] text-[#C9D6E0] mt-1">{loading ? $t("Buscando tu lugar…") : offline ? $t("Tu lugar aparecerá cuando haya conexión.") : $t("puntos")}</p>
          </>
        )}
        {first && <p className="text-[13px] font-bold text-[#FFC37A] mt-2">{$t("Hoy ya jugaste en otro curso: en la tabla cuenta tu primer resultado. Aquí hiciste {0} puntos.", mine?.p ?? 0)}</p>}
        <div className="flex items-center gap-3 mt-2 text-[13px] text-[#C9D6E0]">
          {justXp && <span className="flex items-center gap-1.5"><Zap size={14} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{DAILY_XP}</b> XP</span>}
          {store.dailyStreak > 0 && <span>🔥 <b className="text-white">{store.dailyStreak}</b> {store.dailyStreak === 1 ? $t("día") : $t("días seguidos")}</span>}
        </div>

        {board && (
          <div className="w-full mt-4 rounded-[18px] bg-white/[.05] border border-white/10 px-3 py-2 text-left">
            <div className="flex items-center">
              <p className="flex-1 text-[12px] font-extrabold tracking-[.12em] text-[#9FB3C2]">{$t("LOS MEJORES DE HOY")}</p>
              <button onClick={refresh} aria-label={$t("Actualizar")} className="w-8 h-8 flex items-center justify-center"><RefreshCw size={15} color="#9FB3C2" className={loading ? "animate-spin" : ""} /></button>
            </div>
            {top.map((p, i) => (
              <div key={i} className={`flex items-center gap-2 py-1.5 px-1.5 rounded-xl text-[14px] ${p.me ? "bg-[#3FD0A8]/15" : ""}`}>
                <span className="w-7 text-center font-black text-[#9FB3C2]">{i < 3 ? MEDAL[i] : i + 1}</span>
                <Axo morph={p.m} acc={p.a} size={30} />
                <span className={`flex-1 font-bold truncate ${p.me ? "text-[#3FD0A8]" : ""}`}>{p.me ? $t("{0} (tú)", p.n) : p.n}<Tag u={p.u} /></span>
                <span className="font-black tabular-nums">{p.p}</span>
              </div>
            ))}
            {!meInTop && rank && me && (
              <>
                <p className="text-center text-[#9FB3C2] leading-none">⋯</p>
                <div className="flex items-center gap-2 py-1.5 px-1.5 rounded-xl text-[14px] bg-[#3FD0A8]/15">
                  <span className="w-7 text-center font-black text-[#9FB3C2]">{rank}</span>
                  <Axo morph={store.axo.morph} acc={store.axo.acc} size={30} />
                  <span className="flex-1 font-bold truncate text-[#3FD0A8]">{$t("{0} (tú)", me.n)}</span>
                  <span className="font-black tabular-nums">{me.p}</span>
                </div>
              </>
            )}
          </div>
        )}
        {me && (
          <BattleShareCard key={`${rank || 0}-${total || 0}`} className="mt-3"
            data={{ kind: "daily", label: $t("Reto del día"), players: [{ ...me, me: true }], rank, total, title: rank ? (rank === 1 ? $t("¡Primer lugar del día!") : $t("Quedé #{0} en el reto del día", rank)) : $t("Reto del día"),
              detail: niceDate(day) }}
            text={rank ? $t("🌅 Quedé #{0} de {1} en el reto del día de VocaFlow ({2} puntos). ¿Me ganas hoy?", rank, total, me.p) : $t("🌅 Hice {0} puntos en el reto del día de VocaFlow. ¿Me ganas?", me.p)} />
        )}
        <p className="text-[13px] text-[#9FB3C2] mt-3">{$t("Nuevo reto en {0}", untilTomorrow())}</p>
        <div className="flex-1" />
        <button onClick={onClose} className="w-full mt-4 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">{$t("Volver a Retos")}</button>
      </div>
    </>
  );
}
