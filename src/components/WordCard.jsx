import React, { useEffect, useState } from "react";
import { fit } from "../lib/fit";
import { Volume2, Snail } from "lucide-react";
import { speakWord, speakLater, SLOW_RATE, SHOW_SLOW_AUDIO } from "../lib/audio";
import { regionForCat, cardNumber } from "../data/regions";
import { $t, target } from "../lib/i18n";
import { withArt } from "../data/words";

// Colores del marco de la carta según el color de la categoría.
const FRAME = {
  emerald: "#34C48B", blue: "#4F8EF7", orange: "#FF9548", teal: "#26B5A8", purple: "#A46BE8",
  violet: "#8C7BFF", amber: "#F2A93B", rose: "#F2637E", indigo: "#6670E8", sky: "#3FAEE8",
  pink: "#FF7EB6", cyan: "#22C3D6", yellow: "#E8C547",
};

// Carta coleccionable de una palabra. Primero se ve la palabra, su audio y la pronunciación;
// el significado y el ejemplo aparecen al tocar "Mostrar significado" (revealed).
export default function WordCard({ word, revealed }) {
  const region = regionForCat(word.cat);
  const frame = FRAME[region?.category.color] || "#FF9548";
  const [speaking, setSpeaking] = useState(null);
  // En los cursos con artículo la carta enseña la palabra con él ("la casa").
  const spoken = withArt(word);

  useEffect(() => { speakLater(spoken, 300); }, [word.id]); // pausa corta: no se encima con la carta anterior

  const say = (rate, key) => {
    setSpeaking(key);
    speakWord(spoken, rate);
    setTimeout(() => setSpeaking(null), 900);
  };

  return (
    <div className="rounded-[26px] overflow-hidden bg-[#FFF6EA] text-[#1E2140]"
      style={{ border: `4px solid ${frame}`, boxShadow: `0 20px 50px rgba(0,0,0,.35), 0 0 0 6px ${frame}26` }}>
      <div className="flex justify-between items-center px-3.5 pt-1.5 pb-2 text-[11px] font-extrabold tracking-[.1em] text-white" style={{ background: frame }}>
        <span>{cardNumber(word)}</span>
        <span className="uppercase truncate px-2">{region?.name}</span>
        <span>{region?.emoji}</span>
      </div>
      <div className="relative h-[120px] flex items-center justify-center overflow-hidden" style={{ background: "linear-gradient(160deg,#DFF1FF,#BFE3FF)" }}>
        <div className="absolute w-[60px] h-[220px] bg-white/50 rotate-[30deg] left-10 -top-10 blur-md" />
        <span className="relative text-[66px] leading-none">{word.emoji}</span>
      </div>
      <div className="px-4 pt-3.5 pb-4 flex flex-col items-center">
        <p {...target()} {...fit(word.en, 42, 300, 0.4)} className="text-[42px] font-black leading-none tracking-tight text-center">{word.art && <span className="text-[26px] font-extrabold text-[#8A6D3B]">{word.art}{word.art.endsWith("’") ? "" : " "}</span>}{word.en}{word.gender && <span className="text-[17px] font-bold text-[#8A6D3B]"> ({word.gender}.)</span>}</p>
        <p className="text-sm text-[#6B6F86] mt-2 text-center">
          {$t("se pronuncia")} <b className="text-[17px] text-[#1E2140] bg-[#FFE7B0] px-2 py-0.5 rounded-lg ml-1" style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{word.phon}</b>
        </p>
        <div className="flex gap-2.5 mt-3 items-center">
          <button onClick={() => say(0.85, "n")} aria-label={$t("Escuchar")}
            className={`w-[54px] h-[54px] rounded-[18px] flex items-center justify-center transition-transform active:scale-95 ${speaking === "n" ? "bg-[#22A886]" : "bg-[#3FD0A8]"}`}>
            <Volume2 size={26} color="#08322A" strokeWidth={2.4} />
          </button>
          {SHOW_SLOW_AUDIO && <button onClick={() => say(SLOW_RATE, "s")} aria-label={$t("Escuchar lento")}
            className={`flex items-center gap-1.5 text-[13px] font-bold text-[#22A886] px-3 py-2.5 rounded-[14px] ${speaking === "s" ? "bg-[#BDEEDF]" : "bg-[#DDF6EF]"}`}>
            <Snail size={18} strokeWidth={2.3} /> {$t("Lento")}
          </button>}
        </div>
        {revealed && (
          <div className="w-full flex flex-col items-center animate-[fadeIn_0.25s_ease]">
            <p className="flex items-baseline gap-2 mt-3">
              <span className="text-[13px] text-[#6B6F86]">{$t("significa")}</span>
              <b className="text-[26px] font-extrabold">{word.es}</b>
            </p>
            <div className="mt-2 w-full bg-[#F3EADF] rounded-[14px] px-3 py-2.5 text-sm">
              <p {...target()}>{word.exEn}</p>
              {word.exRoma && <p className="text-[13px] font-semibold text-[#8A6D3B] mt-0.5">{word.exRoma}</p>}
              <p className="text-[13px] text-[#6B6F86] mt-0.5">{word.exEs}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
