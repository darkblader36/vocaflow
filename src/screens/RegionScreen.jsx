import { TIPS } from "../data/tips";
import { fit } from "../lib/fit";
import React from "react";
import { ChevronLeft, Check, Lock, Play, Swords, RotateCcw } from "lucide-react";
import { regionStates, PASS_PCT, cardNumber } from "../data/regions";
import { starsFor } from "../lib/game";
import { $t, target } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";

function Stars({ n }) {
  return (
    <span className="flex gap-0.5 text-lg leading-none">
      {[0, 1, 2].map((i) => <span key={i} style={{ color: i < n ? "#F5B83D" : "rgba(255,255,255,.2)" }}>★</span>)}
    </span>
  );
}

// Pantalla de una región del lago: lecciones en orden, prueba de región y álbum de cartas.
export default function RegionScreen({ cat, store, onStudyChunk, onExam, onOpenTip, onBack }) {
  const region = regionStates(store).find((r) => r.cat === cat);
  const collected = region.words.filter((w) => store.cards[w.id].stage !== "new");
  const allLessonsDone = region.lessonsDone === region.totalLessons;
  const passed = region.best !== null && region.best >= PASS_PCT;
  // La primera lección sin terminar es "la siguiente"; las posteriores esperan su turno.
  const nextIdx = region.chunks.findIndex((ch) => ch.some((w) => store.cards[w.id].stage === "new"));

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto max-w-sm mx-auto text-[#EAF2F7]" style={{ background: DARK_BG }}>
      <div className="px-4 pt-4 pb-10">
        <button onClick={onBack} className="flex items-center gap-1 text-[#9FB3C2] text-sm font-semibold">
          <ChevronLeft size={18} strokeWidth={2.5} /> {$t("Lago")}
        </button>

        {/* Cabecera de la región */}
        <div className="mt-3 rounded-3xl p-4 flex items-center gap-4 border border-white/10" style={{ background: "linear-gradient(135deg, rgba(63,208,168,.16), rgba(255,255,255,.04))" }}>
          <div className="w-[72px] h-[72px] rounded-[22px] bg-white/10 flex items-center justify-center text-[42px] flex-none">{region.emoji}</div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-extrabold tracking-[.14em] text-[#F5B83D]">{$t("REGIÓN · CAPÍTULO {0}", region.chapter)}</p>
            <p className="text-xl font-extrabold leading-tight">{region.name}</p>
            <p className="text-xs text-[#9FB3C2] mt-0.5">{region.category.icon} {region.category.label}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Stars n={starsFor(region.best)} />
              <span className="text-xs font-semibold text-[#9FB3C2]">{$t("{0}/{1} cartas", collected.length, region.words.length)}</span>
            </div>
          </div>
        </div>

        {/* Tip de gramática (desde el capítulo 5) */}
        {TIPS[cat] && (
          <button onClick={() => onOpenTip(cat)}
            className="mt-3 w-full flex items-center gap-3 rounded-[18px] p-3 text-left border border-[#A88BFF]/40 bg-[#A88BFF]/10 active:scale-[.99] transition-transform">
            <span className="text-[26px] leading-none">📘</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[10.5px] font-extrabold tracking-[.14em] text-[#C9B8FF]">{$t("TIP DE GRAMÁTICA")}</span>
              <span className="block text-sm font-bold truncate">{TIPS[cat].title}</span>
            </span>
            <span className="text-xs font-bold text-[#C9B8FF]">{store.seenTips.includes(cat) ? $t("Repasar") : $t("Nuevo")}</span>
          </button>
        )}

        {/* Lecciones */}
        <p className="text-[15px] font-bold mt-6 mb-2">{$t("Lecciones")}</p>
        <div className="flex flex-col gap-2">
          {region.chunks.map((chunk, i) => {
            const done = chunk.every((w) => store.cards[w.id].stage !== "new");
            const isNext = i === nextIdx;
            const locked = !done && !isNext;
            return (
              <button key={i} disabled={locked}
                onClick={() => onStudyChunk(chunk, $t("Lección {0} · {1}", i + 1, region.name))}
                className="flex items-center gap-3 rounded-[18px] p-3 text-left border transition-transform active:scale-[.99]"
                style={{
                  background: isNext ? "rgba(63,208,168,.12)" : "rgba(255,255,255,.05)",
                  borderColor: isNext ? "rgba(63,208,168,.5)" : "rgba(255,255,255,.08)",
                  opacity: locked ? 0.55 : 1,
                }}>
                <div className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-none font-extrabold"
                  style={{ background: done ? "#3FD0A8" : isNext ? "rgba(63,208,168,.2)" : "rgba(255,255,255,.08)", color: done ? "#08322A" : "#EAF2F7" }}>
                  {done ? <Check size={20} strokeWidth={3} /> : locked ? <Lock size={16} color="#9FB3C2" strokeWidth={2.4} /> : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold">{$t("Lección {0}", i + 1)} <span className="font-semibold text-[#9FB3C2]">{$t("· {0} palabras", chunk.length)}</span></p>
                  <p className="text-[17px] mt-0.5 truncate tracking-wide">{locked ? "❔".repeat(Math.min(chunk.length, 8)) : chunk.map((w) => w.emoji).join(" ")}</p>
                </div>
                {isNext && (
                  <span className="flex items-center gap-1 bg-[#3FD0A8] text-[#08322A] text-sm font-extrabold px-3 py-2 rounded-xl flex-none">
                    <Play size={14} fill="#08322A" strokeWidth={2} /> {$t("Jugar")}
                  </span>
                )}
                {done && <span className="flex items-center gap-1 text-xs font-bold text-[#9FB3C2] flex-none"><RotateCcw size={13} strokeWidth={2.4} /> {$t("Repetir")}</span>}
              </button>
            );
          })}
        </div>

        {/* Prueba de región */}
        <div className="mt-4 rounded-[20px] p-4 border"
          style={{ background: allLessonsDone ? "rgba(245,184,61,.12)" : "rgba(255,255,255,.04)", borderColor: allLessonsDone ? "rgba(245,184,61,.45)" : "rgba(255,255,255,.1)", borderStyle: allLessonsDone ? "solid" : "dashed" }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-none" style={{ background: allLessonsDone ? "#F5B83D" : "rgba(255,255,255,.08)" }}>
              {allLessonsDone ? <Swords size={20} color="#3A2600" strokeWidth={2.4} /> : <Lock size={16} color="#9FB3C2" strokeWidth={2.4} />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-extrabold">{$t("Prueba de región")}</p>
              <p className="text-xs text-[#9FB3C2] mt-0.5">
                {!allLessonsDone ? $t("Termina las lecciones para desbloquearla")
                  : passed ? $t("Tu mejor resultado: {0}%", region.best) : $t("Aprueba con {0}% para abrir la siguiente región", PASS_PCT)}
              </p>
            </div>
          </div>
          {allLessonsDone && (
            <button onClick={() => onExam(region)} className="mt-3 w-full h-12 rounded-2xl font-extrabold text-[#3A2600]"
              style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)" }}>
              {passed ? (starsFor(region.best) < 3 ? $t("Repetir para ganar más estrellas") : $t("Repetir prueba")) : $t("Empezar prueba")}
            </button>
          )}
        </div>

        {/* Álbum de cartas de la región */}
        <p className="text-[15px] font-bold mt-6 mb-2">{$t("Cartas de la región")}</p>
        <div className="grid grid-cols-4 gap-2">
          {region.words.map((w) => {
            const have = store.cards[w.id].stage !== "new";
            return (
              <div key={w.id} className="rounded-2xl aspect-[3/4] flex flex-col items-center justify-center gap-1 border"
                style={{ background: have ? "#FFF6EA" : "rgba(255,255,255,.04)", borderColor: have ? "transparent" : "rgba(255,255,255,.08)" }}>
                <span className="text-[38px] leading-none" style={{ filter: have ? "none" : "grayscale(1) opacity(.25)" }}>{have ? w.emoji : "❔"}</span>
                <span className="text-[11px] font-bold text-center w-full px-0.5" style={{ color: have ? "#1E2140" : "#5F7486" }}>{have ? <span {...target()} {...fit(w.en, 11, 74, 0.8)}>{w.en}</span> : cardNumber(w)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
