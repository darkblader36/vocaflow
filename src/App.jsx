import GrammarTip from "./components/GrammarTip";
import { TIPS } from "./data/tips";
import React, { useEffect, useRef, useState } from "react";
import { Compass, RotateCcw, ScrollText, User } from "lucide-react";
import { useProgress } from "./hooks/useProgress";
import Axo from "./components/Axo";
import LakeMapScreen from "./screens/LakeMapScreen";
import RegionScreen from "./screens/RegionScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LessonScreen from "./screens/LessonScreen";
import ExamScreen from "./screens/ExamScreen";
import BossExamScreen from "./screens/BossExamScreen";
import PaywallScreen from "./screens/PaywallScreen";
import QuestsScreen from "./screens/QuestsScreen";
import AxoScreen from "./screens/AxoScreen";
import OnboardingScreen from "./screens/OnboardingScreen";
import Splash from "./components/Splash";
import ChallengeScreen from "./screens/ChallengeScreen";
import { readChallengeFromUrl, newSeed, pickWords, isExpired } from "./lib/challenge";
import ChallengesScreen from "./screens/ChallengesScreen";
import { cloudEnabled, cloudMyChallenges } from "./lib/cloud";
import { cleanPlayerData } from "./lib/challenge";
import { regionStates } from "./data/regions";
import { unlockAudio, preloadSfx, sfx } from "./lib/sound";
import { playMusic, resumeMusic } from "./lib/music";

const TABS = [
  { key: "lake", icon: Compass, label: "Lago" },
  { key: "review", icon: RotateCcw, label: "Repaso" },
  { key: "quests", icon: ScrollText, label: "Misiones" },
  { key: "axo", icon: null, label: "Axo" },
  { key: "profile", icon: User, label: "Perfil" },
];
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";

