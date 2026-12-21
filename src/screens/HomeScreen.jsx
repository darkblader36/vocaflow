import React, { useMemo } from "react";
import { Volume2, Flame, Bell, ChevronRight, Crown } from "lucide-react";
import { CATEGORIES, CHUNK_SIZE, wordsInCategory } from "../data/words";
import { speakWord } from "../lib/audio";
import { COLOR_MAP } from "../lib/theme";
import ProgressBar from "../components/ProgressBar";
import CategoryCard from "../components/CategoryCard";

export default function HomeScreen({ store, onOpenCategory, onOpenPaywall, onSeeAll }) {
  const { cards, isPremium, streak, todayCount, dailyGoal, wordOfDay } = store;

  const inProgressCat = useMemo(() => {
    for (const cat of CATEGORIES) {
      const words = wordsInCategory(cat.key);
      if (!isPremium && words.some((w) => !w.free)) continue;
      const introduced = words.filter((w) => cards[w.id].stage !== "new").length;
      if (introduced < words.length) return cat;
    }
    return CATEGORIES[0];
  }, [cards, isPremium]);

  const catWords = wordsInCategory(inProgressCat.key);
  const chunks = Math.ceil(catWords.length / CHUNK_SIZE);
  const introducedCount = catWords.filter((w) => cards[w.id].stage !== "new").length;
  const currentLesson = Math.min(chunks, Math.floor(introducedCount / CHUNK_SIZE) + 1);
  const lessonPct = Math.round((introducedCount / catWords.length) * 100);
  const theme = COLOR_MAP[inProgressCat.color];

  return (
    <div className="px-4 pt-5 pb-4">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-teal-100 flex items-center justify-center text-xl">🦜</div>
          <div>
            <p className="font-bold text-slate-900 text-base">¡Hola de nuevo! 👋</p>
            <p className="text-xs text-slate-500">Sigue aprendiendo cada día</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-orange-50 px-2.5 py-1.5 rounded-full">
            <Flame size={15} className="text-orange-500" />
            <span className="text-xs font-bold text-orange-700">{streak}</span>
          </div>
          <button className="p-2 rounded-full bg-white border border-stone-100 shadow-sm"><Bell size={16} className="text-slate-500" /></button>
        </div>
      </div>

      <button onClick={() => onOpenCategory(inProgressCat, false)} className={`w-full text-left ${theme.bg} rounded-3xl p-5 mb-4 border border-stone-100`}>
        <p className={`text-xs font-bold ${theme.text} mb-1`}>Continúa aprendiendo</p>
        <p className="text-lg font-bold text-slate-900 mb-2">{inProgressCat.label}</p>
        <p className="text-xs text-slate-500 mb-2">Lección {currentLesson} de {chunks}</p>
        <ProgressBar pct={lessonPct} colorClass={theme.bar} />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-slate-500">{lessonPct}%</span>
          <span className={`flex items-center gap-1 ${theme.solid} text-white text-xs font-bold px-4 py-2 rounded-xl`}>
            Continuar lección <ChevronRight size={14} />
          </span>
        </div>
      </button>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-purple-50 rounded-2xl p-4 border border-stone-100">
          <p className="text-[11px] font-bold text-purple-700 mb-1">Palabra del día</p>
          <p className="text-lg font-bold text-slate-900">{wordOfDay.en}</p>
          <button onClick={() => speakWord(wordOfDay.en)} className="flex items-center gap-1 text-purple-600 text-xs mt-1">
            <Volume2 size={12} /> {wordOfDay.phon}
          </button>
          <p className="text-xs text-slate-500 mt-1">{wordOfDay.es}</p>
        </div>
        <div className="bg-amber-50 rounded-2xl p-4 border border-stone-100">
          <p className="text-[11px] font-bold text-amber-700 mb-1">Meta diaria</p>
          <p className="text-lg font-bold text-slate-900">{Math.min(todayCount, dailyGoal)} / {dailyGoal}</p>
          <p className="text-xs text-slate-500 mb-2">palabras aprendidas</p>
          <ProgressBar pct={(Math.min(todayCount, dailyGoal) / dailyGoal) * 100} colorClass="bg-amber-500" trackClass="bg-amber-100" />
        </div>
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="font-bold text-slate-900 text-sm">Categorías</p>
        <button onClick={onSeeAll} className="text-xs font-semibold text-emerald-600">Ver todas</button>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {CATEGORIES.slice(0, 6).map((cat) => (
          <CategoryCard key={cat.key} cat={cat} words={wordsInCategory(cat.key)} cards={cards} isPremium={isPremium}
            onOpen={(c, locked) => (locked ? onOpenPaywall() : onOpenCategory(c, false))} />
        ))}
      </div>

      {!isPremium && (
        <button onClick={onOpenPaywall} className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md">
          <div className="text-left">
            <p className="font-bold text-sm flex items-center gap-1"><Crown size={15} /> Desbloquea 5+ categorías premium</p>
            <p className="text-xs opacity-90">Más de 50 palabras adicionales</p>
          </div>
          <span className="bg-white/25 text-xs font-bold px-3 py-2 rounded-xl">Ver Premium</span>
        </button>
      )}
    </div>
  );
}
