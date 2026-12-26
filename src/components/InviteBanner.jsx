import React from "react";
import { X } from "lucide-react";
import Axo from "./Axo";
import { GROUP_KINDS } from "../lib/challenge";
import { langTag } from "../lib/course";
import { $t } from "../lib/i18n";

export const inviteText = (c) => (c.live ? (c.game === "goal" ? $t("te reta a unos penales EN VIVO") : $t("te reta a un duelo EN VIVO")) : c.k ? $t("te invita: {0}", GROUP_KINDS[c.k].label) : $t("te reta a un 1 vs 1")) + (c.l ? ` · ${langTag(c.l)}` : "");

// Aviso de un reto que acaba de llegar de un amigo (una vez por reto).
export default function InviteBanner({ invite, onOpen, onClose }) {
  return (
    <div className="fixed top-0 left-0 right-0 max-w-sm mx-auto z-[25] px-3 pt-[max(10px,env(safe-area-inset-top))] vf-rise">
      <div className="flex items-center gap-2 rounded-[20px] border border-[#F5B83D]/60 pl-2.5 pr-1.5 py-2 shadow-2xl" style={{ background: "linear-gradient(160deg,#3A3270,#1B2145)" }}>
        <button onClick={onOpen} data-testid="invite-banner" className="flex-1 min-w-0 flex items-center gap-2.5 text-left">
          <Axo morph={invite.by.m} acc={invite.by.a} expr="wink" size={46} />
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-black text-white truncate">⚔️ {invite.by.n}</span>
            <span className="block text-[13px] text-[#D9D4F2] leading-tight">{inviteText(invite)}</span>
          </span>
          <span className="text-[12.5px] font-extrabold rounded-full px-3 py-1.5" style={{ background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" }}>{invite.live ? $t("Entrar") : $t("Jugar")}</span>
        </button>
        <button onClick={onClose} aria-label={$t("Cerrar")} className="w-9 h-9 flex items-center justify-center"><X size={17} color="#9FB3C2" /></button>
      </div>
    </div>
  );
}
