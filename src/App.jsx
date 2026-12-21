import React, { useState } from "react";
import { Home, LayoutGrid, RotateCcw, Trophy, User } from "lucide-react";
import { useProgress } from "./hooks/useProgress";
import HomeScreen from "./screens/HomeScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import CategoryDetailScreen from "./screens/CategoryDetailScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ProgressScreen from "./screens/ProgressScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LessonScreen from "./screens/LessonScreen";
import ExamScreen from "./screens/ExamScreen";
import PaywallScreen from "./screens/PaywallScreen";

const TABS = [
  { key: "home", icon: Home, label: "Inicio" },
  { key: "categories", icon: LayoutGrid, label: "Categorías" },
  { key: "review", icon: RotateCcw, label: "Repaso" },
  { key: "progress", icon: Trophy, label: "Progreso" },
  { key: "profile", icon: User, label: "Perfil" },
];

export default function App() {
  const store = useProgress();
  const [tab, setTab] = useState("home");
  const [overlay, setOverlay] = useState(null); // { type: 'lesson'|'exam'|'paywall'|'categoryDetail', ... }

  const openCategory = (cat, locked) => setOverlay(locked ? { type: "paywall" } : { type: "categoryDetail", cat });
  const openPaywall = () => setOverlay({ type: "paywall" });
  const studyChunk = (words, title) => setOverlay({ type: "lesson", words, title, back: overlay });
  const openExam = (words, title) =>
    setOverlay({ type: "exam", words: words.filter((w) => store.cards[w.id].stage !== "new"), title, back: overlay });
  const closeOverlay = () => setOverlay(null);
  // Al cerrar una lección o examen, vuelve a la categoría de la que vino (si la hay).
  const closeToPrevious = () => setOverlay(overlay?.back || null);

  return (
    <div className="min-h-screen bg-stone-50 pb-20" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px);} to { opacity:1; transform:translateY(0);} }`}</style>

      <div className="max-w-sm mx-auto">
        {tab === "home" && <HomeScreen store={store} onOpenCategory={openCategory} onOpenPaywall={openPaywall} onSeeAll={() => setTab("categories")} />}
        {tab === "categories" && <CategoriesScreen store={store} onOpenCategory={openCategory} onOpenPaywall={openPaywall} />}
        {tab === "review" && <ReviewScreen store={store} onStudy={studyChunk} />}
        {tab === "progress" && <ProgressScreen store={store} />}
        {tab === "profile" && <ProfileScreen store={store} onOpenPaywall={openPaywall} onResetProgress={store.resetProgress} />}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 max-w-sm mx-auto">
        <div className="flex justify-around py-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)} className="flex flex-col items-center gap-1 px-2 py-1">
                <Icon size={20} className={active ? "text-emerald-600" : "text-slate-400"} />
                <span className={`text-[10px] font-medium ${active ? "text-emerald-600" : "text-slate-400"}`}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {overlay?.type === "categoryDetail" && (
        <div className="fixed inset-0 bg-stone-50 z-20 overflow-y-auto max-w-sm mx-auto">
          <CategoryDetailScreen cat={overlay.cat} store={store} onStudyChunk={studyChunk} onExam={openExam} onBack={closeOverlay} />
        </div>
      )}
      {overlay?.type === "lesson" && (
        <LessonScreen words={overlay.words} title={overlay.title} onAdvanceWord={store.markCorrect} onFinish={() => {}} onClose={closeToPrevious} />
      )}
      {overlay?.type === "exam" && (
        <ExamScreen title={overlay.title} candidates={overlay.words} onCorrect={store.markCorrect} onFail={store.markExamFailure} onClose={closeToPrevious} />
      )}
      {overlay?.type === "paywall" && (
        <PaywallScreen onUpgrade={() => { store.setPremium(true); closeOverlay(); }} onClose={closeOverlay} />
      )}
    </div>
  );
}
