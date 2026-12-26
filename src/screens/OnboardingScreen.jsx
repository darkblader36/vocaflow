import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";
import Axo from "../components/Axo";
import { sfx } from "../lib/sound";
import LangPicker from "../components/LangPicker";
import { playerId, cleanAxoName } from "../lib/player";
import Tag from "../components/Tag";
import { $t } from "../lib/i18n";

// Bienvenida para usuarios nuevos: objetivo, meta diaria y nombre de Axo.
export const GOALS = [
  { key: "viajar", emoji: "✈️", label: $t("Para viajar") },
  { key: "trabajo", emoji: "💼", label: $t("Para el trabajo") },
  { key: "escuela", emoji: "🎒", label: $t("Para la escuela") },
  { key: "conversar", emoji: "💬", label: $t("Para hablar con otras personas") },
  { key: "gusto", emoji: "✨", label: $t("Por gusto") },
];

export const DAILY_GOALS = [
  { n: 5, label: $t("Tranquilo"), hint: $t("unos 3 min al día") },
  { n: 10, label: $t("Normal"), hint: $t("unos 5 min al día") },
  { n: 15, label: $t("Intenso"), hint: $t("unos 8 min al día") },
  { n: 20, label: $t("Máximo"), hint: $t("unos 10 min al día") },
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

export default function OnboardingScreen({ store, onStart, onExplore, onLogin }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(null);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [name, setName] = useState(store.axo.name);

  // Quien ya usa la app en otro idioma conserva su nombre: no se le vuelve a preguntar.
  const [skipName] = useState(store.named);
  const next = () => { sfx("whoosh"); setStep((s) => (s === 2 && skipName ? 4 : s + 1)); };
  const finish = (start) => {
    sfx("complete");
    store.finishOnboarding({ goal, dailyGoal, name });
    (start ? onStart : onExplore)();
  };
  const goalText = GOALS.find((g) => g.key === goal)?.label || "";
  const goalLabel = goalText.charAt(0).toLowerCase() + goalText.slice(1); // solo la primera letra: en alemán los sustantivos van con mayúscula
  const displayName = name.trim() || "Axo";

  const bubble = [
    $t("¡Hola! Soy Axo, un ajolote del Gran Lago. Te voy a ayudar a aprender inglés, una palabra a la vez."),
    $t("¿Para qué quieres aprender inglés?"),
    $t("¿Cuántas palabras quieres estudiar cada día?"),
    $t("¿Cómo me quieres llamar?"),
    $t("¡Listo! Aprenderemos {0} palabras al día{1}. Empecemos por el Muelle de los Saludos.", dailyGoal, goal ? $t(", {0}", goalLabel) : ""),
  ][step];

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: BG }}>
      <div className="max-w-sm mx-auto min-h-full flex flex-col px-5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 h-10">
          {step > 0 && step < STEPS - 1 ? (
            <button onClick={() => setStep((s) => s - 1)} aria-label={$t("Atrás")} className="w-9 h-9 -ml-2 grid place-items-center rounded-full">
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
            <Axo morph={store.axo.morph} acc={store.axo.acc} expr={step === 0 || step === 4 ? "celebrate" : "happy"} size={step === 0 ? 170 : 120} full live />
          </div>
          <div className="relative mt-3 rounded-2xl bg-white/[.07] border border-white/10 px-4 py-3 text-[15px] leading-snug font-semibold text-white text-center vf-rise">
            {step === 3 ? <>{$t("¿Cómo me quieres llamar?")} <span className="text-[#9FB3C2] font-medium">{$t("(puedes cambiarlo después)")}</span></> : bubble}
          </div>
        </div>

        <div className="mt-5 flex-1 vf-rise" key={`b${step}`} style={{ animationDelay: ".1s" }}>
          {step === 0 && (
            <>
            <LangPicker className="mb-4" />
            <ul className="space-y-2.5 text-[14px] text-[#C9D6E0]">
              <li className="flex gap-3 items-center"><span className="text-xl">🃏</span> {$t("Cada palabra es una carta: escúchala, mira cómo se pronuncia y qué significa.")}</li>
              <li className="flex gap-3 items-center"><span className="text-xl">🗺️</span> {$t("Recorre el lago región por región y aprueba sus pruebas.")}</li>
              <li className="flex gap-3 items-center"><span className="text-xl">🔁</span> {$t("Repasa a tiempo para no olvidar lo aprendido.")}</li>
            </ul>
            </>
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
                    <span className="block font-semibold text-white">{$t("{0} palabras · {1}", d.n, d.label)}</span>
                    <span className="block text-[13px] text-[#9FB3C2]">{d.hint}</span>
                  </span>
                </Option>
              ))}
            </div>
          )}

          {step === 3 && (
            <>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 14))} maxLength={14} autoComplete="off"
              className="w-full rounded-2xl bg-white/[.06] border border-white/15 px-4 py-4 text-center text-2xl font-bold text-white outline-none focus:border-[#3FD0A8]"
              placeholder="Axo" aria-label={$t("Nombre de tu ajolote")} />
            <p className="text-center text-[17px] font-extrabold text-white mt-3">{cleanAxoName(name) || "Axo"}<Tag u={playerId()} /></p>
            </>
          )}

          {step === 4 && (
            <div className="rounded-2xl bg-white/[.05] border border-white/10 p-4 space-y-2 text-[14px] text-[#C9D6E0]">
              <p>{$t("🎯 Meta diaria:")} <b className="text-white">{$t("{0} palabras", dailyGoal)}</b></p>
              {goal && <p>{$t("{0} Objetivo:", GOALS.find((g) => g.key === goal).emoji)} <b className="text-white">{GOALS.find((g) => g.key === goal).label}</b></p>}
              <p>{$t("🦎 Tu compañero:")} <b className="text-white">{displayName}</b></p>
              <p className="text-[13px] text-[#9FB3C2] pt-1">{$t("Puedes cambiar la meta diaria en Perfil → Ajustes.")}</p>
            </div>
          )}
        </div>

        <div className="pt-5 space-y-2.5">
          {step < 4 ? (
            <>
            <button onClick={next} disabled={step === 1 && !goal}
              className="w-full rounded-2xl py-4 font-bold text-[16px] text-[#0B1C29] bg-[#3FD0A8] disabled:opacity-40">
              {step === 0 ? $t("Empezar") : $t("Continuar")}
            </button>
            {step === 0 && onLogin && <button onClick={onLogin} className="w-full py-2 text-[14px] font-bold text-[#6CC4FF]">{$t("¿Ya guardaste en otro celular? Entra aquí")}</button>}
            </>
          ) : (
            <>
              <button onClick={() => finish(true)} data-nosfx className="w-full rounded-2xl py-4 font-bold text-[16px] text-[#0B1C29] bg-[#3FD0A8]">
                {$t("Empezar mi primera lección")}
              </button>
              <button onClick={() => finish(false)} data-nosfx className="w-full rounded-2xl py-3 font-semibold text-[15px] text-[#C9D6E0]">
                {$t("Primero ver el lago")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
