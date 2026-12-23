import React, { useEffect, useState } from "react";
import { Flame, Zap, Shell, Star, Crown, Layers, Lock, Music, Volume2, Trophy, ChevronDown, Swords } from "lucide-react";
import Axo from "../components/Axo";
import { DAILY_GOALS } from "./OnboardingScreen";
import ShareCard from "../components/ShareCard";
import { WORDS, CERTIFICATES } from "../data/words";
import { starsFor } from "../lib/game";
import { CHAPTERS, PREMIUM_SUMMARY } from "../data/regions";
import { getSettings, setSetting, onSettings, sfx } from "../lib/sound";

function Toggle({ on, onChange, label, icon: Icon }) {
  return (
    <button data-nosfx onClick={() => onChange(!on)} className="w-full flex items-center gap-3 px-4 py-3.5">
      <Icon size={19} color="#9FB3C2" strokeWidth={2.2} />
      <span className="flex-1 text-left text-[15px] font-semibold">{label}</span>
      <span className="w-12 h-7 rounded-full p-0.5 transition-colors" style={{ background: on ? "#3FD0A8" : "rgba(255,255,255,.15)" }}>
        <span className="block w-6 h-6 rounded-full bg-white transition-transform" style={{ transform: on ? "translateX(20px)" : "none" }} />
      </span>
    </button>
  );
}

function Stat({ icon: Icon, color, value, label }) {
  return (
    <div className="rounded-2xl bg-white/[.05] border border-white/10 py-3 flex flex-col items-center">
      <Icon size={18} color={color} strokeWidth={2.4} fill={Icon === Zap || Icon === Star ? color : "none"} />
      <p className="text-xl font-extrabold mt-1">{value}</p>
      <p className="text-[11px] font-semibold text-[#9FB3C2]">{label}</p>
    </div>
  );
}

