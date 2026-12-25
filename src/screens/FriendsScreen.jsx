import React, { useState } from "react";
import { X, Share2, Search, UserPlus, Check, Trash2, Copy } from "lucide-react";
import Axo from "../components/Axo";
import Tag from "../components/Tag";
import { myTag } from "../lib/player";
import { shareLink } from "../lib/challenge";
import { friendUrl, friendText, parseTag, cleanRows } from "../lib/friends";
import { cloudFriendFind, cloudFriendRequest, cloudFriendAnswer, cloudFriendRemove, cloudFriendByCode } from "../lib/cloud";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };

function Row({ p, note, children }) {
  return (
    <div className="rounded-[18px] bg-white/[.05] border border-white/10 px-3 py-2.5 flex items-center gap-3">
      <Axo morph={p.m} acc={p.a} size={44} />
      <span className="flex-1 min-w-0">
        <span className="block text-[14.5px] font-extrabold truncate">{p.n}<Tag u={p.u} /></span>
        {note && <span className="block text-[12px] text-[#9FB3C2]">{note}</span>}
      </span>
      {children}
    </div>
  );
}
const Title = ({ children }) => <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2] mt-6 mb-2">{children}</p>;

// Agregar amigos: por enlace (WhatsApp), por nombre#número, y contestar solicitudes.
// info: { requests, sent } del servidor, o null si no hay conexión (entonces solo se puede con enlace).
export default function FriendsScreen({ store, info, onSync, onClose }) {
  const [text, setText] = useState("");
  const [found, setFound] = useState(null); // resultados de la búsqueda
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(null); // amigo que se va a quitar
  const friends = Object.values(store.rivals).filter((r) => r.friend).sort((a, b) => a.name.localeCompare(b.name));
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3200); };
  const run = async (fn) => { if (busy) return; setBusy(true); try { await fn(); } finally { setBusy(false); } };
  const offline = () => flash($t("Sin internet. Intenta otra vez."));

  const invite = async () => {
    const r = await shareLink(friendText(store.axo), friendUrl(store.axo));
    if (r === "copied") flash($t("¡Enlace copiado! Pégalo en WhatsApp"));
    else if (r === "fail") flash($t("No se pudo compartir el enlace"));
  };
  const copyTag = async () => {
    try { await navigator.clipboard.writeText(`${store.axo.name}${myTag()}`); flash($t("Copiado")); } catch (e) { /* sin permiso */ }
  };
  const search = (e) => {
    e?.preventDefault();
    const tag = parseTag(text);
    if (!tag) return flash($t("Escribe su nombre y su número, por ejemplo: Axozer#4358"));
    return run(async () => {
      const rows = await cloudFriendFind(tag.name, tag.digits);
      if (!Array.isArray(rows)) return offline();
      setFound(cleanRows(rows));
      return undefined;
    });
  };
  const request = (row) => run(async () => {
    const r = await cloudFriendRequest(row.id);
    if (r === "sent") flash($t("Solicitud enviada a {0}", row.p.n));
    else if (r === "friends") { sfx("collect"); flash($t("¡{0} y tú ya son amigos!", row.p.n)); }
    else if (r === "full") return flash($t("Llegaste al máximo de amigos o de solicitudes por hoy."));
    else return offline();
    setFound(null); setText("");
    return onSync();
  });
  const answer = (row, ok) => run(async () => {
    if ((await cloudFriendAnswer(row.id, ok)) === null) return offline();
    if (ok) { sfx("collect"); flash($t("¡{0} y tú ya son amigos!", row.p.n)); }
    return onSync();
  });
  const remove = (r) => run(async () => {
    // Si el servidor lo tiene, primero ahí: si no, volvería a aparecer.
    if (r.friend === "ok" && (await cloudFriendRemove(r.u)) === null) return offline();
    store.dropFriend({ n: r.name, u: r.u });
    setAsking(null);
    return undefined;
  });

  return (
    <div className="fixed inset-0 z-[42] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      <div className="flex items-center px-4 pt-3">
        <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
        <p className="flex-1 text-center text-lg font-extrabold mr-9">{$t("Amigos")}</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-12">
        <div className="mt-2 rounded-[22px] border border-white/10 p-4 text-center" style={{ background: "linear-gradient(160deg, rgba(63,208,168,.14), rgba(108,196,255,.06))" }}>
          <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2]">{$t("TU NOMBRE DE JUGADOR")}</p>
          <button onClick={copyTag} className="mt-0.5 inline-flex items-center gap-2 text-[24px] font-black">
            <span>{store.axo.name}<span className="text-[#3FD0A8]">{myTag()}</span></span><Copy size={16} color="#9FB3C2" />
          </button>
          <button onClick={invite} className="mt-3 w-full h-12 rounded-[16px] font-extrabold text-[15px] flex items-center justify-center gap-2" style={GOLD}>
            <Share2 size={17} /> {$t("Mandar invitación")}
          </button>
          <p className="text-[12.5px] text-[#C9D6E0] mt-2 leading-snug">{$t("Cuando tu amigo abra el enlace, podrá agregarte con un toque.")}</p>
        </div>

        {info && (
          <>
            {info.requests.length > 0 && (
              <>
                <Title>{$t("QUIEREN SER TUS AMIGOS")}</Title>
                <div className="flex flex-col gap-2">
                  {info.requests.map((r) => (
                    <Row key={r.id} p={r.p}>
                      <button onClick={() => answer(r, false)} disabled={busy} aria-label={$t("No aceptar")} className="w-9 h-9 rounded-full bg-white/[.08] flex items-center justify-center"><X size={16} color="#9FB3C2" /></button>
                      <button onClick={() => answer(r, true)} disabled={busy} className="h-9 px-3 rounded-full bg-[#3FD0A8] text-[#08322A] text-[12.5px] font-extrabold flex items-center gap-1"><Check size={14} strokeWidth={3} /> {$t("Aceptar")}</button>
                    </Row>
                  ))}
                </div>
              </>
            )}
            <Title>{$t("BUSCAR POR NOMBRE Y NÚMERO")}</Title>
            <form onSubmit={search} className="flex gap-2">
              <input value={text} onChange={(e) => { setText(e.target.value); setFound(null); }} placeholder="Axozer#4358" maxLength={24}
                autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" aria-label={$t("Nombre y número de tu amigo")}
                className="flex-1 min-w-0 h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-[16px] font-bold outline-none focus:border-[#3FD0A8] placeholder:text-white/30 placeholder:font-medium" />
              <button type="submit" disabled={busy} aria-label={$t("Buscar")} className="w-12 h-12 rounded-2xl bg-[#3FD0A8] flex items-center justify-center disabled:opacity-50"><Search size={20} color="#08322A" strokeWidth={2.6} /></button>
            </form>
            {found && (
              <div className="flex flex-col gap-2 mt-2">
                {found.length === 0 && <p className="text-[13.5px] text-[#C9D6E0] px-1">{$t("No encontramos a ese jugador. Revisa el nombre y los 4 números.")}</p>}
                {found.map((r) => (
                  <Row key={r.id} p={r.p}>
                    <button onClick={() => request(r)} disabled={busy} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold flex items-center gap-1" style={GOLD}><UserPlus size={14} /> {$t("Agregar")}</button>
                  </Row>
                ))}
              </div>
            )}
          </>
        )}

        <Title>{$t("TUS AMIGOS · {0}", friends.length)}</Title>
        {friends.length === 0 && <p className="text-[13.5px] text-[#9FB3C2]">{$t("Todavía no tienes amigos aquí. ¡Manda tu primera invitación!")}</p>}
        <div className="flex flex-col gap-2">
          {friends.map((r) => (
            <Row key={r.u || r.name} p={{ n: r.name, u: r.u, m: r.m || "leucistico", a: r.a || [] }} note={asking === r.u ? $t("¿Quitar de tus amigos?") : $t("Tú {0} – {1}", r.w, r.l)}>
              {asking === r.u ? (
                <>
                  <button onClick={() => setAsking(null)} className="h-9 px-2.5 text-[12.5px] font-bold text-[#9FB3C2]">{$t("No")}</button>
                  <button onClick={() => remove(r)} disabled={busy} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold bg-[#FF8FAB]/20 text-[#FF8FAB]">{$t("Quitar")}</button>
                </>
              ) : (
                <button onClick={() => setAsking(r.u)} aria-label={$t("Quitar amigo")} className="w-9 h-9 rounded-full bg-white/[.07] flex items-center justify-center"><Trash2 size={15} color="#9FB3C2" /></button>
              )}
            </Row>
          ))}
        </div>

        {info?.sent.length > 0 && (
          <>
            <Title>{$t("ESPERANDO QUE ACEPTEN")}</Title>
            <div className="flex flex-col gap-2 opacity-75">{info.sent.map((r) => <Row key={r.id} p={r.p} />)}</div>
          </>
        )}
      </div>
      {msg && <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-max max-w-[320px] text-center px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl z-50">{msg}</div>}
    </div>
  );
}

