import React, { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import Axo from "./Axo";
import { TRICKS, unlockedTricks } from "../lib/tricks";
import { speakWord } from "../lib/audio";
import { sfx } from "../lib/sound";

// Axo de cuerpo completo que hace trucos: al tocarlo hace uno al azar; abajo se elige cuál.
// Cada truco es un verbo en inglés (Axo lo dice y se ve su traducción).
export default function AxoPlayground({ axo, level, size = 170, showList = true }) {
  const [current, setCurrent] = useState(null); // { trick, n }
  const timer = useRef(null);
  const unlocked = unlockedTricks(level);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (trick) => {
    clearTimeout(timer.current);
    sfx("reveal");
    speakWord(trick.say);
    setCurrent((c) => ({ trick, n: (c?.n || 0) + 1 }));
    timer.current = setTimeout(() => setCurrent(null), trick.ms + 400);
  };
  const random = () => {
    const pool = unlocked.filter((t) => t.id !== current?.trick.id);
    play(pool[Math.floor(Math.random() * pool.length)] || unlocked[0]);
  };

  const t = current?.trick;
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex justify-center items-end" style={{ height: size * 1.15, width: "100%" }}>
        {t && (
          <div key={`b${current.n}`} className="absolute top-0 left-1/2 -translate-x-1/2 z-10 vf-rise whitespace-nowrap rounded-2xl bg-white text-[#1E2140] px-3 py-1.5 text-sm font-extrabold shadow-lg">
            {t.say}
            <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 rotate-45 bg-white" />
          </div>
        )}
        {t?.fx && (
          <span key={`f${current.n}`} className="absolute text-[28px] axo-fx pointer-events-none" style={{ right: "18%", top: "22%" }}>{t.fx}</span>
        )}
        <button data-nosfx onClick={random} aria-label="Tocar a Axo" className="relative">
          <Axo key={current ? `t${current.n}` : "idle"} morph={axo.morph} acc={axo.acc} full live={!t} trick={t?.id}
            expr={t?.expr || "happy"} size={size} />
        </button>
      </div>
      {t ? (
        <p className="mt-1 text-sm text-[#C9D6E0] h-5"><b className="text-white">{t.en}</b> = {t.es}</p>
      ) : (
        <p className="mt-1 text-sm text-[#9FB3C2] h-5">Toca a {axo.name} o elige un truco</p>
      )}
      {showList && (
        <div className="mt-3 w-full grid grid-cols-3 gap-2">
          {TRICKS.map((tr) => {
            const open = level >= tr.level;
            return (
              <button key={tr.id} data-nosfx disabled={!open} onClick={() => play(tr)}
                className={`rounded-xl px-2 py-2 border text-left ${t?.id === tr.id ? "border-[#3FD0A8] bg-[#3FD0A8]/15" : "border-white/10 bg-white/[.05]"} ${open ? "" : "opacity-45"}`}>
                <span className="block text-[13px] font-bold text-white">{open ? tr.en : <span className="inline-flex items-center gap-1"><Lock size={11} /> Nv {tr.level}</span>}</span>
                <span className="block text-[11px] text-[#9FB3C2]">{tr.es}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
