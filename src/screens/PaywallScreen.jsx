import React, { useState } from "react";
import { regionPrices, TRIAL_DAYS } from "../lib/pricing";
import { PREMIUM_SUMMARY as P } from "../data/regions";
import { X, Crown } from "lucide-react";
import { track } from "../lib/track";
import { $t } from "../lib/i18n";

// Premium (demo: aún no cobra; solo activa el modo premium en este dispositivo).
export default function PaywallScreen({ onUpgrade, onClose }) {
  const prices = regionPrices();
  const [plan, setPlan] = useState("yearly");
  const features = [
    ["🗺️", $t("Capítulos {0} a {1}: más allá del lago", P.firstChapter, P.lastChapter), $t("{0} regiones nuevas y {1} palabras más: viajes, animales, trabajo, escuela, salud, el mar, la granja, el clima, verbos en pasado y más", P.regions, P.words)],
    ["📶", $t("Modo sin conexión completo"), $t("Estudia donde sea")],
    ["📊", $t("Estadísticas avanzadas"), $t("Sigue tu progreso con detalle")],
    ["🚫", $t("Sin anuncios que interrumpan"), $t("Nunca verás publicidad a la fuerza")],
  ];
  return (
    <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto"
      style={{ background: "radial-gradient(120% 60% at 50% 0%, #3A3216 0%, #0D2131 55%, #0A1A27 100%)" }}>
      <div className="flex justify-end px-4 pt-4">
        <button onClick={onClose} aria-label={$t("Cerrar")} className="p-2 rounded-full bg-white/10"><X size={18} color="#C9D6E0" /></button>
      </div>
      <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-8">
        <div className="flex flex-col items-center text-center mt-2">
          <div className="w-16 h-16 rounded-[20px] flex items-center justify-center" style={{ background: "linear-gradient(135deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 36px rgba(245,184,61,.45)" }}>
            <Crown size={32} color="#3A2600" strokeWidth={2.4} />
          </div>
          <h2 className="text-[26px] font-extrabold mt-3">VocaFlow Premium</h2>
          <p className="text-sm text-[#9FB3C2]">{$t("Sigue la aventura más allá del lago")}</p>
        </div>
        <div className="rounded-[20px] bg-white/[.05] border border-white/10 p-4 flex flex-col gap-4">
          {features.map(([emoji, title, sub]) => (
            <div key={title} className="flex gap-3 items-start">
              <span className="text-xl">{emoji}</span>
              <div><p className="font-bold text-[15px]">{title}</p><p className="text-xs text-[#9FB3C2]">{sub}</p></div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {[
            ["yearly", $t("Anual"), prices.yearly, $t("{0} al mes", prices.yearlyPerMonth), $t("Ahorra 2 meses")],
            ["monthly", $t("Mensual"), prices.monthly, $t("al mes"), null],
          ].map(([id, name, price, sub, badge]) => (
            <button key={id} onClick={() => setPlan(id)} aria-pressed={plan === id}
              className="relative flex items-center gap-3 rounded-[18px] px-4 py-3 border-[1.5px] text-left"
              style={{ borderColor: plan === id ? "#F5B83D" : "rgba(255,255,255,.15)", background: plan === id ? "rgba(245,184,61,.1)" : "rgba(255,255,255,.04)" }}>
              <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-none" style={{ borderColor: plan === id ? "#F5B83D" : "rgba(255,255,255,.3)" }}>
                {plan === id && <span className="w-2.5 h-2.5 rounded-full bg-[#F5B83D]" />}
              </span>
              <span className="flex-1">
                <span className="block font-extrabold">{name}</span>
                <span className="block text-xs text-[#9FB3C2]">{sub}</span>
              </span>
              <span className="font-extrabold text-[17px]">{price}</span>
              {badge && <span className="absolute -top-2.5 right-3 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#3FD0A8] text-[#08322A]">{badge}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 mt-auto">
          <button onClick={() => { track("premium_tap", plan); onUpgrade(); }} className="h-14 rounded-[18px] text-[#3A2600] text-[16px] font-extrabold"
            style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.35)" }}>
            {$t("Prueba {0} días gratis", TRIAL_DAYS)}
          </button>
          <p className="text-center text-xs text-[#9FB3C2]">{$t("Luego {0}. Cancela cuando quieras.", plan === "yearly" ? $t("{0} al año", prices.yearly) : $t("{0} al mes", prices.monthly))}</p>
          <p className="text-center text-[11px] text-[#7F95A6]">{$t("Versión de prueba: aún no se cobra nada.")}</p>
        </div>
      </div>
    </div>
  );
}