// Alguien abrió un enlace de amigo: "Axozer#4358 quiere ser tu amigo".
export function FriendInvite({ store, from, onDone }) {
  const [step, setStep] = useState("ask"); // ask | done | solo (el servidor no lo confirmó: falta mandarle mi enlace)
  const accept = async () => {
    sfx("collect");
    const ok = (await cloudFriendByCode(from.u)) === "friends";
    store.addFriend(from, ok);
    setStep(ok ? "done" : "solo");
  };
  const sendMine = async () => { await shareLink(friendText(store.axo), friendUrl(store.axo)); onDone(true); };
  return (
    <div className="fixed inset-0 z-[43] flex flex-col items-center justify-center text-center text-[#EAF2F7] max-w-sm mx-auto px-6" style={{ background: DARK_BG }}>
      <div className="flex items-end justify-center">
        <Axo morph={from.m} acc={from.a} expr={step === "ask" ? "wink" : "celebrate"} size={130} />
        {step !== "ask" && <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={130} />}
      </div>
      <p className="text-2xl font-black mt-3">{from.n}<Tag u={from.u} /></p>
      <p className="text-[16px] font-bold mt-1">{step === "ask" ? $t("quiere ser tu amigo") : $t("¡Ya son amigos!")}</p>
      <p className="text-[14px] text-[#C9D6E0] mt-2 leading-snug">{step === "solo" ? $t("Mándale tu enlace para que también te tenga en su lista.") : $t("Los amigos se retan y ven quién va ganando.")}</p>
      {step === "ask" ? (
        <>
          <button onClick={accept} className="mt-7 w-full h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><UserPlus size={19} /> {$t("Agregar")}</button>
          <button onClick={() => onDone(false)} className="mt-2 h-12 text-[14px] font-bold text-[#9FB3C2]">{$t("Ahora no")}</button>
        </>
      ) : step === "solo" ? (
        <>
          <button onClick={sendMine} className="mt-7 w-full h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><Share2 size={18} /> {$t("Mandar mi enlace")}</button>
          <button onClick={() => onDone(true)} className="mt-2 h-12 text-[14px] font-bold text-[#9FB3C2]">{$t("Ahora no")}</button>
        </>
      ) : (
        <button onClick={() => onDone(true)} className="mt-7 w-full h-14 rounded-[18px] font-extrabold text-[16px]" style={GOLD}>{$t("Ir a Retos")}</button>
      )}
    </div>
  );
}
