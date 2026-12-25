import Boss from "../components/Boss";
import { hasBossArt, SHOW_BOSS_SILHOUETTES } from "../lib/bosses";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Shell, Flame, Lock, Crown, Flag, Play, Swords, RotateCcw } from "lucide-react";
import Axo from "../components/Axo";
import { CHAPTERS, regionStates, chapterBosses, mapNodes, bossAl } from "../data/regions";
import { starsFor } from "../lib/game";
import { $t } from "../lib/i18n";

// Medidas del mapa (px). El mapa tiene ancho fijo y se centra en pantalla.
const MAP_W = 360;
const ROW = 118; // separación vertical entre islas
const DIVIDER = 84; // espacio para el cartel de capítulo
const TOP = 24;
const ISLE_W = 132;
const X_PATTERN = [20, 206, 36, 214, 28];

function layout(regions) {
  const n = regions.length;
  // Cada capítulo después del primero deja espacio para su cartel.
  const starts = chapterStarts(regions);
  return regions.map((r, i) => {
    const below = starts.filter((s) => i < s).length * DIVIDER;
    // El examen final va al centro del mapa.
    return { x: r.type === "boss" ? (MAP_W - ISLE_W) / 2 : X_PATTERN[i % X_PATTERN.length], y: TOP + (n - 1 - i) * ROW + below };
  });
}

// Índice de la primera región de cada capítulo (sin contar el primero).
function chapterStarts(regions) {
  return regions.map((r, i) => (i > 0 && r.chapter !== regions[i - 1].chapter ? i : -1)).filter((i) => i >= 0);
}

function routePath(points) {
  const c = points.map((p) => ({ x: p.x + ISLE_W / 2, y: p.y + 40 }));
  let d = `M${c[0].x} ${c[0].y}`;
  for (let i = 1; i < c.length; i++) {
    const mx = (c[i - 1].x + c[i].x) / 2 + (i % 2 ? 50 : -50);
    const my = (c[i - 1].y + c[i].y) / 2;
    d += ` Q${mx} ${my} ${c[i].x} ${c[i].y}`;
  }
  return d;
}

function Stars({ n }) {
  return (
    <span className="flex gap-px text-[15px] leading-none">
      {[0, 1, 2].map((i) => <span key={i} style={{ color: i < n ? "#F5B83D" : "rgba(255,255,255,.22)" }}>★</span>)}
    </span>
  );
}

function Island({ region, pos, index, onTap, innerRef }) {
  const { state } = region;
  const hidden = state === "locked" || state === "premium";
  const sand = hidden ? "#3A5568" : "#E9C98F";
  const grass = hidden ? "#2E4A5C" : state === "current" ? "#4CCB8C" : "#3FB87E";
  return (
    <button
      ref={innerRef}
      data-current={innerRef ? "" : undefined}
      onClick={() => onTap(region)}
      className="absolute flex flex-col items-center"
      style={{ left: pos.x, top: pos.y, width: ISLE_W }}
      aria-label={region.name}
    >
      {state === "current" && (
        <div className="absolute rounded-full pointer-events-none lake-glow" style={{ top: -26, width: 170, height: 130, background: "radial-gradient(circle, rgba(63,208,168,.38), transparent 65%)" }} />
      )}
      <div className="relative flex flex-col items-center lake-float" style={{ animationDelay: `${-(index % 5) * 0.9}s` }}>
      <svg width="132" height="78" viewBox="0 0 132 78" className="relative">
        <ellipse cx="66" cy="50" rx="64" ry="26" fill="rgba(255,255,255,.07)" />
        <path d="M8 44 Q14 20 50 18 Q92 10 118 26 Q130 36 122 48 Q100 64 64 62 Q20 64 8 44Z" fill={sand} />
        <path d="M18 38 Q24 20 52 20 Q90 14 110 28 Q116 36 106 42 Q80 50 54 48 Q24 50 18 38Z" fill={grass} />
      </svg>
      {!hidden && <span className="absolute text-[38px] lake-emoji" style={{ top: -8, filter: "drop-shadow(0 4px 4px rgba(0,0,0,.25))", animationDelay: `${-(index % 4) * 0.8}s` }}>{region.emoji}</span>}
      {hidden && (
        <>
          <div className="absolute rounded-full pointer-events-none" style={{ top: 2, left: 6, width: 120, height: 56, background: "radial-gradient(circle, rgba(200,220,235,.38), rgba(200,220,235,0) 70%)", filter: "blur(4px)" }} />
          <div className="absolute w-[34px] h-[34px] rounded-full flex items-center justify-center" style={{ top: 10, background: "rgba(8,22,33,.7)" }}>
            {state === "premium" ? <Crown size={17} color="#F5B83D" strokeWidth={2.4} /> : <Lock size={17} color="#C9D6E0" strokeWidth={2.4} />}
          </div>
        </>
      )}
      </div>
      <span
        className="relative -mt-1 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap border border-white/10"
        style={{ background: "rgba(8,22,33,.78)", color: hidden ? "#7F95A6" : "#EAF2F7" }}
      >
        {state === "locked" ? "???" : region.name}
      </span>
      <span className="relative mt-1 text-xs h-4">
        {state === "done" && <Stars n={starsFor(region.best)} />}
        {state === "current" && (
          <span className="font-bold text-[#3FD0A8]">
            {region.lessonsDone < region.totalLessons ? $t("Lección {0} de {1}", region.lessonsDone + 1, region.totalLessons) : $t("¡Prueba lista!")}
          </span>
        )}
        {state === "open" && <span className="text-[#9FB3C2] font-semibold">{$t("Disponible")}</span>}
      </span>
    </button>
  );
}

