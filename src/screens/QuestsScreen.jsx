import React, { useState } from "react";
import { Shell, Zap, Flag, Check, Gift, Play } from "lucide-react";
import Axo from "../components/Axo";
import { regionStates, chapterBosses, bossAl } from "../data/regions";
import { hoursToMidnight, daysToNextWeek } from "../lib/dates";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

function Reward({ q }) {
  return (
    <span className="flex gap-1.5">
      <i className="not-italic flex items-center gap-0.5 bg-white/[.08] px-1.5 py-0.5 rounded-full text-[#EAF2F7] font-bold">
        <Zap size={11} color="#6CC4FF" fill="#6CC4FF" />{q.xp}
      </i>
      <i className="not-italic flex items-center gap-0.5 bg-white/[.08] px-1.5 py-0.5 rounded-full text-[#EAF2F7] font-bold">
        <Shell size={11} color="#F5B83D" strokeWidth={2.4} />{q.shells}
      </i>
    </span>
  );
}

function QuestRow({ q, onClaim }) {
  const pct = Math.round((q.progress / q.target) * 100);
  const ready = q.done && !q.claimed;
  return (
    <div className="flex items-center gap-3 rounded-[18px] px-3 py-2.5 border"
      style={{
        background: ready ? "rgba(245,184,61,.1)" : "rgba(255,255,255,.06)",
        borderColor: ready ? "rgba(245,184,61,.6)" : "rgba(255,255,255,.09)",
        opacity: q.claimed ? 0.6 : 1,
      }}>
      <div className="w-[42px] h-[42px] rounded-[14px] bg-white/[.08] flex items-center justify-center text-[22px] flex-none">{q.emoji}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold">{q.title}</p>
        <div className="h-[7px] rounded-full bg-white/10 mt-1.5 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: q.done ? "#F5B83D" : "#3FD0A8" }} />
        </div>
        <div className="flex justify-between items-center mt-1 text-[11.5px] text-[#9FB3C2] font-semibold">
          <span>{q.progress}/{q.target}</span>
          <Reward q={q} />
        </div>
      </div>
      {ready && (
        <button data-nosfx onClick={() => onClaim(q)} className="flex-none bg-[#F5B83D] text-[#3A2600] font-extrabold text-[13px] px-3 py-2.5 rounded-xl"
          style={{ boxShadow: "0 0 18px rgba(245,184,61,.5)" }}>
          {$t("Reclamar")}
        </button>
      )}
      {q.claimed && <span className="flex-none flex items-center gap-1 text-xs font-bold text-[#3FD0A8]"><Check size={14} strokeWidth={3} /> {$t("Hecha")}</span>}
    </div>
  );
}

