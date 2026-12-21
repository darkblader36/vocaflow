import React from "react";
import { ChevronRight, ChevronLeft, Sparkles, Check } from "lucide-react";
import { CHUNK_SIZE, wordsInCategory } from "../data/words";
import { COLOR_MAP } from "../lib/theme";

export default function CategoryDetailScreen({ cat, store, onStudyChunk, onExam, onBack }) {
  const { cards } = store;
  const words = wordsInCategory(cat.key);
  const theme = COLOR_MAP[cat.color];
  const chunks = [];
  for (let i = 0; i < words.length; i += CHUNK_SIZE) chunks.push(words.slice(i, i + CHUNK_SIZE));
  const introducedTotal = words.filter((w) => cards[w.id].stage !== "new").length;
  const examUnlocked = introducedTotal === words.length;

  return (
    <div className="px-4 pt-5 pb-4">
      <button onClick={onBack} className="flex items-center gap-1 text-slate-500 text-sm mb-4"><ChevronLeft size={16} /> Categorías</button>
      <div className={`flex items-center gap-3 ${theme.bg} rounded-2xl p-4 mb-5 border border-stone-100`}>
        <span className="text-3xl">{cat.icon}</span>
        <div>
          <p className="font-bold text-slate-900">{cat.label}</p>
          <p className="text-xs text-slate-500">{words.length} palabras · {words.filter(w=>cards[w.id].stage==='mastered').length} dominadas</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-5">
        {chunks.map((chunk, i) => {
          const introduced = chunk.filter((w) => cards[w.id].stage !== "new").length;
          const done = introduced === chunk.length;
          return (
            <button key={i} onClick={() => onStudyChunk(chunk, `Lección ${i + 1} · ${cat.label}`)}
              className="flex items-center justify-between bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${done ? "bg-emerald-500 text-white" : `${theme.bg} ${theme.text}`}`}>
                  {done ? <Check size={14} /> : i + 1}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Lección {i + 1}</p>
                  <p className="text-[11px] text-slate-500">{chunk.length} palabras</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          );
        })}
      </div>

      <button onClick={() => examUnlocked && onExam(words, `Examen · ${cat.label}`)} disabled={!examUnlocked}
        className="w-full py-3.5 rounded-2xl bg-indigo-950 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-30">
        <Sparkles size={16} /> {examUnlocked ? "Examen de categoría" : "Completa las lecciones para desbloquear"}
      </button>
    </div>
  );
}