// Isla del jefe final del capítulo: más grande, con brillo rosa y el guardián encima.
function BossIsland({ boss, pos, onTap, innerRef }) {
  const { state } = boss;
  const hidden = state === "locked" || state === "premium";
  const live = state === "ready" || state === "cooldown";
  const art = hasBossArt(boss.chapter);
  // Silueta negra del jefe que aún no alcanzas (se enciende con SHOW_BOSS_SILHOUETTES).
  const silhouette = hidden && SHOW_BOSS_SILHOUETTES;
  return (
    <button ref={innerRef} data-current={innerRef ? "" : undefined} onClick={() => onTap(boss)} className="absolute flex flex-col items-center" style={{ left: pos.x - 8, top: pos.y - 10, width: ISLE_W + 16 }}
      aria-label={$t("Examen final: {0}", boss.name)}>
      {live && <div className="absolute rounded-full pointer-events-none lake-glow" style={{ top: -30, width: 190, height: 150, background: "radial-gradient(circle, rgba(255,92,134,.4), transparent 65%)" }} />}
      <div className="relative flex flex-col items-center lake-float">
        <svg width="148" height="88" viewBox="0 0 148 88" className="relative">
          <ellipse cx="74" cy="56" rx="72" ry="30" fill="rgba(255,255,255,.07)" />
          <path d="M6 50 Q12 20 54 18 Q104 8 132 28 Q146 40 138 54 Q112 74 70 70 Q20 72 6 50Z" fill={hidden ? "#3A4458" : "#C9A2D9"} />
          <path d="M18 44 Q24 22 56 22 Q100 14 124 30 Q130 40 118 46 Q88 56 58 54 Q26 56 18 44Z" fill={hidden ? "#2E3A4E" : "#7A4E9A"} />
          {!hidden && [[30, 40], [118, 38], [74, 50]].map(([x, y], i) => <path key={i} d={`M${x} ${y} L${x - 5} ${y - 14} L${x + 5} ${y - 14} Z`} fill="#F5B83D" opacity=".85" />)}
        </svg>
        {art && (!hidden || silhouette) && (
          <span className="absolute" style={{ top: -40, filter: state === "done" ? "grayscale(.5) opacity(.8)" : silhouette ? undefined : "drop-shadow(0 4px 6px rgba(0,0,0,.4))" }}>
            <Boss chapter={boss.chapter} size={78} face={state === "done" ? "defeated" : "angry"} live={!silhouette && state !== "done"} silhouette={silhouette} />
          </span>
        )}
        {!art && !hidden && <span className={`absolute text-[50px] ${state === "done" ? "" : "boss-idle"}`} style={{ top: -22, filter: state === "done" ? "grayscale(.6) opacity(.75)" : "drop-shadow(0 4px 6px rgba(0,0,0,.35))" }}>{boss.emoji}</span>}
        {hidden && !silhouette && (
          <div className="absolute w-[36px] h-[36px] rounded-full flex items-center justify-center" style={{ top: 12, background: "rgba(8,22,33,.7)" }}>
            {state === "premium" ? <Crown size={17} color="#F5B83D" strokeWidth={2.4} /> : <Lock size={17} color="#C9D6E0" strokeWidth={2.4} />}
          </div>
        )}
      </div>
      <span className="relative -mt-1 text-xs font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap border border-[#FF8FAB]/40"
        style={{ background: "rgba(40,16,40,.85)", color: hidden ? "#A88FA8" : "#FFE1E8" }}>
        ⚔️ {hidden ? $t("Examen final") : boss.name}
      </span>
      <span className="relative mt-1 text-xs h-4 font-bold whitespace-nowrap">
        {state === "locked" && <span className="text-[#7F95A6]">{$t("Examen final · {0}/{1} regiones", boss.regionsDone, boss.totalRegions)}</span>}
        {state === "ready" && <span className="text-[#FF8FAB]">{$t("Examen final · ¡te espera!")}</span>}
        {state === "cooldown" && <span className="text-[#F5B83D]">{$t("Repasa {0} {1}", boss.pendingReview, boss.pendingReview === 1 ? $t("palabra") : $t("palabras"))}</span>}
        {state === "done" && <span className="text-[#3FD0A8]">{$t("Vencido · {0}%", boss.best)}</span>}
      </span>
    </button>
  );
}

