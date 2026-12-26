import React, { useEffect, useRef, useState } from "react";
import Axo from "./Axo";
import Tag from "./Tag";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";
import { friendList } from "../lib/friends";
import { askOnline, inviteFriend, cancelInvite } from "../lib/liveDuel";

const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };

// Amigos para invitar a una sala en vivo: quién está conectado y botón "Invitar". here = códigos de quienes ya están en la sala.
// Al desmontarse (empezó la partida o cerró la sala) se quitan solas las invitaciones de quien no llegó.
export default function LiveInvites({ store, online, code, game, me, live, here = [] }) {
  const friends = friendList(store).filter((r) => r.friend === "ok" && r.u && !here.includes(r.u));
  const [invited, setInvited] = useState([]);
  const all = useRef(new Set()), hereRef = useRef(here);
  hereRef.current = here;
  useEffect(() => { // se pregunta quién está al abrir y cada 15 s
    askOnline(friends);
    const t = setInterval(() => askOnline(friends), 15000);
    return () => clearInterval(t);
  }, [friends.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => all.current.forEach((u) => !hereRef.current.includes(u) && cancelInvite(u, code)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const isOn = (r) => online[r.u] && Date.now() - online[r.u].at < 40000 ? online[r.u] : null;
  const list = [...friends].sort((a, b) => !!isOn(b) - !!isOn(a));
  if (!list.length) return null;
  const invite = (u) => {
    all.current.add(u); setInvited((l) => [...l, u]); sfx("throw");
    inviteFriend(u, code, me, game);
    setTimeout(() => setInvited((l) => l.filter((x) => x !== u)), 20000);
  };
  return (
    <div className="w-full mt-4 text-left">
      <p className="text-[12.5px] font-bold text-[#9FB3C2] mb-1.5">{$t("Invita a un amigo:")}</p>
      <div className="flex flex-col gap-1.5">
        {list.map((r) => {
          const on = isOn(r), sent = invited.includes(r.u);
          return (
            <div key={r.u} className="rounded-2xl bg-white/[.05] border border-white/10 px-3 py-2 flex items-center gap-3">
              <Axo morph={r.m || "leucistico"} acc={r.a || []} size={38} />
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-extrabold truncate">{r.name}<Tag u={r.u} /></span>
                <span className="flex items-center gap-1.5 text-[12px] font-bold" style={{ color: on ? (on.busy ? "#FFC37A" : "#3FD0A8") : "#7F95A6" }}>
                  <i className="w-2 h-2 rounded-full" style={{ background: "currentColor" }} />{on ? (on.busy ? $t("Ocupado en una lección o reto") : $t("En la app ahora")) : $t("Sin conexión")}
                </span>
              </span>
              {on && <button disabled={!live || sent} onClick={() => invite(r.u)} className="h-9 px-3.5 rounded-full text-[12.5px] font-extrabold disabled:opacity-60" style={GOLD}>{sent ? $t("Invitado…") : $t("Invitar")}</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
