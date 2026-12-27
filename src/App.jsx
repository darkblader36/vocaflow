import GrammarTip from "./components/GrammarTip";
import { TIPS } from "./data/tips";
import React, { useEffect, useRef, useState } from "react";
import { Compass, RotateCcw, ScrollText, User, Swords } from "lucide-react";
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
import { readChallengeFromUrl, newSeed, pickWords, isExpired, cleanInbox, rematchWords } from "./lib/challenge";
import ChallengesScreen from "./screens/ChallengesScreen";
import { cloudEnabled, cloudMyChallenges, cloudFlushResults, cloudChallengeInbox, cloudChallengeDecline, AUTH_METHODS, loadAuthMethods, accountInfo, finishOAuthFromUrl, cloudSaveProgress } from "./lib/cloud";
import AccountScreen, { LAST_SYNC_KEY } from "./screens/AccountScreen";
import { badgesFor, cleanPlayerData, groupPlayers, pickGroupWords, groupStatus, GROUP_KINDS, buildQuestions, makeBot } from "./lib/challenge";
import GroupChallengeScreen from "./screens/GroupChallengeScreen";
import DailyScreen from "./screens/DailyScreen";
import { DailyReminder, DailyPrize } from "./components/DailyNotices";
import { checkDaily, isClosed } from "./lib/daily";
import BadgeToast from "./components/BadgeToast";
import { regionStates, PASS_PCT } from "./data/regions";
import { unlockAudio, preloadSfx, sfx } from "./lib/sound";
import { unlockVoice } from "./lib/audio";
import { playMusic, resumeMusic } from "./lib/music";
import { $t, teaches, lang } from "./lib/i18n";
import { findRival } from "./lib/player";
import { track, startTracking } from "./lib/track";
import StatsScreen from "./screens/StatsScreen";
import FriendProfile from "./screens/FriendProfile";
import InviteBanner from "./components/InviteBanner";
import FriendsScreen, { FriendInvite } from "./screens/FriendsScreen";
import LiveDuelScreen from "./screens/LiveDuelScreen";
import LiveRoomScreen from "./screens/LiveRoomScreen";
import { useFriendCalls, readDuelFromUrl, LIVE_GAMES } from "./lib/liveDuel";
import { readFriendInvite, clearFriendInvite, syncFriends } from "./lib/friends";

const TABS = [
  { key: "lake", icon: Compass, label: $t("Lago") },
  { key: "review", icon: RotateCcw, label: $t("Repaso") },
  { key: "retos", icon: Swords, label: $t("Retos") },
  { key: "quests", icon: ScrollText, label: $t("Misiones") },
  { key: "axo", icon: null, label: "Axo" },
  { key: "profile", icon: User, label: $t("Perfil") },
];
const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";