// Bote con Axo de cuerpo completo parado en la cubierta.
function Boat({ axo }) {
  return (
    <div className="relative pointer-events-none lake-boat" style={{ width: 104, height: 46 }}>
      <div className="absolute" style={{ left: 26, top: -50 }}>
        <Axo morph={axo.morph} acc={axo.acc} size={64} full live />
      </div>
      <svg width="104" height="46" viewBox="0 0 104 46" className="absolute left-0 top-0">
        <path d="M92 22 L92 -14" stroke="#C9D6E0" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M92 -14 L78 -9 L92 -4 Z" fill="#FF6B81" />
        <path d="M2 22 L102 22 L90 40 Q52 46 14 40 Z" fill="#3FD0A8" />
        <path d="M6 28 L98 28" stroke="#FF6B81" strokeWidth="4" />
        <rect x="36" y="31" width="32" height="10" rx="3" fill="#F5B83D" />
        <text x="52" y="39" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7A2E00">AXO</text>
      </svg>
    </div>
  );
}

function Hud({ store }) {
  const { level, shells, streak, axo } = store;
  const pct = Math.round((level.into / level.need) * 100);
  return (
    <div className="flex items-center justify-between px-4 pt-4">
      <div className="flex items-center gap-2.5">
        <div className="w-[54px] h-[54px] rounded-[18px] bg-white/[.08] border border-white/10 flex items-center justify-center overflow-hidden">
          <Axo morph={axo.morph} acc={axo.acc} size={50} />
        </div>
        <div>
          <p className="text-[15px] font-bold text-white">{$t("Nv {0}", level.level)}</p>
          <div className="w-32 h-2 rounded-full bg-white/10 mt-1 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#6CC4FF,#3FD0A8)" }} />
          </div>
          <p className="text-[11px] text-[#9FB3C2] font-semibold mt-0.5">{$t("{0} / {1} XP", level.into, level.need)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="flex items-center gap-1.5 bg-white/[.07] border border-white/10 px-2.5 py-1.5 rounded-xl text-sm font-bold text-white">
          <Shell size={16} color="#F5B83D" strokeWidth={2.2} />{shells}
        </div>
        <div className="flex items-center gap-1.5 bg-white/[.07] border border-white/10 px-2.5 py-1.5 rounded-xl text-sm font-bold text-white">
          <Flame size={16} color="#FF8A4C" strokeWidth={2.2} />{streak}
        </div>
      </div>
    </div>
  );
}

