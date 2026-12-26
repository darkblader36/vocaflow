import React, { useEffect } from "react";
import { X } from "lucide-react";
import Axo from "./Axo";
import { FLAG } from "../lib/challenge";
import { sfx } from "../lib/sound";
import { daysBetween } from "../lib/dates";
import { $t, languageName, locale } from "../lib/i18n";

const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };

// Recordatorio en el lago: falta jugar el reto del día. Con la X no vuelve a salir hasta mañana.
export function DailyReminder({ store, onOpen, onClose }) {
  return (
    <div className="fixed top-0 left-0 right-0 max-w-sm mx-auto z-[25] px-3 pt-[max(10px,env(safe-area-inset-top))] vf-rise" data-testid="daily-reminder">
      <div className="flex items-center rounded-[20px] border border-[#F5B83D]/60 pl-2.5 py-1.5 shadow-2xl" style={{ background: "linear-gradient(160deg,#4A2E56,#1E1A3A)" }}>
        <button onClick={onOpen} className="flex-1 min-w-0 flex items-center gap-2.5 text-left">
          <Axo morph={store.axo.morph} acc={store.axo.acc} expr="wink" size={44} />
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-black text-white leading-tight">🌅 {$t("Reto del día")}</span>
            <span className="block text-[12.5px] text-[#D9D4F2] leading-tight mt-0.5">{$t("Aún no lo juegas. ¡Los 3 mejores ganan conchas!")}</span>
          </span>
          <span className="flex-none text-[12.5px] font-extrabold rounded-full px-3 py-1.5" style={GOLD}>{$t("Jugar")}</span>
        </button>
        <button onClick={onClose} data-testid="daily-reminder-x" aria-label={$t("Cerrar")} className="flex-none w-11 h-12 flex items-center justify-center"><X size={19} color="#C9D6E0" /></button>
      </div>
    </div>
  );
}

// Premio por quedar entre los 3 mejores de un día anterior.
export function DailyPrize({ store, prize, onClaim }) {
  useEffect(() => { const t = setTimeout(() => sfx("complete"), 250); return () => clearTimeout(t); }, []);
  const { day, t, rank, total, shells } = prize;
  const when = daysBetween(day, store.today) === 1 ? $t("Reto del día de ayer") : $t("Reto del día · {0}", new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { day: "numeric", month: "long" }));
  return (
    <div className="fixed inset-0 z-[46] flex items-center justify-center px-6 bg-black/70" data-testid="daily-prize">
      <div className="w-full max-w-[340px] rounded-[28px] border border-[#F5B83D]/60 px-5 pt-5 pb-5 flex flex-col items-center text-center text-[#EAF2F7] vf-pop" style={{ background: "radial-gradient(120% 70% at 50% 0%, #5A3A2A 0%, #2A1F3F 55%, #10202F 100%)" }}>
        <p className="text-[12.5px] font-extrabold text-[#FFE2A8]">🌅 {when} · {FLAG[t]} {languageName(t)}</p>
        <div className="relative mt-2">
          <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={138} full live />
          <span className="absolute -right-3 bottom-1 text-[54px] leading-none">{["🥇", "🥈", "🥉"][rank - 1]}</span>
        </div>
        <p className="text-[26px] font-black text-[#F5B83D] leading-tight mt-2">{[$t("¡Primer lugar!"), $t("¡Segundo lugar!"), $t("¡Tercer lugar!")][rank - 1]}</p>
        <p className="text-[14px] font-bold text-[#C9D6E0] mt-1">{total === 1 ? $t("Fuiste la única persona que jugó.") : $t("Entre {0} jugadores", total)}</p>
        <p className="text-[30px] font-black text-white mt-3 leading-none" data-testid="daily-prize-shells">🐚 +{shells}</p>
        <button data-nosfx onClick={() => { sfx("claim"); onClaim(); }} className="w-full mt-5 h-14 rounded-[18px] font-extrabold text-[17px]" style={GOLD}>{$t("Recibir conchas")}</button>
      </div>
    </div>
  );
}
