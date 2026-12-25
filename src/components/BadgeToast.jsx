import React, { useEffect } from "react";
import { badgeById } from "../lib/challenge";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// Aviso "¡Nuevo logro!" arriba de todo (los logros de retos se ganan jugando; ver lib/challenge.js → BADGES).
export default function BadgeToast({ ids, onDone }) {
  const b = badgeById(ids[0]);
  useEffect(() => {
    if (!b) { onDone(); return undefined; }
    const t1 = setTimeout(() => sfx("claim"), 350);
    const t2 = setTimeout(onDone, 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [ids.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b) return null;
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[70] w-[92%] max-w-[360px] pointer-events-none" data-testid="badge-toast">
      <div className="bb-banner flex items-center gap-3 rounded-[20px] px-4 py-3 border border-[#F5B83D]/60 shadow-2xl"
        style={{ background: "linear-gradient(160deg,#3A2E10,#1A1830)" }}>
        <span className="text-[38px] leading-none">{b.emoji}</span>
        <span className="flex-1 min-w-0 text-left">
          <span className="block text-[11px] font-extrabold tracking-[.14em] text-[#F5B83D]">{$t("🏅 ¡NUEVO LOGRO!{0}", ids.length > 1 ? ` (+${ids.length - 1})` : "")}</span>
          <span className="block text-[16px] font-black text-white leading-tight">{b.name}</span>
          <span className="block text-[12px] text-[#C9D6E0] leading-snug">{b.text}</span>
        </span>
      </div>
    </div>
  );
}
