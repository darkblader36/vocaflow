import React from "react";
import { X, Crown } from "lucide-react";

// Premium (demo: aún no cobra; solo activa el modo premium en este dispositivo).
export default function PaywallScreen({ onUpgrade, onClose }) {
  const features = [
    ["🗺️", "Capítulos 2, 3 y 4: más allá del lago", "26 regiones nuevas y 780 palabras más: viajes, animales, trabajo, escuela, salud, ciencia, verbos frasales, el mar y más"],
    ["📶", "Modo sin conexión completo", "Estudia donde sea"],
    ["📊", "Estadísticas avanzadas", "Sigue tu progreso con detalle"],
    ["🚫", "Cero anuncios, siempre", "La app nunca mostrará publicidad"],
  ];
  return (
    <div className="fixed inset-0 z-30 flex flex-col text-[#EAF2F7] max-w-sm mx-auto"
      style={{ background: "radial-gradient(120% 60% at 50% 0%, #3A3216 0%, #0D2131 55%, #0A1A27 100%)" }}>
      <div className="flex justify-end px-4 pt-4">
        <button onClick={onClose} aria-label="Cerrar" className="p-2 rounded-full bg-white/10"><X size={18} color="#C9D6E0" /></button>
      </div>
      <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-8">
        <div className="flex flex-col items-center text-center mt-2">
          <div className="w-16 h-16 rounded-[20px] flex items-center justify-center" style={{ background: "linear-gradient(135deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 36px rgba(245,184,61,.45)" }}>
            <Crown size={32} color="#3A2600" strokeWidth={2.4} />
          </div>
          <h2 className="text-[26px] font-extrabold mt-3">VocaFlow Premium</h2>
          <p className="text-sm text-[#9FB3C2]">Sigue la aventura más allá del lago</p>
        </div>
        <div className="rounded-[20px] bg-white/[.05] border border-white/10 p-4 flex flex-col gap-4">
          {features.map(([emoji, title, sub]) => (
            <div key={title} className="flex gap-3 items-start">
              <span className="text-xl">{emoji}</span>
              <div><p className="font-bold text-[15px]">{title}</p><p className="text-xs text-[#9FB3C2]">{sub}</p></div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 mt-auto">
          <button onClick={onUpgrade} className="h-14 rounded-[18px] text-[#3A2600] text-[16px] font-extrabold"
            style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.35)" }}>
            Prueba 7 días gratis
          </button>
          <p className="text-center text-xs text-[#9FB3C2]">Luego $49.99 al año o $6.99 al mes. Cancela cuando quieras.</p>
          <p className="text-center text-[11px] text-[#7F95A6]">Versión de prueba: aún no se cobra nada.</p>
        </div>
      </div>
    </div>
  );
}
