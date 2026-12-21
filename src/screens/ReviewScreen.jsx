import React from "react";
import { Check, ArrowRight } from "lucide-react";
import { WORDS } from "../data/words";
import { isDue } from "../lib/srs";

export default function ReviewScreen({ store, onStudy }) {
  const { cards, isPremium } = store;
  const due = WORDS.filter((w) => (isPremium || w.free) && isDue(cards[w.id]));
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-1">Repaso</p>
      <p className="text-xs text-slate-500 mb-5">Palabras de todas tus categorías que ya toca reforzar.</p>
      {due.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-100 p-8 text-center">
          <Check size={32} className="text-emerald-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">¡Estás al día!</p>
          <p className="text-xs text-slate-500 mt-1">Vuelve más tarde o estudia una categoría nueva.</p>
        </div>
      ) : (
        <button onClick={() => onStudy(due.slice(0, 15), "Repaso general")} className="w-full py-4 rounded-2xl bg-indigo-950 text-white font-semibold flex items-center justify-center gap-2">
          Repasar {Math.min(due.length, 15)} palabras <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
