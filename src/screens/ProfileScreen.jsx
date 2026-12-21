import React from "react";
import Axo from "../components/Axo";
import { ChevronRight } from "lucide-react";

export default function ProfileScreen({ store, onOpenPaywall, onResetProgress }) {
  const { isPremium } = store;
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Perfil</p>
      <div className="bg-white rounded-2xl border border-stone-100 p-4 flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-[#0D2131] flex items-center justify-center overflow-hidden"><Axo morph={store.axo.morph} acc={store.axo.acc} size={44} /></div>
        <div>
          <p className="font-semibold text-slate-900 text-sm">Tu cuenta</p>
          <p className="text-xs text-slate-500">{isPremium ? "Plan Premium" : "Plan Gratuito"}</p>
        </div>
      </div>
      {!isPremium && (
        <button onClick={onOpenPaywall} className="w-full py-3 rounded-2xl bg-amber-500 text-white font-semibold mb-4">Pasar a Premium</button>
      )}
      <div className="bg-white rounded-2xl border border-stone-100 divide-y divide-stone-100">
        {["Notificaciones", "Idioma de la app", "Sonido y voz", "Ayuda y soporte"].map((item) => (
          <div key={item} className="flex items-center justify-between p-4">
            <span className="text-sm text-slate-700">{item}</span>
            <ChevronRight size={15} className="text-slate-300" />
          </div>
        ))}
      </div>
      <button
        onClick={() => { if (window.confirm("¿Borrar todo tu progreso? Esta acción no se puede deshacer.")) onResetProgress(); }}
        className="w-full mt-6 py-3 rounded-2xl text-sm font-semibold text-rose-600 bg-white border border-stone-100"
      >
        Borrar progreso
      </button>
    </div>
  );
}
