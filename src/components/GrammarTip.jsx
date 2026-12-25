import React, { useEffect, useState } from "react";
import { X, Volume2 } from "lucide-react";
import { speakWord, stopSpeech } from "../lib/audio";
import { $t, target } from "../lib/i18n";
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #0D2131 60%, #0A1A27 100%)";

// Tip de gramática: 2 pantallas cortas con ejemplos que se pueden escuchar.
export default function GrammarTip({ tip, onDone, onClose, doneLabel = $t("¡Entendido!") }) {
  const [page, setPage] = useState(0);
  useEffect(() => stopSpeech, []);
  const screen = tip.screens[page];
  const last = page === tip.screens.length - 1;
  return (
    <div className="fixed inset-0 z-30 flex flex-col max-w-sm mx-auto text-[#EAF2F7]" style={{ background: DARK_BG }}>
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex gap-1.5">
          {tip.screens.map((_, i) => <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === page ? 22 : 8, background: i <= page ? "#A88BFF" : "rgba(255,255,255,.18)" }} />)}
        </div>
        <button onClick={onClose} aria-label={$t("Cerrar")} className="p-2 rounded-full bg-white/10"><X size={18} color="#C9D6E0" /></button>
      </div>
      <div key={page} className="flex-1 overflow-y-auto px-6 pt-6 vf-rise">
        <p className="text-[11px] font-extrabold tracking-[.16em] text-[#A88BFF]">{$t("📘 TIP DE GRAMÁTICA")}</p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[40px] leading-none">{tip.emoji}</span>
          <h2 className="text-[24px] font-extrabold leading-tight">{tip.title}</h2>
        </div>
        <p className="text-[17px] leading-relaxed mt-5 text-[#DCE6EE]">{screen.text}</p>
        <div className="flex flex-col gap-2.5 mt-5">
          {screen.examples.map(([en, es]) => (
            <button key={en} data-nosfx onClick={() => speakWord(en.replace(/→/g, ","))}
              className="flex items-center gap-3 rounded-[18px] px-4 py-3 text-left border border-white/10 bg-white/[.05] active:scale-[.99] transition-transform">
              <span className="w-9 h-9 rounded-full flex items-center justify-center flex-none bg-[#A88BFF]/20"><Volume2 size={17} color="#C9B8FF" strokeWidth={2.4} /></span>
              <span className="min-w-0">
                <span {...target()} className="block text-[16px] font-extrabold">{en}</span>
                {/* En japonés viene antes la lectura: "Kyō… — Today…" */}
                {es.split(" — ").map((line, i, all) => <span key={i} className={`block text-[13px] ${all.length > 1 && !i ? "text-[#C9B8FF] font-semibold" : "text-[#9FB3C2]"}`}>{line}</span>)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 pb-8 pt-3">
        <button onClick={() => (last ? onDone() : setPage(page + 1))}
          className="w-full h-14 rounded-[18px] text-[17px] font-extrabold text-[#1B1040]"
          style={{ background: "linear-gradient(180deg,#C2AEFF,#A88BFF)", boxShadow: "0 0 28px rgba(168,139,255,.3)" }}>
          {last ? doneLabel : $t("Siguiente")}
        </button>
      </div>
    </div>
  );
}