// Pestaña Misiones: historia (misión principal), diarias, semanales y cofre semanal.
export default function QuestsScreen({ store, onPlay }) {
  const { quests } = store;
  const [toast, setToast] = useState(null);
  const regions = regionStates(store);
  const bosses = chapterBosses({ regions, chapterExams: store.chapterExams, cards: store.cards, isPremium: store.isPremium, today: store.today });
  // Si el capítulo ya está completo, la historia sigue con su examen final.
  const bossNow = bosses.find((b) => b.state === "ready" || b.state === "cooldown");
  const region = regions.find((r) => r.state === "current");
  const current = bossNow && (!region || region.chapter > bossNow.chapter) ? { type: "boss", ...bossNow } : region;

  const showToast = (content) => {
    setToast(content);
    setTimeout(() => setToast(null), 2200);
  };
  const claim = (q) => {
    store.claimQuest(q);
    sfx("claim");
    showToast(<>{$t("¡Misión cumplida!")} <b>+{q.xp} XP</b> · <b>{$t("+{0} conchas", q.shells)}</b></>);
  };
  const openChest = () => {
    const reward = quests.chest.reward;
    store.openChest();
    sfx("chest");
    showToast(reward.item ? <>{$t("🎁 ¡Nuevo accesorio para Axo:")} <b>{reward.item.name}</b>!</> : <>🎁 ¡<b>{$t("+{0} conchas", reward.shells)}</b>!</>);
  };

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <div className="flex justify-between items-center">
        <p className="text-[30px] font-extrabold">{$t("Misiones")}</p>
        <div className="flex items-center gap-1.5 bg-white/[.07] border border-white/10 px-2.5 py-1.5 rounded-xl text-sm font-bold">
          <Shell size={16} color="#F5B83D" strokeWidth={2.2} />{store.shells}
        </div>
      </div>

      {/* Historia */}
      <div className="mt-4 flex gap-3 items-center rounded-[22px] p-3.5 border border-[#F5B83D]/35"
        style={{ background: "linear-gradient(135deg, rgba(245,184,61,.22), rgba(255,143,171,.12))" }}>
        <div className="flex-none"><Axo morph={store.axo.morph} acc={store.axo.acc} size={70} /></div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[11px] font-extrabold tracking-[.12em] text-[#F5B83D]"><Flag size={12} strokeWidth={2.6} /> {$t("HISTORIA · CAPÍTULO {0}", current?.chapter ?? 1)}</p>
          {current ? (
            <>
              <p className="text-[15px] font-extrabold leading-snug mt-1">{current.story}</p>
              <button onClick={() => onPlay(current)} className="mt-2 flex items-center gap-1 bg-[#3FD0A8] text-[#08322A] text-[13px] font-extrabold px-3 py-1.5 rounded-xl">
                <Play size={13} fill="#08322A" strokeWidth={2} /> {current.type === "boss" ? (current.state === "cooldown" ? $t("Repasar para retarlo") : $t("Retar {0}", bossAl(current.name))) : $t("Ir a {0}", current.name)}
              </button>
            </>
          ) : (
            <p className="text-[15px] font-extrabold leading-snug mt-1">{$t("¡Axo exploró todo el capítulo! Más regiones en Premium.")}</p>
          )}
        </div>
      </div>

      <div className="flex justify-between items-baseline mt-5 mb-2">
        <p className="text-[17px] font-bold">{$t("Diarias")}</p>
        <span className="text-xs text-[#9FB3C2] font-semibold">{$t("Se renuevan en {0} h", hoursToMidnight())}</span>
      </div>
      <div className="flex flex-col gap-2">{quests.daily.map((q) => <QuestRow key={q.key} q={q} onClaim={claim} />)}</div>

      <div className="flex justify-between items-baseline mt-5 mb-2">
        <p className="text-[17px] font-bold">{$t("Semanales")}</p>
        <span className="text-xs text-[#9FB3C2] font-semibold">{$t("Terminan en {0} {1}", daysToNextWeek(store.today), daysToNextWeek(store.today) === 1 ? $t("día") : $t("días"))}</span>
      </div>
      <div className="flex flex-col gap-2">{quests.weekly.map((q) => <QuestRow key={q.key} q={q} onClaim={claim} />)}</div>

      {/* Cofre semanal */}
      <div className="mt-3 rounded-[18px] px-3.5 py-3 border border-dashed border-white/15 bg-white/[.04]">
        <div className="flex items-center gap-3">
          <span className="text-[32px]" style={{ filter: quests.chest.opened ? "grayscale(1) opacity(.5)" : "none" }}>🎁</span>
          <div className="flex-1">
            <p className="text-sm font-bold">{$t("Cofre semanal")}</p>
            <p className="text-xs text-[#9FB3C2] mt-0.5">
              {quests.chest.opened ? $t("Ya lo abriste. ¡Vuelve la próxima semana!")
                : <>{$t("Completa las 3 semanales ({0}/3) · Premio:", quests.chest.claimedCount)} <b className="text-[#FFC2D2]">{quests.chest.reward.item ? quests.chest.reward.item.name : $t("{0} conchas", quests.chest.reward.shells)}</b></>}
            </p>
          </div>
          {quests.chest.ready && (
            <button data-nosfx onClick={openChest} className="flex-none flex items-center gap-1 bg-[#FF8FAB] text-[#3A0A18] font-extrabold text-[13px] px-3 py-2.5 rounded-xl"
              style={{ boxShadow: "0 0 18px rgba(255,143,171,.5)" }}>
              <Gift size={14} strokeWidth={2.5} /> {$t("Abrir")}
            </button>
          )}
        </div>
        <div className="flex gap-1.5 mt-2.5">
          {[0, 1, 2].map((i) => <i key={i} className="flex-1 h-2 rounded-full" style={{ background: i < quests.chest.claimedCount ? "#F5B83D" : "rgba(255,255,255,.1)" }} />)}
        </div>
      </div>

      {toast && (
        <div className="fixed left-0 right-0 bottom-[100px] max-w-sm mx-auto px-4 z-30 animate-[fadeIn_0.2s_ease]">
          <div className="rounded-2xl px-4 py-3 text-sm text-center text-[#3A2600] bg-[#F5B83D] shadow-2xl">{toast}</div>
        </div>
      )}
    </div>
  );
}
