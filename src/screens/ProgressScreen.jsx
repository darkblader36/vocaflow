import React from "react";
import { Flame, LayoutGrid, Trophy, Lock, Check } from "lucide-react";
import { WORDS, CERTIFICATES } from "../data/words";
import ShareCanvas from "../components/ShareCanvas";

export default function ProgressScreen({ store }) {
  const { cards, isPremium, streak } = store;
  const available = WORDS.filter((w) => isPremium || w.free);
  const mastered = available.filter((w) => cards[w.id].stage === "mastered").length;

  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Progreso</p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <Flame size={16} className="text-orange-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{streak}</p>
          <p className="text-[10px] text-slate-500">Racha</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <Check size={16} className="text-emerald-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{mastered}</p>
          <p className="text-[10px] text-slate-500">Dominadas</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <LayoutGrid size={16} className="text-indigo-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{available.length}</p>
          <p className="text-[10px] text-slate-500">Disponibles</p>
        </div>
      </div>

      <p className="font-bold text-slate-900 text-sm mb-3">Certificaciones</p>
      <div className="flex flex-col gap-3">
        {CERTIFICATES.map((n) => {
          const unlocked = mastered >= n;
          return (
            <details key={n} className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${unlocked ? "bg-amber-100" : "bg-stone-100"}`}>
                    {unlocked ? <Trophy size={16} className="text-amber-600" /> : <Lock size={14} className="text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{n} palabras dominadas</p>
                    <p className="text-[11px] text-slate-500">{unlocked ? "¡Desbloqueado!" : `Te faltan ${n - mastered}`}</p>
                  </div>
                </div>
              </summary>
              {unlocked && (
                <div className="px-4 pb-4">
                  <ShareCanvas big={`${n}`} title="Certificación de vocabulario" subtitle={`${n} palabras dominadas`} detail="¡Sigo aprendiendo inglés! 🎉" />
                </div>
              )}
            </details>
          );
        })}
      </div>
    </div>
  );
}
