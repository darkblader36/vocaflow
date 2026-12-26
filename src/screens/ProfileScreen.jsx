import React, { useEffect, useState } from "react";
import { Flame, Zap, Shell, Star, Crown, Layers, Lock, Music, Volume2, Trophy, ChevronDown, BarChart3, Wrench } from "lucide-react";
import Axo from "../components/Axo";
import { DAILY_GOALS } from "./OnboardingScreen";
import ShareCard from "../components/ShareCard";
import { WORDS, CERTIFICATES } from "../data/words";
import { starsFor } from "../lib/game";
import { bossSvg } from "../lib/bosses";
import { CHAPTERS, PREMIUM_SUMMARY, bossAl, bossEl } from "../data/regions";
import { repairSound } from "../lib/audio";
import { getSettings, setSetting, onSettings, sfx } from "../lib/sound";
import { accountInfo, cloudIsStatsOwner } from "../lib/cloud";
import LangPicker from "../components/LangPicker";
import { $t } from "../lib/i18n";
import { playerId } from "../lib/player";
import Tag from "../components/Tag";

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
export default function ProfileScreen({ store, onOpenPaywall, onResetProgress, onOpenAccount, onOpenStats }) {
  const { cards, isPremium, level, axo } = store;
  const [settings, setSettings] = useState(getSettings);
  const [repaired, setRepaired] = useState(false);
  const [openCert, setOpenCert] = useState(null);
  useEffect(() => onSettings(setSettings), []);

  // Reporte de uso: el servidor dice si esta es la cuenta del dueño.
  const [owner, setOwner] = useState(false);
  useEffect(() => { if (accountInfo().saved) cloudIsStatsOwner().then((x) => setOwner(x === true)); }, []);

  const available = WORDS.filter((w) => isPremium || w.free);
  const collected = available.filter((w) => cards[w.id].stage !== "new").length;
  const mastered = available.filter((w) => cards[w.id].stage === "mastered").length;
  const stars = Object.values(store.examResults).reduce((sum, pct) => sum + starsFor(pct), 0);

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <p className="text-[30px] font-extrabold">{$t("Perfil")}</p>

      {/* Cabecera */}
      <div className="mt-3 rounded-[22px] border border-white/10 p-4 flex items-center gap-4"
        style={{ background: "linear-gradient(160deg, rgba(63,208,168,.14), rgba(108,196,255,.06))" }}>
        <div className="w-[84px] h-[84px] rounded-full flex-none flex items-center justify-center" style={{ background: "radial-gradient(circle, #1F5670, #0D2131)" }}>
          <Axo morph={axo.morph} acc={axo.acc} size={80} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-extrabold truncate">{axo.name}<Tag u={playerId()} /></p>
          <p className="text-[13px] font-semibold text-[#9FB3C2]">{$t("Nivel {0} · {1}", level.level, isPremium ? $t("Premium") : $t("Plan gratis"))}</p>
          <div className="h-2 rounded-full bg-white/10 mt-2 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${(level.into / level.need) * 100}%`, background: "linear-gradient(90deg,#3FD0A8,#6CC4FF)" }} />
          </div>
          <p className="text-[11.5px] font-semibold text-[#9FB3C2] mt-1">{$t("{0} / {1} XP para el nivel {2}", level.into, level.need, level.level + 1)}</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <Stat icon={Flame} color="#FF9F5A" value={store.streak} label={store.streak === 1 ? $t("día de racha") : $t("días de racha")} />
        <Stat icon={Zap} color="#6CC4FF" value={store.xp} label={$t("XP total")} />
        <Stat icon={Shell} color="#F5B83D" value={store.shells} label={$t("conchas")} />
        <Stat icon={Layers} color="#3FD0A8" value={`${collected}/${available.length}`} label={$t("cartas")} />
        <Stat icon={Crown} color="#F5B83D" value={mastered} label={$t("dominadas")} />
        <Stat icon={Star} color="#F5B83D" value={stars} label={$t("estrellas")} />
      </div>

      {/* Guardar mi progreso (cuenta) */}
      {onOpenAccount && (() => {
        const acc = accountInfo();
        const on = acc.saved && !acc.expired;
        return (
          <button onClick={onOpenAccount} className="mt-3 w-full rounded-[20px] p-4 flex items-center gap-3 text-left border"
            style={on ? { background: "rgba(63,208,168,.08)", borderColor: "rgba(63,208,168,.35)" } : { background: "linear-gradient(160deg, rgba(108,196,255,.16), rgba(63,208,168,.06))", borderColor: "rgba(108,196,255,.45)" }}>
            <span className="text-2xl">{on ? "☁️" : "💾"}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[15px] font-extrabold">{on ? $t("Progreso guardado") : acc.expired ? $t("Vuelve a entrar a tu cuenta") : $t("Guardar mi progreso")}</span>
              <span className="block text-[12.5px] text-[#C9D6E0]">{on ? (acc.email || $t("Tu cuenta")) : $t("Juegas como invitado. Guárdalo en una cuenta para no perderlo.")}</span>
            </span>
            <span className="text-[#9FB3C2] text-lg">›</span>
          </button>
        );
      })()}

      {owner && (
        <button onClick={onOpenStats} className="mt-3 w-full rounded-[20px] p-4 flex items-center gap-3 text-left bg-white/[.05] border border-white/10">
          <BarChart3 size={22} color="#3FD0A8" strokeWidth={2.4} />
          <span className="flex-1 text-[15px] font-extrabold">Datos de la app</span>
          <span className="text-[#9FB3C2] text-lg">›</span>
        </button>
      )}

      {/* Certificados */}
      <p className="text-lg font-extrabold mt-6 mb-2">{$t("Certificados")}</p>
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
                  {unlocked ? <span className="block w-[36px] h-[36px]" dangerouslySetInnerHTML={{ __html: bossSvg(ch.id, { size: 36, head: true }) }} /> : <Lock size={17} color="#7F95A6" strokeWidth={2.4} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold truncate">{$t("Capítulo {0} · {1}", ch.id, ch.title)}</p>
                  <p className={`text-xs font-semibold ${unlocked ? "text-[#FF8FAB]" : "text-[#9FB3C2]"}`}>
                    {unlocked ? $t("Venciste {0} · {1}% · Toca para compartirlo", bossAl(ch.boss.name), rec.best) : $t("Vence su examen final con 80%{0}", ch.premium && !isPremium ? $t(" (Premium)") : "")}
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
                  <p className="text-[15px] font-bold">{$t("{0} palabras dominadas", n)}</p>
                  {unlocked ? (
                    <p className="text-xs font-semibold text-[#F5B83D]">{$t("¡Conseguido! Toca para compartirlo")}</p>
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
      <p className="text-xs text-[#9FB3C2] mt-2">{$t("Una palabra queda dominada cuando la aciertas en 4 repasos seguidos, repartidos en unas 2 semanas.")}</p>

      {/* Premium */}
      {!isPremium && (
        <button onClick={onOpenPaywall} className="mt-6 w-full rounded-[20px] p-4 flex items-center gap-3 text-left"
          style={{ background: "linear-gradient(135deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.25)" }}>
          <Crown size={26} color="#3A2600" strokeWidth={2.4} />
          <div className="flex-1 text-[#3A2600]">
            <p className="font-extrabold">{$t("Pasar a Premium")}</p>
            <p className="text-xs font-semibold opacity-80">{$t("Capítulos {0} a {1}: {2} palabras más", PREMIUM_SUMMARY.firstChapter, PREMIUM_SUMMARY.lastChapter, PREMIUM_SUMMARY.words)}</p>
          </div>
        </button>
      )}

      {/* Ajustes */}
      <p className="text-lg font-extrabold mt-6 mb-2">{$t("Ajustes")}</p>
      <div className="rounded-[20px] bg-white/[.05] border border-white/10 divide-y divide-white/10">
        <Toggle icon={Music} label={$t("Música")} on={settings.music} onChange={(v) => setSetting("music", v)} />
        <Toggle icon={Volume2} label={$t("Efectos de sonido")} on={settings.sfx} onChange={(v) => { setSetting("sfx", v); if (v) sfx("tap"); }} />
        <div>
          <button data-nosfx data-testid="repair-sound" onClick={() => { repairSound(); setRepaired(true); }} className="w-full flex items-center gap-3 px-4 py-3.5 text-left">
            <Wrench size={19} color="#9FB3C2" strokeWidth={2.2} />
            <span className="flex-1 text-[15px] font-semibold">{$t("¿No se oye nada?")}</span>
            <span className="rounded-xl px-3 py-1.5 text-[13px] font-bold bg-[#3FD0A8] text-[#0B1C29]">{$t("Reparar sonido")}</span>
          </button>
          {repaired && (
            <p className="text-[12.5px] text-[#9FB3C2] px-4 pb-3.5 -mt-1">
              {$t("Listo, ya debe oírse.")} <a href="./sonido.html" className="font-bold underline text-[#6CC4FF]">{$t("¿Sigue sin oírse? Haz la prueba de sonido")}</a>
            </p>
          )}
        </div>
        <div>
          <Toggle icon={BarChart3} label={$t("Ayudar a mejorar la app")} on={settings.stats} onChange={(v) => setSetting("stats", v)} />
          <p className="text-[12px] text-[#9FB3C2] px-4 pb-3.5 -mt-1.5">{$t("Manda datos de uso anónimos, sin tu nombre ni tu correo.")}</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-[15px] font-semibold">{$t("🎯 Meta diaria")}</p>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {DAILY_GOALS.map((d) => (
              <button key={d.n} onClick={() => store.setDailyGoal(d.n)} aria-pressed={store.dailyGoal === d.n}
                className={`rounded-xl py-2 text-sm font-bold border ${store.dailyGoal === d.n ? "bg-[#3FD0A8] text-[#0B1C29] border-[#3FD0A8]" : "border-white/15 text-[#C9D6E0]"}`}>
                {d.n}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-[#9FB3C2] mt-2">{$t("Palabras por día (aprendidas o repasadas).")}</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-[15px] font-semibold">{$t("🌐 Mi idioma")}</p>
          <LangPicker className="mt-2.5" />
          <p className="text-[12px] text-[#9FB3C2] mt-2">{$t("Cambia los textos y las traducciones. Tu progreso no se pierde.")}</p>
        </div>
      </div>

      <button
        onClick={() => { if (window.confirm($t("¿Borrar tu progreso en este idioma? Tu nombre, tu Axo, tus conchas y tus amigos se conservan. Esta acción no se puede deshacer."))) onResetProgress(); }}
        className="w-full mt-6 py-3 rounded-2xl text-sm font-bold text-[#FF8FAB] border border-[#FF8FAB]/40"
      >
        {$t("Borrar progreso")}
      </button>
      <p className="text-center text-[11px] text-[#7F95A6] mt-4">{$t("Música y efectos de sonido originales de VocaFlow")}</p>
    </div>
  );
}