// Pestaña Perfil: nivel, estadísticas, certificados y ajustes.
export default function ProfileScreen({ store, onOpenPaywall, onResetProgress, onChallenge }) {
  const { cards, isPremium, level, axo } = store;
  const [settings, setSettings] = useState(getSettings);
  const [openCert, setOpenCert] = useState(null);
  useEffect(() => onSettings(setSettings), []);

  const available = WORDS.filter((w) => isPremium || w.free);
  const collected = available.filter((w) => cards[w.id].stage !== "new").length;
  const mastered = available.filter((w) => cards[w.id].stage === "mastered").length;
  const stars = Object.values(store.examResults).reduce((sum, pct) => sum + starsFor(pct), 0);

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <p className="text-[30px] font-extrabold">Perfil</p>

      {/* Cabecera */}
      <div className="mt-3 rounded-[22px] border border-white/10 p-4 flex items-center gap-4"
        style={{ background: "linear-gradient(160deg, rgba(63,208,168,.14), rgba(108,196,255,.06))" }}>
        <div className="w-[84px] h-[84px] rounded-full flex-none flex items-center justify-center" style={{ background: "radial-gradient(circle, #1F5670, #0D2131)" }}>
          <Axo morph={axo.morph} acc={axo.acc} size={80} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-extrabold truncate">{axo.name}</p>
          <p className="text-[13px] font-semibold text-[#9FB3C2]">Nivel {level.level} · {isPremium ? "Premium" : "Plan gratis"}</p>
          <div className="h-2 rounded-full bg-white/10 mt-2 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${(level.into / level.need) * 100}%`, background: "linear-gradient(90deg,#3FD0A8,#6CC4FF)" }} />
          </div>
          <p className="text-[11.5px] font-semibold text-[#9FB3C2] mt-1">{level.into} / {level.need} XP para el nivel {level.level + 1}</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <Stat icon={Flame} color="#FF9F5A" value={store.streak} label={store.streak === 1 ? "día de racha" : "días de racha"} />
        <Stat icon={Zap} color="#6CC4FF" value={store.xp} label="XP total" />
        <Stat icon={Shell} color="#F5B83D" value={store.shells} label="conchas" />
        <Stat icon={Layers} color="#3FD0A8" value={`${collected}/${available.length}`} label="cartas" />
        <Stat icon={Crown} color="#F5B83D" value={mastered} label="dominadas" />
        <Stat icon={Star} color="#F5B83D" value={stars} label="estrellas" />
      </div>

      {/* Reto 1 vs 1 por enlace */}
      <button onClick={onChallenge} className="mt-3 w-full rounded-[20px] p-4 flex items-center gap-3 text-left border border-[#F5B83D]/40"
        style={{ background: "linear-gradient(160deg, rgba(245,184,61,.18), rgba(255,143,171,.08))" }}>
        <span className="w-11 h-11 rounded-2xl flex-none flex items-center justify-center bg-[#F5B83D]/20"><Swords size={22} color="#F5B83D" /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-extrabold">Retar a un amigo</span>
          <span className="block text-[12.5px] text-[#C9D6E0]">10 preguntas con tus palabras. Mándale el enlace y a ver quién gana.</span>
        </span>
      </button>

      {/* Historial de retos contra cada amigo */}
      {(() => {
        const rows = Object.values(store.rivals).sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 6);
        const waiting = Object.keys(store.challenges.sent || {}).filter((k) => !store.challenges.played[k]?.them).length;
        if (!rows.length && !waiting) return null;
        return (
          <div className="mt-2 rounded-[20px] bg-white/[.05] border border-white/10 px-4 py-3">
            <p className="text-[13px] font-extrabold text-[#F5B83D] tracking-[.08em]">MIS RETOS</p>
            {rows.map((r) => {
              const lead = r.w > r.l ? "#3FD0A8" : r.w < r.l ? "#FF8FAB" : "#C9D6E0";
              return (
                <div key={r.name} className="flex items-center gap-2 mt-2 text-[14px]">
                  <span className="flex-1 font-bold truncate">vs {r.name}</span>
                  <span className="font-black tabular-nums" style={{ color: lead }}>{r.w} – {r.l}</span>
                  {r.t > 0 && <span className="text-[12px] text-[#9FB3C2]">({r.t} {r.t === 1 ? "empate" : "empates"})</span>}
                </div>
              );
            })}
            {waiting > 0 && (
              <p className="text-[12.5px] text-[#9FB3C2] mt-2.5 leading-snug">
                ⏳ {waiting === 1 ? "1 reto espera" : `${waiting} retos esperan`} respuesta. Verás quién ganó cuando tu amigo te mande su resultado con el botón "Mandarle el resultado".
              </p>
            )}
          </div>
        );
      })()}

      {/* Certificados */}
      <p className="text-lg font-extrabold mt-6 mb-2">Certificados</p>
      {/* Capítulos completados (examen final vencido) */}
      <div className="flex flex-col gap-2 mb-2">
        {CHAPTERS.map((ch) => {
          const rec = store.chapterExams[ch.id];
          const unlocked = !!rec?.passed;
          const key = `ch${ch.id}`;
          const open = openCert === key;
          return (
            <div key={key} className="rounded-[18px] border overflow-hidden"
              style={{ background: unlocked ? "rgba(255,143,171,.1)" : "rgba(255,255,255,.05)", borderColor: unlocked ? "rgba(255,143,171,.5)" : "rgba(255,255,255,.1)" }}>
              <button onClick={() => unlocked && setOpenCert(open ? null : key)} className="w-full flex items-center gap-3 px-3 py-3 text-left">
                <div className="w-[42px] h-[42px] rounded-[14px] flex items-center justify-center flex-none text-[22px]" style={{ background: unlocked ? "rgba(255,143,171,.2)" : "rgba(255,255,255,.07)" }}>
                  {unlocked ? ch.boss.emoji : <Lock size={17} color="#7F95A6" strokeWidth={2.4} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold truncate">Capítulo {ch.id} · {ch.title}</p>
                  <p className={`text-xs font-semibold ${unlocked ? "text-[#FF8FAB]" : "text-[#9FB3C2]"}`}>
                    {unlocked ? `Venciste al ${ch.boss.name} · ${rec.best}% · Toca para compartirlo` : `Vence su examen final con 80%${ch.premium && !isPremium ? " (Premium)" : ""}`}
                  </p>
                </div>
                {unlocked && <ChevronDown size={18} color="#FF8FAB" className={`transition-transform ${open ? "rotate-180" : ""}`} />}
              </button>
              {open && (
                <div className="px-4 pb-4">
                  <ShareCard kind="chapter" axo={axo} pct={rec.best} chapterId={ch.id} chapterTitle={ch.title} bossName={ch.boss.name}
                    correct={Math.round((rec.best / 100) * 30)} total={30} level={level.level} streak={store.streak} words={collected} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-2">
        {CERTIFICATES.map((n) => {
          const unlocked = mastered >= n;
          const open = openCert === n;
          return (
            <div key={n} className="rounded-[18px] border overflow-hidden"
              style={{ background: unlocked ? "rgba(245,184,61,.1)" : "rgba(255,255,255,.05)", borderColor: unlocked ? "rgba(245,184,61,.5)" : "rgba(255,255,255,.1)" }}>
              <button onClick={() => unlocked && setOpenCert(open ? null : n)} className="w-full flex items-center gap-3 px-3 py-3 text-left">
                <div className="w-[42px] h-[42px] rounded-[14px] flex items-center justify-center flex-none" style={{ background: unlocked ? "rgba(245,184,61,.2)" : "rgba(255,255,255,.07)" }}>
                  {unlocked ? <Trophy size={20} color="#F5B83D" strokeWidth={2.4} /> : <Lock size={17} color="#7F95A6" strokeWidth={2.4} />}
                </div>
                <div className="flex-1">
                  <p className="text-[15px] font-bold">{n} palabras dominadas</p>
                  {unlocked ? (
                    <p className="text-xs font-semibold text-[#F5B83D]">¡Conseguido! Toca para compartirlo</p>
                  ) : (
                    <>
                      <div className="h-[6px] rounded-full bg-white/10 mt-1.5 overflow-hidden">
                        <div className="h-full rounded-full bg-[#3FD0A8]" style={{ width: `${(mastered / n) * 100}%` }} />
                      </div>
                      <p className="text-[11.5px] font-semibold text-[#9FB3C2] mt-1">{mastered}/{n}</p>
                    </>
                  )}
                </div>
                {unlocked && <ChevronDown size={18} color="#F5B83D" className={`transition-transform ${open ? "rotate-180" : ""}`} />}
              </button>
              {open && (
                <div className="px-4 pb-4">
                  <ShareCard kind="cert" count={n} name={axo.name} axo={axo} level={level.level} streak={store.streak} words={collected} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[#9FB3C2] mt-2">Una palabra queda dominada cuando la aciertas en 4 repasos seguidos, repartidos en unas 2 semanas.</p>

      {/* Premium */}
      {!isPremium && (
        <button onClick={onOpenPaywall} className="mt-6 w-full rounded-[20px] p-4 flex items-center gap-3 text-left"
          style={{ background: "linear-gradient(135deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.25)" }}>
          <Crown size={26} color="#3A2600" strokeWidth={2.4} />
          <div className="flex-1 text-[#3A2600]">
            <p className="font-extrabold">Pasar a Premium</p>
            <p className="text-xs font-semibold opacity-80">Capítulos {PREMIUM_SUMMARY.firstChapter} a {PREMIUM_SUMMARY.lastChapter}: {PREMIUM_SUMMARY.words} palabras más</p>
          </div>
        </button>
      )}

      {/* Ajustes */}
      <p className="text-lg font-extrabold mt-6 mb-2">Ajustes</p>
      <div className="rounded-[20px] bg-white/[.05] border border-white/10 divide-y divide-white/10">
        <Toggle icon={Music} label="Música" on={settings.music} onChange={(v) => setSetting("music", v)} />
        <Toggle icon={Volume2} label="Efectos de sonido" on={settings.sfx} onChange={(v) => { setSetting("sfx", v); if (v) sfx("tap"); }} />
        <div className="px-4 py-3.5">
          <p className="text-[15px] font-semibold">🎯 Meta diaria</p>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {DAILY_GOALS.map((d) => (
              <button key={d.n} onClick={() => store.setDailyGoal(d.n)} aria-pressed={store.dailyGoal === d.n}
                className={`rounded-xl py-2 text-sm font-bold border ${store.dailyGoal === d.n ? "bg-[#3FD0A8] text-[#0B1C29] border-[#3FD0A8]" : "border-white/15 text-[#C9D6E0]"}`}>
                {d.n}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-[#9FB3C2] mt-2">Palabras por día (aprendidas o repasadas).</p>
        </div>
      </div>

      <button
        onClick={() => { if (window.confirm("¿Borrar todo tu progreso? Esta acción no se puede deshacer.")) onResetProgress(); }}
        className="w-full mt-6 py-3 rounded-2xl text-sm font-bold text-[#FF8FAB] border border-[#FF8FAB]/40"
      >
        Borrar progreso
      </button>
      <p className="text-center text-[11px] text-[#7F95A6] mt-4">Música y efectos de sonido originales de VocaFlow</p>
    </div>
  );
}
