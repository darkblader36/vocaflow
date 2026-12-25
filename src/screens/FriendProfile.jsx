import React, { useState } from "react";
import { X, Swords, UserPlus, Trash2 } from "lucide-react";
import Axo from "../components/Axo";
import Tag from "../components/Tag";
import { bubbleSvg } from "../components/BubbleBattle";
import { FLAG, titleFor, BADGES, CHAPTER_SKIN_IDS } from "../lib/challenge";
import { levelFromXp } from "../lib/game";
import { daysBetween } from "../lib/dates";
import { cloudFriendRemove, cloudFriendByCode } from "../lib/cloud";
import { findRival } from "../lib/player";
import { sfx } from "../lib/sound";
import { $t, LANGS, locale } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
// Nombre del idioma que se aprende, en el idioma de quien mira.
function languageName(code) {
  try { const n = new Intl.DisplayNames([locale()], { type: "language" }).of(code); return n.charAt(0).toLocaleUpperCase(locale()) + n.slice(1); } catch (e) { return code.toUpperCase(); }
}
const Title = ({ children }) => <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2] mt-5 mb-2">{children}</p>;

// Perfil de un amigo (o de un rival): su Axo, marcador contigo, lo que aprende, su récord y sus logros.
// Los datos de avance (r.s) los manda su app al servidor y solo los ven sus amigos.
export default function FriendProfile({ store, who, onClose, onChallenge, onOpenBattle }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const r = findRival(store.rivals, who); // siempre lo más reciente (nombre, Axo, marcador)
  if (!r) return null;
  const s = r.s;
  const lead = r.w > r.l ? $t("¡Vas ganando!") : r.w < r.l ? $t("Va ganando {0}", r.name) : r.w + r.l + r.t > 0 ? $t("Van empatados") : $t("Todavía no se enfrentan");
  const last = r.seed != null ? store.challenges.played[String(r.seed)] : null;
  const streak = s?.kd && daysBetween(s.kd, store.today) <= 2 ? s.k : 0; // su racha, si su app la mandó hace poco
  const badges = BADGES.filter((b) => s?.g.includes(b.id));
  const act = async (fn) => { if (busy) return; setBusy(true); setMsg(""); if (!(await fn())) setMsg($t("Sin internet. Intenta otra vez.")); setBusy(false); };
  const add = () => act(async () => {
    if ((await cloudFriendByCode(r.u)) !== "friends") return false;
    sfx("collect"); store.addFriend({ n: r.name, u: r.u, m: r.m, a: r.a }, true); return true;
  });
  const remove = () => act(async () => {
    if (r.friend === "ok" && (await cloudFriendRemove(r.u)) === null) return false;
    store.dropFriend({ n: r.name, u: r.u }); onClose(); return true;
  });

  return (
    <div className="fixed inset-0 z-[43] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      <div className="flex items-center px-4 pt-3">
        <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-10">
        <div className="flex flex-col items-center text-center">
          <Axo morph={r.m} acc={r.a} expr="happy" size={140} full live />
          <p className="text-[26px] font-black mt-1 leading-tight">{r.name}<Tag u={r.u} /></p>
          {r.was && <p className="text-[12.5px] text-[#9FB3C2]">{$t("Antes: {0}", r.was)}</p>}
          {s && <p className="text-[13.5px] font-bold text-[#F5B83D] mt-0.5">{titleFor(s.w).title}</p>}
        </div>

        <div className="mt-4 rounded-[22px] border border-white/10 p-4 text-center" style={{ background: "linear-gradient(160deg, rgba(245,184,61,.14), rgba(108,196,255,.06))" }}>
          <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2]">{$t("USTEDES DOS")}</p>
          <div className="flex items-center justify-center gap-4 mt-1">
            <span className="flex-1 text-right"><b className="block text-[34px] font-black leading-none text-[#3FD0A8]">{r.w}</b><span className="text-[12px] font-bold text-[#C9D6E0]">{$t("Tú")}</span></span>
            <span className="text-2xl opacity-40">–</span>
            <span className="flex-1 min-w-0 text-left"><b className="block text-[34px] font-black leading-none text-[#FF8FAB]">{r.l}</b><span className="block truncate text-[12px] font-bold text-[#C9D6E0]">{r.name}</span></span>
          </div>
          <p className="text-[13px] font-bold mt-2">{lead}{r.t > 0 ? ` · ${r.t} ${r.t === 1 ? $t("empate") : $t("empates")}` : ""}</p>
          {last?.them && !last.fresh && <button onClick={() => onOpenBattle(String(r.seed))} className="text-[13px] text-[#6CC4FF] font-bold mt-1.5">{$t("Ver última batalla")}</button>}
        </div>
        <button onClick={() => onChallenge(r)} className="w-full mt-3 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><Swords size={19} /> {$t("Retar a {0}", r.name)}</button>
        {!r.friend && r.u && (
          <button onClick={add} disabled={busy} className="w-full mt-2 h-12 rounded-[18px] font-extrabold text-[15px] flex items-center justify-center gap-2 border border-[#3FD0A8]/50 bg-[#3FD0A8]/10 text-[#7FE8CB] disabled:opacity-50"><UserPlus size={18} /> {$t("Agregar a mis amigos")}</button>
        )}

        {s ? (
          <>
            {s.c.length > 0 && <Title>{$t("ESTÁ APRENDIENDO")}</Title>}
            <div className="flex flex-col gap-2">
              {s.c.map(([l, xp, words, mastered]) => (
                <div key={l} className="flex items-center gap-3 rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-2.5">
                  <span className="text-[28px] leading-none">{FLAG[LANGS[l].teaches]}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-extrabold">{languageName(LANGS[l].teaches)}</span>
                    <span className="block text-[12.5px] text-[#C9D6E0]">{$t("Palabras: {0} · Dominadas: {1}", words, mastered)}</span>
                  </span>
                  <span className="text-[12.5px] font-extrabold rounded-full px-2.5 py-1 bg-[#6CC4FF]/15 text-[#9FD8FF] whitespace-nowrap">{$t("Nv {0}", levelFromXp(xp).level)}</span>
                </div>
              ))}
            </div>
            <Title>{$t("SU RÉCORD")}</Title>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[["🔥", streak, streak === 1 ? $t("día de racha") : $t("días de racha")], ["🏆", s.w, $t("ganados")], ["⭐", s.bs, $t("mejor racha")], ["🫧", `${s.ch}/${CHAPTER_SKIN_IDS.length}`, $t("jefes vencidos")]].map(([e, v, t]) => (
                <div key={t} className="rounded-xl bg-white/[.06] py-2 px-1"><p className="text-[15px] font-black whitespace-nowrap">{e} {v}</p><p className="text-[10.5px] text-[#9FB3C2] font-semibold leading-tight">{t}</p></div>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-3 rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-2">
              <span className="w-11 h-11 relative flex-none" dangerouslySetInnerHTML={{ __html: bubbleSvg(s.b) }} />
              <span className="text-[13.5px] font-bold text-[#C9D6E0]">{$t("Su burbuja: ¡que no te la lance!")}</span>
            </div>
            {badges.length > 0 && (
              <>
                <Title>{$t("LOGROS · {0}/{1}", badges.length, BADGES.length)}</Title>
                <div className="flex flex-wrap gap-2">
                  {badges.map((b) => <span key={b.id} className="flex items-center gap-1.5 rounded-full pl-2 pr-3 py-1.5 text-[12.5px] font-bold border border-[#F5B83D]/45 bg-[#F5B83D]/12"><span className="text-lg leading-none">{b.emoji}</span>{b.name}</span>)}
                </div>
              </>
            )}
          </>
        ) : (
          <p className="text-[13.5px] text-[#9FB3C2] text-center mt-5 leading-snug">{r.friend ? $t("Cuando {0} abra la app, aquí verás lo que está aprendiendo y sus logros.", r.name) : $t("Si se agregan como amigos, verás lo que está aprendiendo y sus logros.")}</p>
        )}

        {msg && <p className="mt-3 text-[13.5px] font-bold text-center text-[#FFD0DC]">{msg}</p>}
        {r.friend && (asking ? (
          <div className="mt-6 rounded-[18px] border border-[#FF8FAB]/40 bg-[#FF8FAB]/10 p-3 text-center">
            <p className="text-[14px] font-bold">{$t("¿Quitar de tus amigos?")}</p>
            <div className="flex gap-2 mt-2.5">
              <button onClick={() => setAsking(false)} className="flex-1 h-11 rounded-2xl bg-white/[.08] font-extrabold text-[14px]">{$t("No")}</button>
              <button onClick={remove} disabled={busy} className="flex-1 h-11 rounded-2xl bg-[#FF8FAB]/25 text-[#FFB3C6] font-extrabold text-[14px] disabled:opacity-50">{$t("Quitar")}</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAsking(true)} className="w-full mt-6 h-11 text-[13.5px] font-bold text-[#9FB3C2] flex items-center justify-center gap-1.5"><Trash2 size={14} /> {$t("Quitar amigo")}</button>
        ))}
      </div>
    </div>
  );
}
