import React, { useEffect, useState } from "react";
import { Sparkles, ArrowRight, X } from "lucide-react";
import { playPositive, playNegative } from "../lib/audio";
import ShareCanvas from "../components/ShareCanvas";

export default function ExamScreen({ title, candidates, onCorrect, onFail, onFinish, onClose }) {
  const [questions] = useState(() => [...candidates].sort(() => Math.random() - 0.5));
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Avisa el resultado una sola vez al terminar.
  useEffect(() => {
    if (finished && onFinish) onFinish(Math.round((correctCount / questions.length) * 100));
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-3 p-6">
        <p className="text-slate-600 text-center">Todavía no hay suficientes palabras estudiadas aquí. ¡Completa una lección primero!</p>
        <button onClick={onClose} className="px-6 py-3 rounded-2xl bg-indigo-950 text-white font-semibold">Volver</button>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-4 p-6 overflow-y-auto">
        <Sparkles size={48} className={pct >= 70 ? "text-amber-500" : "text-orange-400"} />
        <h2 className="text-3xl font-bold text-slate-900">{pct}%</h2>
        <p className="text-sm text-slate-500">{correctCount} de {questions.length} correctas — {title}</p>
        <ShareCanvas big={`${pct}%`} title={title} subtitle={`${correctCount} de ${questions.length} correctas`} />
        <button onClick={onClose} className="mt-2 px-6 py-3 rounded-2xl bg-white border border-stone-200 text-slate-700 font-semibold">Volver al inicio</button>
      </div>
    );
  }

  const word = questions[idx];
  const isCorrect = answer.trim().toLowerCase() === word.en.toLowerCase();

  const submit = () => {
    if (isCorrect) { setCorrectCount((c) => c + 1); onCorrect(word.id); playPositive(); }
    else { onFail(word.id); playNegative(); }
    setShowResult(true);
  };
  const next = () => {
    setAnswer(""); setShowResult(false);
    if (idx + 1 < questions.length) setIdx((i) => i + 1); else setFinished(true);
  };

  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-semibold text-slate-900">{title}</span>
        <button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4">
        <span className="text-xs text-slate-400">Pregunta {idx + 1} de {questions.length}</span>
        <p className="text-lg font-semibold text-slate-900 text-center">¿Cómo se dice "{word.es}" en inglés?</p>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={showResult}
          placeholder="Escribe la palabra en inglés"
          className="w-full max-w-xs border border-stone-300 rounded-xl px-4 py-3 text-center focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        {showResult && (
          <p className={`text-sm font-semibold ${isCorrect ? "text-emerald-600" : "text-rose-600"}`}>
            {isCorrect ? "¡Correcto!" : `La respuesta correcta era: ${word.en}`}
          </p>
        )}
        <button onClick={showResult ? next : submit} disabled={!showResult && answer.trim() === ""}
          className="w-full max-w-xs py-3 rounded-2xl bg-indigo-950 text-white font-semibold disabled:opacity-40 flex items-center justify-center gap-2">
          {showResult ? "Siguiente" : "Comprobar"} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
