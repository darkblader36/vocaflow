import React, { useState } from "react";
import { Check, Send } from "lucide-react";
import Axo from "./Axo";
import Tag from "./Tag";
import { friendList } from "../lib/friends";
import { cloudChallengeSend } from "../lib/cloud";
import { sfx } from "../lib/sound";
import { friendNote } from "./ChallengeLang";
import { $t, lang } from "../lib/i18n";

const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const JADE = { background: "#3FD0A8", color: "#08322A" };

// Mandar un reto directo a la app de un amigo (sin enlace).
// to = { código: equipo o true } ya mandados; team = mi equipo en 2 vs 2 (se elige a cuál invitar); single: solo a uno (1 vs 1).
export default function SendToFriends({ store, id, course = lang, to = {}, team = null, single = false, phrase = null, only = null, onSent }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const done = Object.keys(to);
  let friends = friendList(store).filter((r) => r.friend === "ok");
  if (single && done.length) friends = friends.filter((r) => to[r.u]);
  else if (only) friends = friends.filter((r) => r.u === only);
  if (!id || !friends.length) return null;

  const send = async (r, t) => {
    if (busy) return;
    setBusy(r.u); setError("");
    const res = await cloudChallengeSend(id, r.u, { l: course, tm: t, x: phrase });
    setBusy(null);
    if (res === "sent") { sfx("throw"); onSent(r, t); }
    else setError(res === "gone" ? $t("Este reto ya venció.") : res === "not_friends" ? $t("{0} ya no está en tu lista de amigos.", r.name) : $t("No se pudo mandar. Usa el enlace o intenta otra vez."));
  };
  const Btn = ({ r, t, label, style }) => (
    <button data-nosfx onClick={() => send(r, t)} disabled={!!busy} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold flex items-center gap-1 disabled:opacity-50 whitespace-nowrap" style={style}>
      {!t && <Send size={13} />} {busy === r.u ? "…" : label}
    </button>
  );
  return (
    <div className="w-full mt-4 text-left">
      <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2] mb-2">{$t("DIRECTO A SU APP")}</p>
      <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto">
        {friends.map((r) => (
          <div key={r.u} className="flex items-center gap-2.5 rounded-[18px] bg-white/[.06] border border-white/10 px-3 py-2">
            <Axo morph={r.m} acc={r.a} size={40} />
            <span className="flex-1 min-w-0">
              <span className="block text-[14.5px] font-extrabold truncate">{r.name}<Tag u={r.u} /></span>
              {!to[r.u] && friendNote(r, course) && <span className="block text-[11.5px] font-semibold text-[#FFC37A] leading-tight">{friendNote(r, course)}</span>}
            </span>
            {to[r.u] ? (
              <span className="flex items-center gap-1 text-[12.5px] font-extrabold text-[#7FE8CB]"><Check size={15} strokeWidth={3} /> {$t("Enviado")}</span>
            ) : team ? (
              <>
                <Btn r={r} t={team} label={$t("Mi equipo")} style={JADE} />
                <Btn r={r} t={team === "A" ? "B" : "A"} label={$t("Rival")} style={GOLD} />
              </>
            ) : <Btn r={r} label={$t("Enviar")} style={GOLD} />}
          </div>
        ))}
      </div>
      {single && done.length > 0 && <p className="text-[13px] font-bold text-[#BFF3E3] mt-2">{$t("✅ Ya le llegó. Te avisaremos aquí cuando juegue.")}</p>}
      {error && <p className="text-[13px] font-bold text-[#FFD0DC] mt-2">{error}</p>}
    </div>
  );
}
