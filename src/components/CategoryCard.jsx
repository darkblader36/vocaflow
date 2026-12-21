import React from "react";
import { Lock } from "lucide-react";
import { COLOR_MAP } from "../lib/theme";
import ProgressBar from "../components/ProgressBar";

export default function CategoryCard({ cat, words, cards, isPremium, onOpen, compact }) {
  const theme = COLOR_MAP[cat.color];
  const locked = !isPremium && words.some((w) => !w.free);
  const mastered = words.filter((w) => cards[w.id].stage === "mastered").length;
  const pct = Math.round((mastered / words.length) * 100);

  return (
    <button onClick={() => onOpen(cat, locked)} className={`text-left rounded-2xl p-4 ${theme.bg} border border-stone-100 shadow-sm flex flex-col gap-2 relative`}>
      {locked && <Lock size={14} className="absolute top-3 right-3 text-slate-400" />}
      <span className="text-2xl">{cat.icon}</span>
      <p className="font-bold text-slate-900 text-sm leading-tight">{cat.label}</p>
      {locked ? (
        <p className={`text-xs font-semibold ${theme.text}`}>Premium</p>
      ) : (
        <>
          <p className="text-[11px] text-slate-500">{words.length} palabras</p>
          {!compact && <ProgressBar pct={pct} colorClass={theme.bar} />}
          {!compact && <p className="text-[11px] text-slate-500">{pct}%</p>}
        </>
      )}
    </button>
  );
}
