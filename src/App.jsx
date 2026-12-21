import React, { useState } from "react";
import { Compass, RotateCcw, ScrollText, User } from "lucide-react";
import { useProgress } from "./hooks/useProgress";
import Axo from "./components/Axo";
import LakeMapScreen from "./screens/LakeMapScreen";
import RegionScreen from "./screens/RegionScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ProgressScreen from "./screens/ProgressScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LessonScreen from "./screens/LessonScreen";
import ExamScreen from "./screens/ExamScreen";
import PaywallScreen from "./screens/PaywallScreen";
import QuestsScreen from "./screens/QuestsScreen";
import AxoScreen from "./screens/AxoScreen";

const TABS = [
  { key: "lake", icon: Compass, label: "Lago" },
  { key: "review", icon: RotateCcw, label: "Repaso" },
  { key: "quests", icon: ScrollText, label: "Misiones" },
  { key: "axo", icon: null, label: "Axo" },
  { key: "profile", icon: User, label: "Perfil" },
];
// Pestañas con el diseño nuevo (fondo oscuro). Las demás aún usan el diseño anterior.
const DARK_TABS = ["lake", "quests", "axo"];
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";

export default function App() {
  const store = useProgress();
  const [tab, setTab] = useState("lake");
  const [overlay, setOverlay] = useState(null); // { type: 'lesson'|'exam'|'paywall'|'categoryDetail', ... }

  const openPaywall = () => setOverlay({ type: "paywall" });
  const openRegion = (region) => setOverlay({ type: "region", cat: region.cat });
  const studyChunk = (words, title) => setOverlay({ type: "lesson", words, title, back: overlay });
  const openExam = (region) =>
    setOverlay({ type: "exam", words: region.words.filter((w) => store.cards[w.id].stage !== "new"), title: `Prueba · ${region.name}`, catKey: region.cat, back: overlay });
  const closeOverlay = () => setOverlay(null);
  // Salir a medias (✕): vuelve a donde estaba (la región, si venía de ahí).
  const closeToPrevious = () => setOverlay(overlay?.back || null);
  // Terminar una lección o prueba: directo al mapa del lago.
  const finishToMap = () => { setOverlay(null); setTab("lake"); window.scrollTo(0, 0); };

  // "Jugar" en la misión principal: siguiente lección pendiente o, si ya no hay, la prueba de la región.
  const play = (region) => {
    const idx = region.chunks.findIndex((ch) => ch.some((w) => store.cards[w.id].stage === "new"));
    if (idx >= 0) studyChunk(region.chunks[idx], `Lección ${idx + 1} · ${region.name}`);
    else openExam(region);
  };

  const dark = DARK_TABS.includes(tab);

  return (
    <div className="min-h-screen pb-24" style={{ fontFamily: "'Inter', system-ui, sans-serif", background: dark ? DARK_BG : "#fafaf9" }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px);} to { opacity:1; transform:translateY(0);} }`}</style>

      <div className="max-w-sm mx-auto">
        {tab === "lake" && <LakeMapScreen store={store} onOpenRegion={openRegion} onPlay={play} onOpenPaywall={openPaywall} />}
        {tab === "review" && <ReviewScreen store={store} onStudy={studyChunk} />}
        {tab === "quests" && <QuestsScreen store={store} onPlay={play} />}
        {tab === "axo" && <AxoScreen store={store} />}
        {tab === "profile" && (
          <>
            <ProgressScreen store={store} />
            <ProfileScreen store={store} onOpenPaywall={openPaywall} onResetProgress={store.resetProgress} />
          </>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto border-t border-white/10 z-10" style={{ background: "rgba(8,22,33,.95)" }}>
        <div className="flex justify-around pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
          {TABS.map((t) => {
            const active = tab === t.key;
            const color = active ? "#3FD0A8" : "#7F95A6";
            return (
              <button key={t.key} onClick={() => { setTab(t.key); window.scrollTo(0, 0); }} className="relative flex flex-col items-center gap-1 px-2 py-1 w-16">
                {t.key === "quests" && store.quests.claimable > 0 && (
                  <i className="absolute top-0 right-3 w-[9px] h-[9px] rounded-full bg-[#FF8FAB] border-2 border-[#0B1C29]" />
                )}
                {t.icon ? (
                  <t.icon size={22} color={color} strokeWidth={active ? 2.4 : 2} />
                ) : (
                  <span className={`h-[22px] flex items-center ${active ? "" : "opacity-60"}`}>
                    <Axo morph={store.axo.morph} acc={store.axo.acc} size={28} />
                  </span>
                )}
                <span className="text-[10px] font-semibold" style={{ color }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {overlay?.type === "region" && (
        <RegionScreen cat={overlay.cat} store={store} onStudyChunk={studyChunk} onExam={openExam} onBack={closeOverlay} />
      )}
      {overlay?.type === "lesson" && (
        <LessonScreen words={overlay.words} title={overlay.title} store={store} onAdvanceWord={store.markCorrect} onComplete={store.completeLesson} onClose={closeToPrevious} onDone={finishToMap} />
      )}
      {overlay?.type === "exam" && (
        <ExamScreen title={overlay.title} catKey={overlay.catKey} candidates={overlay.words} store={store} onCorrect={store.markCorrect} onFail={store.markExamFailure}
          onFinish={(pct, correct) => overlay.catKey && store.recordExam(overlay.catKey, pct, correct)} onClose={closeToPrevious} onDone={finishToMap} />
      )}
      {overlay?.type === "paywall" && (
        <PaywallScreen onUpgrade={() => { store.setPremium(true); closeOverlay(); }} onClose={closeOverlay} />
      )}
    </div>
  );
}
