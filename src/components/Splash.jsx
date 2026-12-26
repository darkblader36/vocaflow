import React, { useEffect, useMemo, useRef, useState } from "react";
import Axo from "./Axo";
import { $t, teaches, wordPack } from "../lib/i18n";

// Al abrir la app: primero la bienvenida con el Axo de cada quien y "Jugar" (ese toque enciende la música: el iPhone
// no deja sonar nada antes) y luego la pantalla de carga. Atrás flotan letras y palabras del idioma que se aprende.
const SPLASH_MS = 4000; // la de carga; tocarla la salta después de 1 s
const BASE = ["hello", "water", "friend", "blue", "home", "love", "sun", "book", "cat", "happy", "day", "eat", "green", "one", "mom", "time"];
// En los cursos de otros idiomas flotan las mismas palabras en el idioma que se aprende (y sus letras, si son otras).
const WORDS = teaches() === "en" ? BASE : BASE.map((w) => wordPack()[w]?.[0]).filter(Boolean);
const LETTERS = /ja|ko/.test(teaches()) ? [...WORDS.join("").replace(/ /g, "")] : null;
const COLORS = ["#3FD0A8", "#F5B83D", "#FF8FAB", "#6CC4FF", "#FFFFFF"];

function rand(seed) { // pseudoaleatorio fijo para que no salte en cada render
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export default function Splash({ axo, known, onDone }) {
  const [leaving, setLeaving] = useState(false);
  const [started, setStarted] = useState(false);
  const shownAt = useRef(0);
  const timers = useRef([]);
  const leave = () => {
    timers.current.forEach(clearTimeout);
    setLeaving(true);
    timers.current = [setTimeout(onDone, 400)];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const tap = () => {
    if (!started) {
      setStarted(true);
      shownAt.current = Date.now();
      timers.current = [setTimeout(leave, SPLASH_MS)];
    } else if (!leaving && Date.now() - shownAt.current > 1000) leave();
  };

  const glyphs = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const isWord = i % 3 === 0;
    return {
      text: isWord ? WORDS[i % WORDS.length] : LETTERS ? LETTERS[Math.floor(rand(i) * LETTERS.length)] : String.fromCharCode(65 + Math.floor(rand(i) * 26)),
      left: rand(i + 100) * 100,
      top: rand(i + 200) * 100,
      size: isWord ? 13 + rand(i + 300) * 8 : 18 + rand(i + 300) * 30,
      color: COLORS[i % COLORS.length],
      opacity: 0.1 + rand(i + 400) * 0.25,
      delay: rand(i + 500) * -6,
      dur: 5 + rand(i + 600) * 5,
      rot: (rand(i + 700) - 0.5) * 40,
    };
  }).filter((g) => !(g.top > 84 && g.left > 8 && g.left < 90)), []); // sin letras detrás del nombre de la empresa

  return (
    <div data-splash={started ? "load" : "start"} onClick={tap} className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-400 ${leaving ? "opacity-0" : "opacity-100"}`}
      style={{ background: "radial-gradient(120% 70% at 50% 40%, #17405A 0%, #0D2131 60%, #08141E 100%)", transitionDuration: "400ms" }}>
      {glyphs.map((g, i) => (
        <span key={i} className="absolute font-extrabold select-none vf-drift"
          style={{ left: `${g.left}%`, top: `${g.top}%`, fontSize: g.size, color: g.color, opacity: g.opacity, animationDelay: `${g.delay}s`, animationDuration: `${g.dur}s`, "--r": `${g.rot}deg` }}>
          {g.text}
        </span>
      ))}

      <div className="relative vf-pop">
        <div className="absolute -inset-10 rounded-full vf-pulse" style={{ background: "radial-gradient(circle, rgba(63,208,168,.45), transparent 65%)" }} />
        <div className="vf-bob">
          <Axo morph={axo.morph} acc={axo.acc} expr="celebrate" size={200} full live />
        </div>
      </div>

      <p className="relative mt-3 text-[44px] font-black tracking-tight text-white flex">
        {"VocaFlow".split("").map((ch, i) => (
          <span key={i} className="vf-letter" style={{ animationDelay: `${0.35 + i * 0.06}s`, color: i < 4 ? "#FFFFFF" : "#3FD0A8" }}>{ch}</span>
        ))}
      </p>
      {/* Misma altura en las dos pantallas: Axo no brinca al pasar de una a otra */}
      <div className="relative h-[176px] w-full px-8 flex flex-col items-center text-center">
        {started ? (
          <>
            <p className="text-[14px] font-semibold text-[#9FB3C2] vf-rise">{$t("Aprende inglés, una palabra a la vez")}</p>
            <div className="w-[160px] h-[6px] rounded-full bg-white/10 mt-8 overflow-hidden">
              <div className="h-full rounded-full vf-fill" style={{ background: "linear-gradient(90deg,#3FD0A8,#F5B83D)", animationDuration: `${SPLASH_MS - 100}ms` }} />
            </div>
          </>
        ) : (
          <>
            <p data-testid="welcome" className="mt-1 text-[21px] leading-tight font-extrabold text-white max-w-full break-words vf-rise" style={{ animationDelay: ".5s" }}>
              {known ? $t("¡Hola de nuevo, {0}!", axo.name) : $t("¡Te damos la bienvenida!")}
            </p>
            <p className="mt-1.5 text-[14.5px] font-semibold text-[#B9C9D5] vf-rise [@media(max-height:640px)]:hidden" style={{ animationDelay: ".6s" }}>
              {known ? $t("Tu lago te espera con palabras nuevas.") : $t("Aprende inglés, una palabra a la vez")}
            </p>
            <button className="mt-5 w-[230px] py-4 rounded-[20px] text-[21px] font-black vf-rise"
              style={{ color: "#3A2400", background: "linear-gradient(160deg,#FFD268,#F5B83D 45%,#E39A1E)", boxShadow: "0 0 34px rgba(245,184,61,.45)", animationDelay: ".7s" }}>
              {$t("Jugar")}
            </button>
          </>
        )}
      </div>

      <p translate="no" className="absolute inset-x-0 text-center text-[15px] text-white/90 vf-rise" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 28px)", animationDelay: "1.1s" }}>
        <b className="font-extrabold">Salinas</b> Systems Works
      </p>
    </div>
  );
}