const DAILY_OFF_KEY = "vocaflow.dailyoff.v1";
export default function App() {
  const store = useProgress();
  const pageRef = useRef(null); // zona que se desliza (la página completa está fija)
  const [tab, setTab] = useState("lake");
  const [overlay, setOverlay] = useState(null); // { type: 'region'|'lesson'|'exam'|'paywall', ... }
  const [splash, setSplash] = useState(true);
  // Reto por enlace: se lee una sola vez al abrir la app (?reto=...).
  const [challenge, setChallenge] = useState(null);
  const [group, setGroup] = useState(null); // reto de grupo abierto (crear, unirse o ver)
  const [dailyOpen, setDailyOpen] = useState(false); // reto del día
  const [dailyOff, setDailyOff] = useState(() => localStorage.getItem(DAILY_OFF_KEY)); // día en que quitó el recordatorio
  const hideReminder = () => { localStorage.setItem(DAILY_OFF_KEY, store.today); setDailyOff(store.today); };
  const [prizes, setPrizes] = useState([]); // retos del día ganados sin cobrar
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [friendInfo, setFriendInfo] = useState(null); // solicitudes de amistad (null: sin servidor)
  const [invite, setInvite] = useState(readFriendInvite); // enlace de amigo (?amigo=...) sin contestar
  const [inboxAll, setInbox] = useState([]); // retos que un amigo mandó directo a la app
  const [bannerOff, setBannerOff] = useState(() => { try { return JSON.parse(localStorage.getItem("vocaflow.invitesseen.v1") || "[]"); } catch (e) { return []; } });
  const [profile, setProfile] = useState(null); // perfil de un amigo: { n, u }
  const [liveDuel, setLiveDuel] = useState(readDuelFromUrl); // duelo en vivo abierto
  const [liveBusy, setLiveBusy] = useState(false);
  const storeRef = useRef(store);
  storeRef.current = store;
  const refreshFriends = async () => {
    if (!cloudEnabled() || !storeRef.current.onboarded) return;
    const r = await syncFriends(storeRef.current);
    if (r) setFriendInfo(r);
  };
  const refreshInbox = async () => {
    if (!cloudEnabled() || !storeRef.current.onboarded) return;
    const rows = await cloudChallengeInbox();
    if (Array.isArray(rows)) setInbox(cleanInbox(rows));
  };
  // Retos del día que ya cerraron: ¿quedé entre los 3 mejores?
  const checking = useRef(false);
  const refreshPrizes = async () => {
    const st = storeRef.current;
    if (!cloudEnabled() || !st.onboarded || checking.current) return;
    checking.current = true;
    const found = [];
    for (const key of Object.keys(st.dailyWait).filter((k) => isClosed(k.split(":")[0])).sort()) {
      const r = await checkDaily(key, st.dailyDuels[key.split(":")[1]]);
      if (r?.shells) found.push(r); else if (r) st.settleDaily(key);
    }
    checking.current = false;
    setPrizes(found);
  };
  // Los que ya jugué (también si fue por enlace) no se muestran aunque el servidor aún no lo sepa.
  const inbox = inboxAll.filter((c) => (c.k ? !store.groups[c.i]?.players?.some((p) => p.me) : !store.challenges.played[String(c.seed)]));
  const [account, setAccount] = useState(null); // pantalla "Guardar mi progreso": null | "normal" | "afterOAuth"
  const { call, clearCall, online } = useFriendCalls(store, !!(splash || overlay || challenge || group || dailyOpen || account || (liveDuel && liveBusy)));
  const openLive = (d) => { clearCall(); setLiveBusy(false); setLiveDuel(d); };
  const [, setMethods] = useState(0); // se vuelve a dibujar cuando el servidor dice qué formas de entrar están activadas
  useEffect(() => { loadAuthMethods().then((changed) => changed && setMethods((n) => n + 1)); }, []);
  const [statsOpen, setStatsOpen] = useState(false); // reporte del dueño
  useEffect(() => startTracking({ isNew: !storeRef.current.onboarded, course: lang }), []);
  const accountsOn = cloudEnabled() && Object.values(AUTH_METHODS).some(Boolean);
  // Al volver de Google/Apple: guardar la sesión y preguntar qué progreso usar.
  useEffect(() => { finishOAuthFromUrl().then((r) => { if (r === "ok") setAccount("afterOAuth"); else if (r === "error") setAccount("oauthError"); }); }, []);
  // Copia automática del progreso en la cuenta (unos segundos después de cada cambio y al salir de la app).
  const snapshotRef = useRef(null);
  snapshotRef.current = store.exportSnapshot;
  const saveNow = () => {
    const a = accountInfo();
    if (!a.saved || a.expired) return;
    cloudSaveProgress(snapshotRef.current()).then((r) => r && localStorage.setItem(LAST_SYNC_KEY, String(Date.now())));
  };
  useEffect(() => {
    if (!accountInfo().saved) return undefined;
    const t = setTimeout(saveNow, 8000);
    return () => clearTimeout(t);
  }, [store.exportSnapshot]); // cambia cada vez que cambia el progreso // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") saveNow(); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const c = readChallengeFromUrl();
    if (!c) return;
    const key = String(c.seed);
    if (c.k && c.i) { // invitación a un reto de grupo
      setGroup({ mode: "gjoin", id: c.i, kind: c.k, seed: c.seed, words: c.words, from: c.from, tm: c.tm, at: c.at, l: c.l });
      return;
    }
    if (c.vs) {
      // Respuesta de un amigo a mi reto. Se muestra aunque este navegador no tenga guardado el reto
      // (p. ej. en iPhone el enlace abre Safari y la app de la pantalla de inicio guarda aparte).
      const played = store.challenges.played[key];
      const mine = findRival(store.rivals, c.vs);
      const known = mine || { w: 0, l: 0, t: 0 };
      const diff = c.from.p - c.vs.p;
      // Ya vista antes (se volvió a abrir el enlace): el historial de hoy no se cambia por el de aquel día.
      const seen = !!store.duelStats.seen[`d:${key}`] && !!mine;
      const rec = seen ? known : c.h ? { w: c.h[0], l: c.h[1], t: c.h[2] }
        : played?.them ? known // ya la había visto: no se cuenta dos veces
        : { w: known.w + (diff > 0 ? 1 : 0), l: known.l + (diff < 0 ? 1 : 0), t: known.t + (diff === 0 ? 1 : 0) };
      if (!seen) store.setRivalRecord(c.vs, rec, c.seed);
      store.saveChallengeReply(c.seed, c.vs);
      setChallenge({ mode: "reply", seed: c.seed, words: c.words, rival: c.vs, me: played?.me || c.from, rec, x: c.x });
    } else if (store.challenges.sent[key]) { // abrió su propio enlace
      const s = store.challenges.sent[key];
      setChallenge({ mode: "create", seed: c.seed, words: c.words, x: s.x || null, l: s.l, rec: s.h ? { w: s.h[0], l: s.h[1], t: s.h[2] } : undefined });
    }
    else if (!store.challenges.played[key] && isExpired(c.at)) setChallenge({ mode: "expired", seed: c.seed, words: c.words, rival: c.from, h: c.h });
    else setChallenge({ mode: "incoming", seed: c.seed, words: c.words, rival: c.from, h: c.h, x: c.x, i: c.i, l: c.l });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Resultados de retos que llegaron solos por el servidor (al abrir la app y al abrir "Mis retos").
  const syncCloud = () => {
    if (!cloudEnabled()) return;
    // Primero, los resultados míos que no se pudieron mandar.
    cloudFlushResults().then((sent) => { sent.forEach(({ id, info }) => info && store.saveGroup(id, info)); return cloudMyChallenges(); }).then((rows) => {
      (rows || []).forEach((row) => {
        if (!Array.isArray(row.results) || !row.results.length) return;
        const kind = row.results[0]?.result?.k; // el creador guarda el tipo de reto de grupo en su resultado
        if (GROUP_KINDS[kind]) {
          const mineR = row.results.find((r) => r.player_is_me);
          store.saveGroup(row.id, {
            kind, seed: row.seed, words: row.words, at: Date.parse(row.created_at) || Date.now(), creator: !!row.mine,
            team: kind === "team" ? (mineR?.result?.t === "B" ? "B" : "A") : null,
            from: cleanPlayerData(row.results[0].result), players: groupPlayers(kind, row.results),
          }, true);
          return;
        }
        if (!row.mine) return;
        const other = row.results.find((r) => !r.player_is_me);
        const them = other && cleanPlayerData(other.result);
        if (them) store.receiveCloudReply(row.seed, them);
      });
    });
  };
  // También al volver a la app (en iPhone se queda abierta de fondo por días).
  useEffect(() => { refreshFriends(); refreshInbox(); refreshPrizes(); }, [store.onboarded, store.axo.name]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    syncCloud();
    let last = Date.now();
    const onShow = () => { if (document.visibilityState === "visible" && Date.now() - last > 30000) { last = Date.now(); syncCloud(); refreshFriends(); refreshInbox(); refreshPrizes(); } };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Mi avance cambia: a los 15 s se actualiza lo que ven mis amigos en mi perfil.
  useEffect(() => {
    const t = setTimeout(refreshFriends, 15000);
    return () => clearTimeout(t);
  }, [store.xp, store.duelStats, store.bubbleSkin]); // eslint-disable-line react-hooks/exhaustive-deps
  // En la pestaña Retos se revisa cada 45 s si llegó un reto o un resultado.
  useEffect(() => {
    if (tab !== "retos") return undefined;
    const t = setInterval(() => { if (document.visibilityState === "visible") { syncCloud(); refreshInbox(); } }, 45000);
    return () => clearInterval(t);
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const hideBanner = (c) => {
    const next = [c.i, ...bannerOff].slice(0, 60);
    setBannerOff(next);
    try { localStorage.setItem("vocaflow.invitesseen.v1", JSON.stringify(next)); } catch (e) { /* nada */ }
  };
  // Jugar un reto que llegó directo: igual que si se hubiera abierto su enlace.
  const openInvite = (c) => {
    hideBanner(c);
    if (c.k) { setGroup({ mode: "gjoin", id: c.i, kind: c.k, seed: c.seed, words: c.words, from: c.from, tm: c.tm, at: c.at, l: c.l }); return; }
    // Si ya tengo historial con ese amigo vale el mío; el que trae el reto solo sirve la primera vez.
    const known = findRival(store.rivals, c.from);
    setChallenge({ mode: "incoming", seed: c.seed, words: c.words, rival: c.from, h: known && known.w + known.l + known.t > 0 ? null : c.h, x: c.x, i: c.i, l: c.l, fromList: true });
  };
  const declineInvite = (c) => { hideBanner(c); setInbox((list) => list.filter((x) => x.i !== c.i)); cloudChallengeDecline(c.i); };
  const startChallenge = (words, fromList = false) => setChallenge({ mode: "create", seed: newSeed(), words: pickWords(store, words), fromList });
  const freshResults = Object.values(store.challenges.played).filter((p) => p.fresh && p.them).length
    + Object.values(store.groups).filter((g) => !g.seen && groupStatus(g) === "ready").length;
  // Reto de grupo nuevo: solo Premium lo crea (los invitados pueden ser gratis).
  const startGroup = (kind) => {
    if (!kind || !store.isPremium) { setGroup(null); setChallenge(null); openPaywall("retos"); return; }
    setGroup({ mode: "gcreate", kind, seed: newSeed(), words: pickGroupWords() });
  };
  // Entrenar contra Burbu (sin amigos ni servidor): mismas reglas que un reto 1 vs 1.
  const startBot = (level) => {
    const seed = newSeed();
    const words = pickWords(store);
    setChallenge({ mode: "incoming", seed, words, rival: makeBot(level, buildQuestions(words, seed), seed), bot: level, fromList: true });
  };
  // Al lago siempre se llega centrado en lo que toca ahora (donde está Axo), nunca arriba en el último capítulo.
  const goLake = () => {
    setTab("lake");
    setTimeout(() => document.querySelector("[data-current]")?.scrollIntoView({ block: "center" }), 0);
  };
  const goTab = (key) => {
    if (key === "lake") return goLake();
    setTab(key); pageRef.current?.scrollTo(0, 0);
    if (key === "retos") { syncCloud(); refreshFriends(); refreshInbox(); }
  };

  // Audio: se activa con el primer toque (requisito de iPhone). Cada botón suena al tocarlo.
  useEffect(() => {
    preloadSfx(); // se descargan durante la pantalla de carga
    const unlock = (e) => { if (e.type === "click") unlockVoice(); if (unlockAudio()) resumeMusic(); };
    const onDown = (e) => {
      unlock(e);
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
  const inStage = overlay?.type === "lesson" || overlay?.type === "exam" || overlay?.type === "boss" || !!challenge || !!group || dailyOpen || !!liveDuel;
  useEffect(() => { playMusic(inStage ? "lesson" : "lake"); }, [inStage]);

  // Fanfarria al subir de nivel.
  const lastLevel = useRef(store.level.level);
  useEffect(() => {
    if (store.level.level > lastLevel.current) setTimeout(() => sfx("levelup"), 900);
    lastLevel.current = store.level.level;
  }, [store.level.level]);

  const openPaywall = (from) => { track("paywall", from); setOverlay({ type: "paywall" }); };
  const openRegion = (region) => { sfx("whoosh"); setOverlay({ type: "region", cat: region.cat }); };
  const studyChunk = (words, title) => setOverlay({ type: "lesson", words, title, statKey: "review", back: overlay });
  // Lección de una región: si la región tiene tip de gramática sin ver (desde el capítulo 5), primero el tip.
  const studyRegionChunk = (words, title) => {
    const cat = words[0]?.cat;
    const idx = regionStates(store).find((r) => r.cat === cat)?.chunks.findIndex((ch) => ch[0].id === words[0].id) ?? 0;
    const lesson = { type: "lesson", words, title, statKey: `${cat}:${idx}`, back: overlay };
    if (TIPS[cat] && !store.seenTips.includes(cat)) setOverlay({ type: "tip", cat, then: lesson, back: overlay });
    else setOverlay(lesson);
  };
  const openTip = (cat) => setOverlay({ type: "tip", cat, then: overlay, back: overlay, review: true });
  const openExam = (region) =>
    setOverlay({ type: "exam", words: region.words.filter((w) => store.cards[w.id].stage !== "new"), title: $t("Prueba · {0}", region.name), catKey: region.cat, back: overlay });
  const closeOverlay = () => setOverlay(null);
  // Salir a medias (✕): vuelve a donde estaba (la región, si venía de ahí).
  const closeToPrevious = () => setOverlay(overlay?.back || null);
  // Terminar una lección o prueba: directo al mapa del lago.
  // Terminar: al mapa, centrado en lo que toca ahora.
  const finishToMap = () => { setOverlay(null); goLake(); };

  const openBoss = (chapterId) => { sfx("whoosh"); setOverlay({ type: "boss", chapterId }); };
  const goReview = () => { setOverlay(null); setTab("review"); pageRef.current?.scrollTo(0, 0); };

  // "Jugar" en la misión principal: siguiente lección pendiente o, si ya no hay, la prueba de la región.
  // Si toca el examen final del capítulo: retarlo, o ir a Repaso si primero hay que repasar las falladas.
  const play = (region) => {
    if (region.type === "boss") return region.state === "cooldown" ? goReview() : openBoss(region.chapter);
    const idx = region.chunks.findIndex((ch) => ch.some((w) => store.cards[w.id].stage === "new"));
    if (idx >= 0) studyRegionChunk(region.chunks[idx], $t("Lección {0} · {1}", idx + 1, region.name));
    else openExam(region);
  };

  // Aviso de reto nuevo: solo en las pestañas (nunca encima de una lección, prueba o reto).
  const freeNow = store.onboarded && !splash && !overlay && !challenge && !group && !dailyOpen && !account && !friendsOpen && !profile && !invite && !liveDuel;
  const banner = freeNow && tab !== "retos" ? inbox.find((c) => !bannerOff.includes(c.i)) : null;
  const liveCall = freeNow ? call : null; // un amigo me espera en su sala ahora mismo
  const prize = freeNow && !liveCall ? prizes.find((p) => store.dailyWait[p.key]) : null;
  // Recordatorio del reto del día: en el lago, una vez al día, si ya aprendió algo y todavía no lo juega.
  const remind = freeNow && tab === "lake" && !liveCall && !banner && !prize && store.xp > 0 && !store.daily.me && dailyOff !== store.today;
  useEffect(() => { if (liveCall) sfx("reveal"); }, [liveCall]);

  return (
    <div className="h-full" style={{ fontFamily: `${teaches() === "ja" ? "'VF JP', " : ""}'Inter', system-ui, sans-serif` }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px);} to { opacity:1; transform:translateY(0);} }`}</style>

      {/* Solo se desliza esta zona, nunca la página: así el menú y las pantallas de encima no se mueven en iPhone. */}
      <div ref={pageRef} className="app-page h-full overflow-y-auto">
      <div className="min-h-full pb-24" style={{ background: DARK_BG }}><div className="max-w-sm mx-auto">
        {tab === "lake" && <LakeMapScreen store={store} onOpenRegion={openRegion} onPlay={play} onOpenPaywall={() => openPaywall("lake")} onOpenBoss={openBoss} />}
        {tab === "review" && <ReviewScreen store={store} onStudy={studyChunk} onGoLake={goLake} />}
        {tab === "retos" && (
          <ChallengesScreen store={store} requests={friendInfo?.requests.length || 0} onOpenFriends={() => setFriendsOpen(true)}
            inbox={inbox} onOpenInvite={openInvite} onDecline={declineInvite} onOpenProfile={(r) => setProfile({ n: r.name, u: r.u })}
            onResume={(seed, s) => setChallenge({ mode: "create", seed, words: s.words, x: s.x || null, l: s.l, rec: s.h ? { w: s.h[0], l: s.h[1], t: s.h[2] } : undefined, fromList: true })}
            onLive={(game) => (LIVE_GAMES[game].group && !store.isPremium ? openPaywall("retos") : openLive({ mode: "host", game }))} onPlayBot={startBot} onOpenDaily={() => setDailyOpen(true)} onNewDuel={() => startChallenge(undefined, true)} onNewGroup={startGroup} onOpenPaywall={() => openPaywall("retos")}
            onOpen={(d) => setChallenge({ ...d, seed: d.mode === "create" ? newSeed() : d.seed, words: d.words?.length ? d.words : pickWords(store), fromList: true })}
            onOpenGroup={(id) => setGroup({ mode: "gresult", id })} />
        )}
        {tab === "quests" && <QuestsScreen store={store} onPlay={play} />}
        {tab === "axo" && <AxoScreen store={store} />}
        {tab === "profile" && <ProfileScreen store={store} onOpenAccount={accountsOn ? () => setAccount("normal") : undefined} onOpenPaywall={() => openPaywall("profile")} onOpenStats={() => setStatsOpen(true)} onResetProgress={store.resetProgress} />}
      </div></div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto border-t border-white/10 z-10" style={{ background: "rgba(8,22,33,.95)" }}>
        <div className="flex justify-around pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
          {TABS.map((t) => {
            const active = tab === t.key;
            const color = active ? "#3FD0A8" : "#7F95A6";
            return (
              <button key={t.key} onClick={() => goTab(t.key)} className="relative flex flex-col items-center gap-1 px-1 py-1 flex-1 min-w-0">
                {((t.key === "quests" && store.quests.claimable > 0) || (t.key === "retos" && (freshResults > 0 || inbox.length > 0 || friendInfo?.requests.length > 0 || (store.onboarded && !store.daily.me)))) && (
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
        <GrammarTip tip={TIPS[overlay.cat]} doneLabel={overlay.review ? $t("Listo") : $t("¡A la lección!")}
          onDone={() => { store.markTipSeen(overlay.cat); setOverlay(overlay.then); }}
          onClose={() => { store.markTipSeen(overlay.cat); setOverlay(overlay.then); }} /* el tip es opcional: cerrar = saltarlo */ />
      )}
      {overlay?.type === "lesson" && (
        <LessonScreen statKey={overlay.statKey} words={overlay.words} title={overlay.title} store={store} onAdvanceWord={store.markCorrect} onComplete={store.completeLesson} onClose={closeToPrevious} onDone={finishToMap} />
      )}
      {overlay?.type === "exam" && (
        <ExamScreen title={overlay.title} catKey={overlay.catKey} candidates={overlay.words} store={store} onCorrect={store.markCorrect} onFail={store.markExamFailure}
          onFinish={(pct, correct) => { if (!overlay.catKey) return; track(pct >= PASS_PCT ? "exam_pass" : "exam_fail", overlay.catKey); store.recordExam(overlay.catKey, pct, correct); }} onClose={closeToPrevious} onDone={finishToMap}
          onChallenge={(words) => startChallenge(words)} />
      )}
      {overlay?.type === "boss" && (
        <BossExamScreen chapterId={overlay.chapterId} store={store} onClose={closeOverlay} onDone={finishToMap} onGoReview={goReview} />
      )}
      {!store.onboarded && (
        <OnboardingScreen store={store} onStart={() => play(regionStates(store)[0])} onExplore={goLake} onLogin={accountsOn ? () => setAccount("login") : undefined} />
      )}
      {group && (
        <GroupChallengeScreen key={`${group.mode}:${group.id || group.seed}`} data={group} store={store}
          onClose={() => { setGroup(null); if (store.onboarded) goTab("retos"); }}
          onAgain={(kind) => startGroup(kind)} onSync={syncCloud} />
      )}
      {challenge && (
        <ChallengeScreen key={`${challenge.mode}:${challenge.seed}`} data={challenge} store={store}
          onClose={() => { const back = challenge.fromList; setChallenge(null); if (!back && store.onboarded) finishToMap(); }}
          onRematch={({ words, rival, rec, x, l }) => setChallenge({ mode: "create", seed: newSeed(), words, rival, rec, x, l, fromList: challenge.fromList })}
          onPlayBot={startBot} />
      )}
      {friendsOpen && <FriendsScreen store={store} info={friendInfo} onSync={refreshFriends} onClose={() => setFriendsOpen(false)} onOpenProfile={(r) => setProfile({ n: r.name, u: r.u })} />}
      {profile && (
        <FriendProfile store={store} who={profile} onClose={() => setProfile(null)}
          onChallenge={(r) => {
            const words = r.seed != null ? store.challenges.played[String(r.seed)]?.words : null;
            setProfile(null); setFriendsOpen(false);
            setChallenge({ mode: "create", seed: newSeed(), words: words?.length ? rematchWords(words) : pickWords(store), rival: { n: r.name, u: r.u, m: r.m || "leucistico", a: r.a || [] }, rec: { w: r.w, l: r.l, t: r.t }, fromList: true });
          }}
          onOpenBattle={(key) => {
            const p = store.challenges.played[key], sent = store.challenges.sent[key];
            setProfile(null); setFriendsOpen(false);
            setChallenge({ mode: sent ? "reply" : "incoming", seed: Number(key), words: p.words || sent?.words || [], rival: p.them, me: p.me, rec: findRival(store.rivals, p.them), fromList: true });
          }} />
      )}
      {liveDuel && React.createElement(LIVE_GAMES[liveDuel.game]?.group ? LiveRoomScreen : LiveDuelScreen, {
        key: liveDuel.code || `host:${liveDuel.game}`, data: liveDuel, store, online, call, onBusy: setLiveBusy,
        onJoin: (c) => openLive({ mode: "join", game: c.game, code: c.code, from: c.from }), onClose: () => { setLiveDuel(null); if (store.onboarded) goTab("retos"); },
      })}
      {liveCall && <InviteBanner invite={{ live: true, game: liveCall.game, by: liveCall.from }} onOpen={() => openLive({ mode: "join", game: liveCall.game, code: liveCall.code, from: liveCall.from })} onClose={clearCall} />}
      {banner && !liveCall && <InviteBanner invite={banner} onOpen={() => openInvite(banner)} onClose={() => hideBanner(banner)} />}
      {remind && <DailyReminder store={store} onOpen={() => { hideReminder(); setDailyOpen(true); }} onClose={hideReminder} />}
      {prize && <DailyPrize key={prize.key} store={store} prize={prize} onClaim={() => { store.settleDaily(prize.key, prize.shells); store.unlockBadges(badgesFor({ dailyRank: prize.rank })); }} />}
      {invite && store.onboarded && (
        <FriendInvite store={store} from={invite} onDone={(added) => { clearFriendInvite(); setInvite(null); if (added) { goTab("retos"); setFriendsOpen(false); } }} />
      )}
      {store.badgeToast.length > 0 && <BadgeToast ids={store.badgeToast} onDone={store.clearBadgeToast} />}
      {dailyOpen && <DailyScreen store={store} onClose={() => setDailyOpen(false)} />}
      {account && <AccountScreen store={store} mode={account} onClose={() => { setAccount(null); refreshFriends(); }} />}
      {statsOpen && <StatsScreen onClose={() => setStatsOpen(false)} />}
      {splash && <Splash axo={store.axo} known={store.onboarded} onDone={() => setSplash(false)} />}
      {overlay?.type === "paywall" && (
        <PaywallScreen onUpgrade={() => { store.setPremium(true); closeOverlay(); }} onClose={closeOverlay} />
      )}
    </div>
  );
}
