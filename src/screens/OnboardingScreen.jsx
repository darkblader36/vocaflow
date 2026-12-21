import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";
import Axo from "../components/Axo";
import { sfx } from "../lib/sound";

// Bienvenida para usuarios nuevos: objetivo, meta diaria y nombre de Axo.
export const GOALS = [
  { key: "viajar", emoji: "✈️", label: "Para viajar" },
  { key: "trabajo", emoji: "💼", label: "Para el trabajo" },
  { key: "escuela", emoji: "🎒", label: "Para la escuela" },
  { key: "conversar", emoji: "💬", label: "Para hablar con otras personas" },
  { key: "gusto", emoji: "✨", label: "Por gusto" },
];

export const DAILY_GOALS = [
  { n: 5, label: "Tranquilo", hint: "unos 3 min al día" },
  { n: 10, label: "Normal", hint: "unos 5 min al día" },
  { n: 15, label: "Intenso", hint: "unos 8 min al día" },
  { n: 20, label: "Máximo", hint: "unos 10 min al día" },
];

const STEPS = 5;
const BG = "radial-gradient(120% 70% at 50% 20%, #17405A 0%, #0D2131 60%, #08141E 100%)";

function Option({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left border transition-colors ${active ? "border-[#3FD0A8] bg-[#3FD0A8]/15" : "border-white/10 bg-white/[.04]"}`}>
      {children}
    </button>
  );
}

export default function OnboardingScreen({ store, onStart, onExplore }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(null);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [name, setName] = useState(store.axo.name);

  const next = () => { sfx("whoosh"); setStep((s) => s + 1); };
  const finish = (start) => {
    sfx("complete");
    store.finishOnboarding({ goal, dailyGoal, name });
    (start ? onStart : onExplore)();
  };
  const goalLabel = GOALS.find((g) => g.key === goal)?.label.toLowerCase();
  const displayName = name.trim() || "Axo";

  const bubble = [
    "¡Hola! Soy Axo, un ajolote del Gran Lago. Te voy a ayudar a aprender inglés, una palabra a la vez.",
    "¿Para qué quieres aprender inglés?",
    "¿Cuántas palabras quieres estudiar cada día?",
    "¿Cómo me quieres llamar?",
    `¡Listo! Aprenderemos ${dailyGoal} palabras al día${goal ? `, ${goalLabel}` : ""}. Empecemos por el Muelle de los Saludos.`,
  ][step];

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: BG }}>
      <div className="max-w-sm mx-auto min-h-full flex flex-col px-5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 h-10">
          {step > 0 && step < STEPS - 1 ? (
            <button onClick={() => setStep((s) => s - 1)} aria-label="Atrás" className="w-9 h-9 -ml-2 grid place-items-center rounded-full">
              <ChevronLeft size={24} color="#9FB3C2" />
            </button>
          ) : <span className="w-7" />}
          <div className="flex-1 flex gap-1.5">
            {Array.from({ length: STEPS }, (_, i) => (
              <i key={i} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: i <= step ? "#3FD0A8" : "rgba(255,255,255,.12)" }} />
            ))}
          </div>
          <span className="w-7" />
        </div>

        <div className="flex flex-col items-center mt-4" key={step}>
          <div className="vf-bob">
            <Axo morph={store.axo.morph} acc={store.axo.acc} expr={step === 0 || step === 4 ? "celebrate" : "happy"} size={step === 0 ? 170 : 120} />
          </div>
          <div className="relative mt-3 rounded-2xl bg-white/[.07] border border-white/10 px-4 py-3 text-[15px] leading-snug font-semibold text-white text-center vf-rise">
            {step === 3 ? <>¿Cómo me quieres llamar? <span className="text-[#9FB3C2] font-medium">(puedes cambiarlo después)</span></> : bubble}
          </div>
        </div>

        <div className="mt-5 flex-1 vf-rise" key={`b${step}`} style={{ animationDelay: ".1s" }}>
          {step === 0 && (
            <ul className="space-y-2.5 text-[14px] text-[#C9D6E0]">
              <li className="flex gap-3 items-center"><span className="text-xl">🃏</span> Cada palabra es una carta: escúchala, mira cómo se pronuncia y qué significa.</li>
              <li className="flex gap-3 items-center"><span className="text-xl">🗺️</span> Recorre el lago región por región y aprueba sus pruebas.</li>
              <li className="flex gap-3 items-center"><span className="text-xl">🔁</span> Repasa a tiempo para no olvidar lo aprendido.</li>
            </ul>
          )}

          {step === 1 && (
            <div className="space-y-2.5">
              {GOALS.map((g) => (
                <Option key={g.key} active={goal === g.key} onClick={() => setGoal(g.key)}>
                  <span className="text-2xl">{g.emoji}</span>
                  <span className="font-semibold text-white">{g.label}</span>
                </Option>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2.5">
              {DAILY_GOALS.map((d) => (
                <Option key={d.n} active={dailyGoal === d.n} onClick={() => setDailyGoal(d.n)}>
                  <span className="w-11 h-11 rounded-xl grid place-items-center text-lg font-black text-[#0B1C29]" style={{ background: dailyGoal === d.n ? "#3FD0A8" : "#C9D6E0" }}>{d.n}</span>
                  <span className="flex-1">
                    <span className="block font-semibold text-white">{d.n} palabras · {d.label}</span>
                    <span className="block text-[13px] text-[#9FB3C2]">{d.hint}</span>
                  </span>
                </Option>
              ))}
            </div>
          )}

          {step === 3 && (
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 14))} maxLength={14} autoComplete="off"
              className="w-full rounded-2xl bg-white/[.06] border border-white/15 px-4 py-4 text-center text-2xl font-bold text-white outline-none focus:border-[#3FD0A8]"
              placeholder="Axo" aria-label="Nombre de tu ajolote" />
          )}

          {step === 4 && (
            <div className="rounded-2xl bg-white/[.05] border border-white/10 p-4 space-y-2 text-[14px] text-[#C9D6E0]">
              <p>🎯 Meta diaria: <b className="text-white">{dailyGoal} palabras</b></p>
              {goal && <p>{GOALS.find((g) => g.key === goal).emoji} Objetivo: <b className="text-white">{GOALS.find((g) => g.key === goal).label}</b></p>}
              <p>🦎 Tu compañero: <b className="text-white">{displayName}</b></p>
              <p className="text-[13px] text-[#9FB3C2] pt-1">Puedes cambiar la meta diaria en Perfil → Ajustes.</p>
            </div>
          )}
        </div>

        <div className="pt-5 space-y-2.5">
          {step < 4 ? (
            <button onClick={next} disabled={step === 1 && !goal}
              className="w-full rounded-2xl py-4 font-bold text-[16px] text-[#0B1C29] bg-[#3FD0A8] disabled:opacity-40">
              {step === 0 ? "Empezar" : "Continuar"}
            </button>
          ) : (
            <>
              <button onClick={() => finish(true)} data-nosfx className="w-full rounded-2xl py-4 font-bold text-[16px] text-[#0B1C29] bg-[#3FD0A8]">
                Empezar mi primera lección
              </button>
              <button onClick={() => finish(false)} data-nosfx className="w-full rounded-2xl py-3 font-semibold text-[15px] text-[#C9D6E0]">
                Primero ver el lago
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