function MainQuest({ current, onPlay }) {
  let kicker = $t("MISIÓN PRINCIPAL"), title, sub, label = $t("Jugar"), Icon = Play;
  if (!current) {
    title = $t("¡Capítulo completado!");
    sub = $t("Desbloquea Premium para seguir explorando");
  } else if (current.type === "boss") {
    kicker = $t("EXAMEN FINAL");
    title = `${current.emoji} ${current.name}`;
    if (current.state === "cooldown") {
      sub = $t("Repasa {0} {1} para retarlo", current.pendingReview, current.pendingReview === 1 ? $t("fallada") : $t("falladas"));
      label = $t("Repasar"); Icon = RotateCcw;
    } else {
      sub = $t("Capítulo {0} · 30 preguntas · 80%", current.chapter);
      label = $t("Retar"); Icon = Swords;
    }
  } else if (current.lessonsDone < current.totalLessons) {
    title = current.name;
    sub = $t("Lección {0} de {1} · {2} {3}", current.lessonsDone + 1, current.totalLessons, current.category.icon, current.category.label);
  } else {
    title = $t("Prueba: {0}", current.name);
    sub = $t("Aprueba con 80% para seguir");
    label = $t("Prueba");
    Icon = Swords;
  }
  return (
    <div className="fixed left-0 right-0 bottom-[94px] max-w-sm mx-auto px-4 z-10">
      <div className="flex items-center justify-between gap-3 rounded-[22px] p-3.5 pl-4 border border-white/15 backdrop-blur-md"
        style={{ background: "linear-gradient(135deg, rgba(23,64,90,.92), rgba(13,33,49,.92))" }}>
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[11px] font-extrabold tracking-[.12em] text-[#F5B83D]"><Flag size={12} strokeWidth={2.6} /> {kicker}</p>
          <p className="text-[16px] font-extrabold text-white mt-0.5 truncate">{title}</p>
          <p className="text-xs text-[#9FB3C2] mt-0.5 truncate">{sub}</p>
        </div>
        {current && (
          <button onClick={() => onPlay(current)} className="flex-none flex items-center gap-1.5 bg-[#3FD0A8] text-[#08322A] font-extrabold px-4 py-3 rounded-2xl"
            style={{ boxShadow: "0 0 24px rgba(63,208,168,.45)" }}>
            <Icon size={17} fill={Icon === Play ? "#08322A" : "none"} strokeWidth={2.4} /> {label}
          </button>
        )}
      </div>
    </div>
  );
}

export default function LakeMapScreen({ store, onOpenRegion, onPlay, onOpenPaywall, onOpenBoss }) {
  const regions = useMemo(() => regionStates(store), [store.cards, store.examResults, store.isPremium, store.chapterExams]);
  const bosses = useMemo(() => chapterBosses({ regions, chapterExams: store.chapterExams, cards: store.cards, isPremium: store.isPremium, today: store.today }),
    [regions, store.chapterExams, store.cards, store.isPremium, store.today]);
  const nodes = useMemo(() => mapNodes(regions, bosses), [regions, bosses]);
  const pos = useMemo(() => layout(nodes), [nodes]);
  const path = useMemo(() => routePath(pos), [pos]);
  // Lo que toca ahora: la región actual o, si el capítulo ya está completo, su examen final.
  const currentIdx = nodes.findIndex((n) => n.type === "boss" ? n.state === "ready" || n.state === "cooldown" : n.state === "current");
  const current = nodes[currentIdx];
  // Dónde centrar el mapa: lo que toca ahora o, si no hay, lo último que se completó.
  const focusIdx = currentIdx >= 0 ? currentIdx : nodes.map((n) => n.state === "done").lastIndexOf(true);
  const currentRef = useRef(null);
  const [toast, setToast] = useState(null);
  const height = Math.max(...pos.map((p) => p.y)) + 130;
  // Capítulo que se muestra arriba: el de lo que toca ahora (o el último explorado).
  const chapterId = current?.chapter ?? (regions.filter((r) => r.state === "done").pop()?.chapter || 1);
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  const chDone = regions.filter((r) => r.chapter === chapterId && r.state === "done").length;
  const chTotal = regions.filter((r) => r.chapter === chapterId).length;
  const dividers = chapterStarts(nodes).map((i) => ({ y: pos[i].y + 132, chapter: CHAPTERS.find((c) => c.id === nodes[i].chapter) }));

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);

  const say = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };
  const tap = (r) => {
    if (r.state === "premium") onOpenPaywall();
    else if (r.type === "boss") {
      if (r.state === "locked") say($t("Completa las {0} regiones del capítulo para retar {1}.", r.totalRegions, bossAl(r.name)));
      else if (r.state === "cooldown") say($t("Repasa tus {0} palabras falladas (en Repaso) para retarlo otra vez, o vuelve mañana.", r.pendingReview));
      else onOpenBoss(r.chapter);
    } else if (r.state !== "locked") onOpenRegion(r);
  };

  const boatPos = current ? pos[currentIdx] : null;

  return (
    <div className="min-h-screen text-[#EAF2F7] pb-[200px]">
      <div className="sticky top-0 z-10 pb-3 backdrop-blur-md" style={{ background: "rgba(13,33,49,.88)" }}>
        <Hud store={store} />
        <div className="flex items-baseline gap-2 px-5 pt-3">
          <span className="shrink-0 text-[11px] font-extrabold tracking-[.14em] text-[#F5B83D]">{$t("CAPÍTULO {0}", chapter.id)}</span>
          <span className="min-w-0 truncate text-[19px] font-extrabold text-white">{chapter.title}</span>
          <span className="shrink-0 ml-auto text-xs font-semibold text-[#9FB3C2]">{chDone}/{chTotal}</span>
        </div>
      </div>

      <div className="relative mx-auto mt-2" style={{ width: MAP_W, height }}>
        {/* ondas del agua */}
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} className="absolute w-[26px] h-2 rounded-[50%] border-t-2 border-white/[.12] lake-ripple" style={{ left: (i * 83) % (MAP_W - 30), top: (i * 61) % height, animationDelay: `${-(i % 7) * 0.7}s` }} />
        ))}
        {/* luciérnagas */}
        {Array.from({ length: 14 }, (_, i) => (
          <i key={`f${i}`} className="absolute w-[5px] h-[5px] rounded-full lake-firefly pointer-events-none"
            style={{ left: (i * 137) % (MAP_W - 20), top: (i * 211) % height, background: i % 3 ? "#F5E27A" : "#7FF0CF", boxShadow: `0 0 8px ${i % 3 ? "#F5E27A" : "#7FF0CF"}`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${-(i % 6) * 1.1}s` }} />
        ))}
        <svg className="absolute inset-0" width={MAP_W} height={height}>
          <path d={path} stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" fill="none" />
        </svg>

        {/* carteles de capítulo */}
        {dividers.map((d) => (
          <div key={d.chapter.id} className="absolute left-0 right-0 flex items-center gap-2 text-xs font-bold text-[#F5B83D]" style={{ top: d.y }}>
            <span className="flex-1 h-px bg-[#F5B83D]/30" />
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#F5B83D]/10 border border-[#F5B83D]/30">
              {d.chapter.premium && <Crown size={13} strokeWidth={2.4} />} {$t("CAPÍTULO {0} · {1}", d.chapter.id, d.chapter.title)}
            </span>
            <span className="flex-1 h-px bg-[#F5B83D]/30" />
          </div>
        ))}

        {nodes.map((n, i) => n.type === "boss"
          ? <BossIsland key={`boss${n.chapter}`} boss={n} pos={pos[i]} onTap={tap} innerRef={i === focusIdx ? currentRef : null} />
          : <Island key={n.cat} region={n} pos={pos[i]} index={i} onTap={tap} innerRef={i === focusIdx ? currentRef : null} />)}

        {boatPos && (
          <div className="absolute" style={{ left: boatPos.x < MAP_W / 2 ? boatPos.x + 128 : boatPos.x - 108, top: boatPos.y + 22 }}>
            <Boat axo={store.axo} />
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed left-0 right-0 top-24 max-w-sm mx-auto px-6 z-20 vf-rise">
          <div className="rounded-2xl px-4 py-3 text-sm font-semibold text-white text-center border border-white/15" style={{ background: "rgba(40,16,40,.95)" }}>{toast}</div>
        </div>
      )}
      <MainQuest current={current} onPlay={onPlay} />
    </div>
  );
}
