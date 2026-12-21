import React, { useState } from "react";
import { Check, X } from "lucide-react";
import Flashcard from "../components/Flashcard";

export default function LessonScreen({ words, title, onAdvanceWord, onFinish, onClose }) {
  const [queue, setQueue] = useState(words);
  const total = words.length;

  if (queue.length === 0) {
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-3 p-6">
        <Check size={56} className="text-emerald-500 bg-emerald-50 rounded-full p-3" />
        <h2 className="text-xl font-bold text-slate-900">¡Lección completada!</h2>
        <p className="text-sm text-slate-500 text-center">Sigue así para desbloquear el examen de esta categoría.</p>
        <button onClick={() => { onFinish(); onClose(); }} className="mt-3 px-6 py-3 rounded-2xl bg-indigo-950 text-white font-semibold">Continuar</button>
      </div>
    );
  }

  const progress = total > 0 ? ((total - queue.length) / total) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-semibold text-slate-900">{title}</span>
        <button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button>
      </div>
      <div className="h-1.5 bg-stone-200 mx-4 rounded-full overflow-hidden mb-4">
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 pb-6 overflow-y-auto">
        <div className="w-full max-w-sm">
          <Flashcard word={queue[0]} onNext={() => { onAdvanceWord(queue[0].id); setQueue((q) => q.slice(1)); }} />
        </div>
      </div>
    </div>
  );
}
