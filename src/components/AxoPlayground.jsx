import React, { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import Axo from "./Axo";
import { TRICKS, unlockedTricks } from "../lib/tricks";
import { speakWord } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// Axo de cuerpo completo que hace trucos: al tocarlo hace uno al azar; abajo se elige cuál.
// Cada truco es un verbo en inglés (Axo lo dice y se ve su traducción).
// La cara cambia según la línea de tiempo del truco (faces) y salen partículas (fx).
export default function AxoPlayground({ axo, level, size = 190, showList = true, header = null }) {
  const [current, setCurrent] = useState(null); // { trick, n }
  const [face, setFace] = useState("happy");
  const [talking, setTalking] = useState(false);
  const timers = useRef([]);
  const unlocked = unlockedTricks(level);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const play = (trick) => {
    clear();
    sfx("reveal");
    setCurrent((c) => ({ trick, n: (c?.n || 0) + 1 }));
    setFace(trick.faces[0][1]);
    setTalking(false);
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    trick.faces.slice(1).forEach(([ms, f]) => at(ms, () => setFace(f)));
    at(trick.sayAt || 0, () => { setTalking(true); speakWord(trick.say); });
    at(trick.ms + 500, () => { setCurrent(null); setFace("happy"); setTalking(false); });
  };
  const random = () => {
    const pool = unlocked.filter((t) => t.id !== current?.trick.id);
    play(pool[Math.floor(Math.random() * pool.length)] || unlocked[0]);
  };

  const t = current?.trick;
  const particles = t ? t.fx.flatMap((f, i) => Array.from({ length: f.n || 1 }, (_, k) => ({
    key: `${i}-${k}`, e: f.e, x: f.x + (k % 2 ? 1 : -1) * k * 7, y: f.y + k * 4, d: f.d + k * 260,
  }))) : [];
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex justify-center items-end" style={{ height: size * 1.22, width: "100%" }}>
        {t && talking && (
          <div key={`b${current.n}`} className="absolute top-0 left-1/2 -translate-x-1/2 z-10 vf-rise whitespace-nowrap rounded-2xl bg-white text-[#1E2140] px-3 py-1.5 text-sm font-extrabold shadow-lg">
            {t.say}
            <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 rotate-45 bg-white" />
          </div>
        )}
        {particles.map((p) => (
          <span key={`${current.n}-${p.key}`} className="absolute z-10 text-[26px] axo-fx pointer-events-none"
            style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}ms`, marginLeft: -13 }}>{p.e}</span>
        ))}
        <button data-nosfx onClick={random} aria-label={$t("Tocar a Axo")} className="relative">
          <Axo key={current ? `t${current.n}` : "idle"} morph={axo.morph} acc={axo.acc} full live={!t} trick={t?.id}
            expr={t ? face : "happy"} size={size} />
        </button>
      </div>
      {t ? (
        <p className="mt-1 text-[15px] text-[#C9D6E0] h-5"><b className="text-white">{t.en}</b> = {t.es}</p>
      ) : (
        <p className="mt-1 text-sm text-[#9FB3C2] h-5">{$t("Toca a {0}{1}", axo.name, showList ? $t(" o elige un truco") : "")}</p>
      )}
      {header}
      {showList && (
        <div className="mt-3 w-full grid grid-cols-3 gap-2">
          {TRICKS.map((tr) => {
            const open = level >= tr.level;
            return (
              <button key={tr.id} data-nosfx disabled={!open} onClick={() => play(tr)}
                className={`rounded-xl px-2 py-2 border text-left ${t?.id === tr.id ? "border-[#3FD0A8] bg-[#3FD0A8]/15" : "border-white/10 bg-white/[.05]"} ${open ? "" : "opacity-45"}`}>
                <span className="block text-[13px] font-bold text-white">{open ? tr.en : <span className="inline-flex items-center gap-1"><Lock size={11} /> {$t("Nv {0}", tr.level)}</span>}</span>
                <span className="block text-[11px] text-[#9FB3C2] leading-tight">{tr.es}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
