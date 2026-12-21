import React from "react";
import { X } from "lucide-react";

export default function PaywallScreen({ onUpgrade, onClose }) {
  const features = [
    ["📚", "5 categorías premium más", "Números, Tiempo, Cuerpo, Trabajo y Verbos"],
    ["♾️", "Repasos y exámenes ilimitados", "Sin límite diario de tarjetas"],
    ["📶", "Modo offline completo", "Estudia sin conexión"],
    ["📊", "Estadísticas avanzadas", "Seguimiento detallado de tu progreso"],
    ["🚫", "Cero anuncios, siempre", "La app nunca mostrará publicidad"],
  ];
  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex justify-end px-4 pt-4"><button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button></div>
      <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6">
        <h2 className="text-2xl font-bold text-slate-900 text-center mt-2">Desbloquea tu inglés</h2>
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-4 flex flex-col gap-4">
          {features.map(([emoji, title, sub]) => (
            <div key={title} className="flex gap-3 items-start">
              <span className="text-xl">{emoji}</span>
              <div><p className="font-semibold text-slate-900 text-sm">{title}</p><p className="text-xs text-slate-500">{sub}</p></div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 mt-auto">
          <button onClick={onUpgrade} className="py-3 rounded-2xl bg-amber-500 text-white font-bold">Prueba 7 días gratis — luego $49.99/año</button>
          <button onClick={onUpgrade} className="text-xs text-slate-500 font-medium">Mensual — $6.99/mes</button>
        </div>
      </div>
    </div>
  );
}
