import React, { useEffect } from "react";
import Axo from "./Axo";
import { sfx } from "../lib/sound";

// Pantalla breve de carga al entrar a una lección o prueba (≈1.6 s).
export const INTRO_MS = 1600;

export default function StageIntro({ kind = "lesson", title, count, axo, onDone }) {
  useEffect(() => {
    sfx("whoosh");
    const t = setTimeout(onDone, INTRO_MS);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [head, place] = (title || "").split(" · ");
  const exam = kind === "exam";
  const accent = exam ? "#F5B83D" : "#3FD0A8";

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-8 overflow-hidden vf-intro"
      style={{ background: "radial-gradient(120% 70% at 50% 40%, #17405A 0%, #0D2131 65%, #0A1A27 100%)" }}>
      {/* burbujas */}
      {Array.from({ length: 14 }).map((_, i) => (
        <i key={i} className="absolute rounded-full border border-white/20 vf-bubble"
          style={{ left: `${(i * 37) % 100}%`, bottom: -20, width: 6 + (i % 4) * 5, height: 6 + (i % 4) * 5, animationDelay: `${(i % 7) * 0.12}s`, animationDuration: `${1.4 + (i % 5) * 0.25}s` }} />
      ))}

      <div className="relative vf-swim">
        <div className="absolute inset-0 -m-6 rounded-full" style={{ background: `radial-gradient(circle, ${accent}55, transparent 65%)` }} />
        <Axo morph={axo.morph} acc={axo.acc} expr={exam ? "happy" : "celebrate"} size={150} />
      </div>

      <p className="text-[12px] font-extrabold tracking-[.22em] mt-4 vf-rise" style={{ color: accent, animationDelay: ".1s" }}>
        {exam ? "PRUEBA DE REGIÓN" : (head || "LECCIÓN").toUpperCase()}
      </p>
      <p className="text-[26px] font-extrabold text-white leading-tight mt-1 vf-rise" style={{ animationDelay: ".2s" }}>{place || head}</p>

      {!exam && count > 0 && (
        <div className="flex items-center gap-6 mt-5 vf-rise" style={{ animationDelay: ".3s" }}>
          <div className="relative w-[46px] h-[60px]">
            {[0, 1, 2].map((i) => (
              <i key={i} className="absolute inset-0 rounded-lg border-2 vf-deal"
                style={{ borderColor: "#F5B83D", background: "linear-gradient(160deg,#1F5670,#123247)", animationDelay: `${0.35 + i * 0.12}s`, "--r": `${(i - 1) * 9}deg` }} />
            ))}
          </div>
          <span className="text-[15px] font-bold text-[#C9D6E0]">{count} {count === 1 ? "carta" : "cartas"}</span>
        </div>
      )}
      {exam && (
        <p className="text-[15px] font-semibold text-[#C9D6E0] mt-4 vf-rise" style={{ animationDelay: ".3s" }}>
          Escucha y escribe cada palabra en inglés
        </p>
      )}

      <div className="w-[180px] h-[6px] rounded-full bg-white/10 mt-8 overflow-hidden">
        <div className="h-full rounded-full vf-fill" style={{ background: accent, animationDuration: `${INTRO_MS - 150}ms` }} />
      </div>
    </div>
  );
}
