import React from "react";
import { RotateCcw, Clock, Compass } from "lucide-react";
import Axo from "../components/Axo";
import { WORDS, withRoma } from "../data/words";
import { isDue, isIntroduced } from "../lib/srs";
import { $t } from "../lib/i18n";

const MAX_SESSION = 15;
const HOUR = 3600 * 1000;

function untilText(ms) {
  if (ms < HOUR) return `${Math.max(1, Math.round(ms / 60000))} min`;
  if (ms < 24 * HOUR) return `${Math.round(ms / HOUR)} h`;
  const d = Math.round(ms / (24 * HOUR));
  return `${d} ${d === 1 ? $t("día") : $t("días")}`;
}

const STAGES = [
  { key: "recognizing", label: $t("Aprendiendo"), color: "#6CC4FF" },
  { key: "producing", label: $t("Practicando"), color: "#3FD0A8" },
  { key: "mastered", label: $t("Dominadas"), color: "#F5B83D" },
];

// Pestaña Repaso: cartas a las que ya les toca reforzar (repetición espaciada).
export default function ReviewScreen({ store, onStudy, onGoLake }) {
  const { cards, isPremium } = store;
  const now = Date.now();
  const available = WORDS.filter((w) => isPremium || w.free);
  const introduced = available.filter((w) => isIntroduced(cards[w.id]));
  const due = introduced.filter((w) => isDue(cards[w.id], now)).sort((a, b) => cards[a.id].dueAt - cards[b.id].dueAt);
  const upcoming = introduced.filter((w) => !isDue(cards[w.id], now)).sort((a, b) => cards[a.id].dueAt - cards[b.id].dueAt);

  const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999);
  const endOfTomorrow = new Date(endOfToday.getTime() + 24 * HOUR);
  const buckets = [
    { label: $t("Hoy"), n: upcoming.filter((w) => cards[w.id].dueAt <= endOfToday.getTime()).length },
    { label: $t("Mañana"), n: upcoming.filter((w) => cards[w.id].dueAt > endOfToday.getTime() && cards[w.id].dueAt <= endOfTomorrow.getTime()).length },
    { label: $t("Esta semana"), n: upcoming.filter((w) => cards[w.id].dueAt > endOfTomorrow.getTime() && cards[w.id].dueAt <= now + 7 * 24 * HOUR).length },
    { label: $t("Después"), n: upcoming.filter((w) => cards[w.id].dueAt > now + 7 * 24 * HOUR).length },
  ];
  const session = due.slice(0, MAX_SESSION);

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <p className="text-[30px] font-extrabold">{$t("Repaso")}</p>
      <p className="text-[13px] text-[#9FB3C2] font-semibold -mt-0.5">{$t("Refuerza tus cartas justo antes de que se te olviden.")}</p>

      {introduced.length === 0 ? (
        <div className="mt-5 rounded-[22px] border border-white/10 bg-white/[.05] p-6 flex flex-col items-center text-center">
          <Axo morph={store.axo.morph} acc={store.axo.acc} size={120} full live />
          <p className="text-lg font-extrabold mt-2">{$t("Aún no tienes cartas")}</p>
          <p className="text-sm text-[#9FB3C2] mt-1">{$t("Juega tu primera lección en el lago y aquí aparecerán las palabras para repasar.")}</p>
          <button onClick={onGoLake} className="mt-4 h-12 px-5 rounded-2xl bg-[#3FD0A8] text-[#08322A] font-extrabold flex items-center gap-2">
            <Compass size={18} strokeWidth={2.5} /> {$t("Ir al lago")}
          </button>
        </div>
      ) : (
        <>
          {/* Tarjeta principal */}
          <div className="mt-4 rounded-[22px] p-4 border relative overflow-hidden"
            style={{ background: due.length ? "linear-gradient(160deg, rgba(245,184,61,.16), rgba(255,143,171,.08))" : "rgba(255,255,255,.05)", borderColor: due.length ? "rgba(245,184,61,.5)" : "rgba(255,255,255,.1)" }}>
            <div className="flex items-center gap-3">
              <div className="flex-none"><Axo morph={store.axo.morph} acc={store.axo.acc} expr={due.length ? "happy" : "celebrate"} size={84} /></div>
              <div className="flex-1">
                {due.length ? (
                  <>
                    <p className="text-[11px] font-extrabold tracking-[.16em] text-[#F5B83D]">{$t("TOCA REPASAR")}</p>
                    <p className="text-[22px] font-extrabold leading-tight">{due.length} {due.length === 1 ? $t("carta") : $t("cartas")}</p>
                    <p className="text-[12.5px] text-[#C9D6E0]">{$t("Cada repaso suma XP y acerca la palabra a \"dominada\".")}</p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-extrabold tracking-[.16em] text-[#3FD0A8]">{$t("¡AL DÍA!")}</p>
                    <p className="text-[20px] font-extrabold leading-tight">{$t("Nada pendiente")}</p>
                    {upcoming[0] && (
                      <p className="text-[12.5px] text-[#C9D6E0] flex items-center gap-1"><Clock size={13} /> {$t("Próximo repaso en {0}", untilText(cards[upcoming[0].id].dueAt - now))}</p>
                    )}
                  </>
                )}
              </div>
            </div>
            {due.length > 0 && (
              <>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {session.map((w) => (
                    <span key={w.id} className="text-[13px] font-bold bg-white/[.08] border border-white/10 rounded-xl px-2 py-1">{w.emoji} {withRoma(w)}</span>
                  ))}
                  {due.length > MAX_SESSION && <span className="text-[13px] font-bold text-[#9FB3C2] px-1 py-1">+{due.length - MAX_SESSION}</span>}
                </div>
                <button onClick={() => onStudy(session, $t("Repaso · Tus cartas"))}
                  className="mt-4 w-full h-14 rounded-[18px] text-[#3A2600] text-[17px] font-extrabold flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.35)" }}>
                  <RotateCcw size={19} strokeWidth={2.6} /> {$t("Repasar {0} {1}", session.length, session.length === 1 ? $t("carta") : $t("cartas"))}
                </button>
              </>
            )}
          </div>

          {/* Próximos repasos */}
          <p className="text-lg font-extrabold mt-6 mb-2">{$t("Próximos repasos")}</p>
          <div className="grid grid-cols-4 gap-2">
            {buckets.map((b) => (
              <div key={b.label} className="rounded-2xl bg-white/[.05] border border-white/10 py-2.5 text-center">
                <p className="text-xl font-extrabold">{b.n}</p>
                <p className="text-[11px] font-semibold text-[#9FB3C2]">{b.label}</p>
              </div>
            ))}
          </div>

          {/* Estado de la colección */}
          <p className="text-lg font-extrabold mt-6 mb-2">{$t("Tu colección")}</p>
          <div className="rounded-[20px] bg-white/[.05] border border-white/10 p-4">
            <div className="flex h-3 rounded-full overflow-hidden bg-white/10">
              {STAGES.map((s) => {
                const n = introduced.filter((w) => cards[w.id].stage === s.key).length;
                return <i key={s.key} style={{ width: `${(n / available.length) * 100}%`, background: s.color }} />;
              })}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3">
              {STAGES.map((s) => (
                <div key={s.key}>
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#9FB3C2]"><i className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />{s.label}</p>
                  <p className="text-lg font-extrabold">{introduced.filter((w) => cards[w.id].stage === s.key).length}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#9FB3C2] mt-2">{$t("{0} de {1} cartas conseguidas", introduced.length, available.length)}</p>
          </div>
        </>
      )}
    </div>
  );
}