export default function App() {
  const store = useProgress();
  const [tab, setTab] = useState("lake");
  const [overlay, setOverlay] = useState(null); // { type: 'region'|'lesson'|'exam'|'paywall', ... }
  const [splash, setSplash] = useState(true);
  // Reto por enlace: se lee una sola vez al abrir la app (?reto=...).
  const [challenge, setChallenge] = useState(null);
  useEffect(() => {
    const c = readChallengeFromUrl();
    if (!c) return;
    const key = String(c.seed);
    if (c.vs) {
      // Respuesta de un amigo a mi reto. Se muestra aunque este navegador no tenga guardado el reto
      // (p. ej. en iPhone el enlace abre Safari y la app de la pantalla de inicio guarda aparte).
      const played = store.challenges.played[key];
      const rivalKey = c.vs.n.trim().toLowerCase();
      const known = store.rivals[rivalKey] || { w: 0, l: 0, t: 0 };
      const diff = c.from.p - c.vs.p;
      const rec = c.h ? { w: c.h[0], l: c.h[1], t: c.h[2] }
        : played?.them ? known // ya la había visto: no se cuenta dos veces
        : { w: known.w + (diff > 0 ? 1 : 0), l: known.l + (diff < 0 ? 1 : 0), t: known.t + (diff === 0 ? 1 : 0) };
      store.setRivalRecord(c.vs.n, rec, { m: c.vs.m, a: c.vs.a, seed: c.seed });
      store.saveChallengeReply(c.seed, c.vs);
      setChallenge({ mode: "reply", seed: c.seed, words: c.words, rival: c.vs, me: played?.me || c.from, rec, x: c.x });
    } else if (store.challenges.sent[key]) setChallenge({ mode: "create", seed: c.seed, words: c.words }); // abrió su propio enlace
    else if (!store.challenges.played[key] && isExpired(c.at)) setChallenge({ mode: "expired", seed: c.seed, words: c.words, rival: c.from, h: c.h });
    else setChallenge({ mode: "incoming", seed: c.seed, words: c.words, rival: c.from, h: c.h, x: c.x, i: c.i });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Resultados de retos que llegaron solos por el servidor (al abrir la app y al abrir "Mis retos").
  const syncCloud = () => {
    if (!cloudEnabled()) return;
    cloudMyChallenges().then((rows) => {
      (rows || []).forEach((row) => {
        if (!row.mine || !Array.isArray(row.results)) return;
        const other = row.results.find((r) => !r.player_is_me);
        const them = other && cleanPlayerData(other.result);
        if (them) store.receiveCloudReply(row.seed, them);
      });
    });
  };
  useEffect(() => { syncCloud(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const startChallenge = (words, fromList = false) => setChallenge({ mode: "create", seed: newSeed(), words: pickWords(store, words), fromList });
  const [listOpen, setListOpen] = useState(false); // pantalla "Mis retos"
  const freshResults = Object.values(store.challenges.played).filter((p) => p.fresh && p.them).length;

  // Audio: se activa con el primer toque (requisito de iPhone). Cada botón suena al tocarlo.
  useEffect(() => {
    preloadSfx(); // se descargan durante la pantalla de carga
    const unlock = () => { if (unlockAudio()) resumeMusic(); };
    const onDown = (e) => {
      unlock();
      const el = e.target.closest?.("button, a, summary, [role=button]");
      if (el && !el.disabled && !el.closest("[data-nosfx]")) sfx("tap");
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("touchend", unlock, true);
    document.addEventListener("click", unlock, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("touchend", unlock, true);
      document.removeEventListener("click", unlock, true);
    };
  }, []);

  // Música: aventura en el lago y menús; otra pista al entrar a una lección o prueba.
  const inStage = overlay?.type === "lesson" || overlay?.type === "exam" || overlay?.type === "boss" || !!challenge;
  useEffect(() => { playMusic(inStage ? "lesson" : "lake"); }, [inStage]);

  // Fanfarria al subir de nivel.
  const lastLevel = useRef(store.level.level);
  useEffect(() => {
    if (store.level.level > lastLevel.current) setTimeout(() => sfx("levelup"), 900);
    lastLevel.current = store.level.level;
  }, [store.level.level]);

  const openPaywall = () => setOverlay({ type: "paywall" });
  const openRegion = (region) => { sfx("whoosh"); setOverlay({ type: "region", cat: region.cat }); };
  const studyChunk = (words, title) => setOverlay({ type: "lesson", words, title, back: overlay });
  // Lección de una región: si la región tiene tip de gramática sin ver (desde el capítulo 5), primero el tip.
  const studyRegionChunk = (words, title) => {
    const cat = words[0]?.cat;
    const lesson = { type: "lesson", words, title, back: overlay };
    if (TIPS[cat] && !store.seenTips.includes(cat)) setOverlay({ type: "tip", cat, then: lesson, back: overlay });
    else setOverlay(lesson);
  };
  const openTip = (cat) => setOverlay({ type: "tip", cat, then: overlay, back: overlay, review: true });
  const openExam = (region) =>
    setOverlay({ type: "exam", words: region.words.filter((w) => store.cards[w.id].stage !== "new"), title: `Prueba · ${region.name}`, catKey: region.cat, back: overlay });
  const closeOverlay = () => setOverlay(null);
  // Salir a medias (✕): vuelve a donde estaba (la región, si venía de ahí).
  const closeToPrevious = () => setOverlay(overlay?.back || null);
  // Terminar una lección o prueba: directo al mapa del lago.
  // Terminar: al mapa, centrado en lo que toca ahora.
  const finishToMap = () => {
    setOverlay(null); setTab("lake"); window.scrollTo(0, 0);
    setTimeout(() => document.querySelector("[data-current]")?.scrollIntoView({ block: "center" }), 60);
  };

  const openBoss = (chapterId) => { sfx("whoosh"); setOverlay({ type: "boss", chapterId }); };
  const goReview = () => { setOverlay(null); setTab("review"); window.scrollTo(0, 0); };

  // "Jugar" en la misión principal: siguiente lección pendiente o, si ya no hay, la prueba de la región.
  // Si toca el examen final del capítulo: retarlo, o ir a Repaso si primero hay que repasar las falladas.
  const play = (region) => {
    if (region.type === "boss") return region.state === "cooldown" ? goReview() : openBoss(region.chapter);
    const idx = region.chunks.findIndex((ch) => ch.some((w) => store.cards[w.id].stage === "new"));
    if (idx >= 0) studyRegionChunk(region.chunks[idx], `Lección ${idx + 1} · ${region.name}`);
    else openExam(region);
  };

  return (
    <div className="min-h-screen pb-24" style={{ fontFamily: "'Inter', system-ui, sans-serif", background: DARK_BG }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px);} to { opacity:1; transform:translateY(0);} }`}</style>

      <div className="max-w-sm mx-auto">
        {tab === "lake" && <LakeMapScreen store={store} onOpenRegion={openRegion} onPlay={play} onOpenPaywall={openPaywall} onOpenBoss={openBoss} />}
        {tab === "review" && <ReviewScreen store={store} onStudy={studyChunk} onGoLake={() => { setTab("lake"); window.scrollTo(0, 0); }} />}
        {tab === "quests" && <QuestsScreen store={store} onPlay={play} />}
        {tab === "axo" && <AxoScreen store={store} />}
        {tab === "profile" && <ProfileScreen store={store} onChallenge={() => startChallenge()} onOpenChallenges={() => { setListOpen(true); syncCloud(); }} onOpenPaywall={openPaywall} onResetProgress={store.resetProgress} />}
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto border-t border-white/10 z-10" style={{ background: "rgba(8,22,33,.95)" }}>
        <div className="flex justify-around pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
          {TABS.map((t) => {
            const active = tab === t.key;
            const color = active ? "#3FD0A8" : "#7F95A6";
            return (
              <button key={t.key} onClick={() => { setTab(t.key); window.scrollTo(0, 0); }} className="relative flex flex-col items-center gap-1 px-2 py-1 w-16">
                {((t.key === "quests" && store.quests.claimable > 0) || (t.key === "profile" && freshResults > 0)) && (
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
        <RegionScreen cat={overlay.cat} store={store} onStudyChunk={studyRegionChunk} onExam={openExam} onOpenTip={openTip} onBack={closeOverlay} />
      )}
      {overlay?.type === "tip" && (
        <GrammarTip tip={TIPS[overlay.cat]} doneLabel={overlay.review ? "Listo" : "¡A la lección!"}
          onDone={() => { store.markTipSeen(overlay.cat); setOverlay(overlay.then); }}
          onClose={() => { store.markTipSeen(overlay.cat); setOverlay(overlay.then); }} /* el tip es opcional: cerrar = saltarlo */ />
      )}
      {overlay?.type === "lesson" && (
        <LessonScreen words={overlay.words} title={overlay.title} store={store} onAdvanceWord={store.markCorrect} onComplete={store.completeLesson} onClose={closeToPrevious} onDone={finishToMap} />
      )}
      {overlay?.type === "exam" && (
        <ExamScreen title={overlay.title} catKey={overlay.catKey} candidates={overlay.words} store={store} onCorrect={store.markCorrect} onFail={store.markExamFailure}
          onFinish={(pct, correct) => overlay.catKey && store.recordExam(overlay.catKey, pct, correct)} onClose={closeToPrevious} onDone={finishToMap}
          onChallenge={(words) => startChallenge(words)} />
      )}
      {overlay?.type === "boss" && (
        <BossExamScreen chapterId={overlay.chapterId} store={store} onClose={closeOverlay} onDone={finishToMap} onGoReview={goReview} />
      )}
      {!store.onboarded && (
        <OnboardingScreen store={store} onStart={() => play(regionStates(store)[0])} onExplore={() => { setTab("lake"); window.scrollTo(0, 0); }} />
      )}
      {listOpen && (
        <ChallengesScreen store={store} onClose={() => setListOpen(false)} onNew={() => startChallenge(undefined, true)}
          onOpen={(d) => setChallenge({ ...d, seed: d.mode === "create" ? newSeed() : d.seed, words: d.words?.length ? d.words : pickWords(store), fromList: true })} />
      )}
      {challenge && (
        <ChallengeScreen key={`${challenge.mode}:${challenge.seed}`} data={challenge} store={store}
          onClose={() => { const back = challenge.fromList; setChallenge(null); if (!back && store.onboarded) finishToMap(); }}
          onRematch={({ words, rival, rec, x }) => setChallenge({ mode: "create", seed: newSeed(), words, rival, rec, x, fromList: challenge.fromList })} />
      )}
      {splash && <Splash axo={store.axo} onDone={() => setSplash(false)} />}
      {overlay?.type === "paywall" && (
        <PaywallScreen onUpgrade={() => { store.setPremium(true); closeOverlay(); }} onClose={closeOverlay} />
      )}
    </div>
  );
}
