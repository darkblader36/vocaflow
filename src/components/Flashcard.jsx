import React, { useState, useEffect } from "react";
import { Volume2, ArrowRight } from "lucide-react";
import { speakWord, playPositive } from "../lib/audio";
import { themeFor } from "../lib/theme";

// Tarjeta sin botones de dificultad: solo "Mostrar traducción" y "Siguiente".
export default function Flashcard({ word, onNext }) {
  const [revealed, setRevealed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const theme = themeFor(word.cat);

  useEffect(() => { setRevealed(false); speakWord(word.en); }, [word.id]);

  const handleSpeak = () => { setSpeaking(true); speakWord(word.en); setTimeout(() => setSpeaking(false), 800); };
  const handleNext = () => { playPositive(); onNext(); };

  return (
    <div className="bg-white rounded-3xl shadow-md border border-stone-100 p-6 flex flex-col items-center gap-4">
      <span className={`text-[11px] font-bold tracking-widest ${theme.text} uppercase`}>{word.cat}</span>
      <h2 className="text-4xl font-bold text-slate-900 text-center" style={{ fontFamily: "Georgia, serif" }}>{word.en}</h2>

      <button onClick={handleSpeak} className={`rounded-full p-4 shadow-lg transition-transform active:scale-95 ${speaking ? "bg-amber-600" : "bg-amber-500"}`} aria-label="Escuchar pronunciación">
        <Volume2 size={26} className="text-white" />
      </button>

      <p className="text-sm text-slate-500">Se pronuncia: <span className="font-medium text-slate-700">"{word.phon}"</span></p>

      {revealed && (
        <div className="w-full pt-3 border-t border-stone-100 flex flex-col items-center gap-2 animate-[fadeIn_0.25s_ease]">
          <p className="text-xl font-semibold text-indigo-950 capitalize">{word.es}</p>
          <p className="text-sm text-slate-600 italic text-center">{word.exEn}</p>
          <p className="text-sm text-slate-400 text-center">{word.exEs}</p>
        </div>
      )}

      {!revealed ? (
        <button onClick={() => setRevealed(true)} className="w-full py-3 rounded-2xl bg-indigo-50 text-indigo-900 font-semibold mt-2">
          Mostrar traducción
        </button>
      ) : (
        <button onClick={handleNext} className="w-full py-3 rounded-2xl bg-indigo-950 text-white font-semibold mt-2 flex items-center justify-center gap-2">
          Siguiente <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
