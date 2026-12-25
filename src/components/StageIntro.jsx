import React, { useEffect, useMemo, useRef } from "react";
import Axo from "./Axo";
import Boss from "./Boss";
import { hasBossArt } from "../lib/bosses";
import { BOSS_SCORE } from "../data/regions";
import { SHOW_SLOW_AUDIO } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// Pantalla de carga al entrar a una lección, repaso o prueba (4 s; tocar la salta después de 1 s).
export const INTRO_MS = 4000;

const TIPS = [
  $t("Escucha cada palabra y repítela en voz alta."),
  SHOW_SLOW_AUDIO && $t("Toca 🐌 para oír la palabra más despacio."),
  $t("Repasar un poco cada día vale más que mucho un solo día."),
  $t("Si fallas una palabra, volverá pronto para que la practiques."),
  $t("Las palabras dominadas se siguen repasando para no olvidarlas."),
  $t("Intenta usar la palabra nueva en una frase propia."),
  $t("Mira la pronunciación escrita: te ayuda a decirla bien."),
].filter(Boolean);

export default function StageIntro({ kind = "lesson", title, count, axo, boss, onDone }) {
  const start = useRef(Date.now());
  const done = useRef(false);
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };
  useEffect(() => {
    sfx("whoosh");
    const t = setTimeout(finish, INTRO_MS);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const skip = () => { if (Date.now() - start.current > 1000) finish(); };
  const tip = useMemo(() => TIPS[Math.floor(Math.random() * TIPS.length)], []);

  const [head, place] = (title || "").split(" · ");
  const isBoss = kind === "boss";
  const exam = kind === "exam" || isBoss;
  const accent = isBoss ? "#FF8FAB" : exam ? "#F5B83D" : "#3FD0A8";

  return (
    <div onClick={skip} className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-8 overflow-hidden vf-intro"
      style={{ background: "radial-gradient(120% 70% at 50% 40%, #17405A 0%, #0D2131 65%, #0A1A27 100%)" }}>
      {/* burbujas */}
      {Array.from({ length: 14 }).map((_, i) => (
        <i key={i} className="absolute rounded-full border border-white/20 vf-bubble"
          style={{ left: `${(i * 37) % 100}%`, bottom: -20, width: 6 + (i % 4) * 5, height: 6 + (i % 4) * 5, animationDelay: `${(i % 7) * 0.12}s`, animationDuration: `${1.4 + (i % 5) * 0.25}s`, animationIterationCount: "infinite" }} />
      ))}

      <div className="relative vf-swim flex items-end gap-2">
        <div className="absolute inset-0 -m-6 rounded-full" style={{ background: `radial-gradient(circle, ${accent}55, transparent 65%)` }} />
        <Axo morph={axo.morph} acc={axo.acc} expr={exam ? "happy" : "celebrate"} size={isBoss ? 120 : 140} full live />
        {isBoss && <><span className="relative text-[28px] font-black text-[#FF8FAB] mb-12">VS</span>{hasBossArt(boss.chapter) ? <Boss chapter={boss.chapter} size={150} face="angry" live className="relative" /> : <span className="relative text-[84px] leading-none mb-4 boss-idle">{boss.emoji}</span>}</>}
      </div>

      <p className="text-[12px] font-extrabold tracking-[.22em] mt-4 vf-rise" style={{ color: accent, animationDelay: ".1s" }}>
        {isBoss ? $t("EXAMEN FINAL · {0}", (head || "").toUpperCase()) : exam ? $t("PRUEBA DE REGIÓN") : (head || $t("LECCIÓN")).toUpperCase()}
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
          <span className="text-[15px] font-bold text-[#C9D6E0]">{count} {count === 1 ? $t("carta") : $t("cartas")}</span>
        </div>
      )}
      {exam && !isBoss && (
        <p className="text-[15px] font-semibold text-[#C9D6E0] mt-4 vf-rise" style={{ animationDelay: ".3s" }}>
          {$t("Escucha y escribe cada palabra en inglés")}
        </p>
      )}
      {isBoss && (
        <p className="text-[15px] font-semibold text-[#C9D6E0] mt-4 vf-rise" style={{ animationDelay: ".3s" }}>
          {$t("{0} preguntas de todo el capítulo · el jefe sacó {1}%: necesitas 80% para vencerlo", count, BOSS_SCORE)}
        </p>
      )}

      <div className="w-[180px] h-[6px] rounded-full bg-white/10 mt-8 overflow-hidden">
        <div className="h-full rounded-full vf-fill" style={{ background: accent, animationDuration: `${INTRO_MS - 150}ms` }} />
      </div>
      <p className="absolute bottom-[max(28px,env(safe-area-inset-bottom))] left-8 right-8 text-[13px] text-[#9FB3C2] vf-rise" style={{ animationDelay: ".8s" }}>
        💡 {tip}
      </p>
    </div>
  );
}
