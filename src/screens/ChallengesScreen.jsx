import React, { useState } from "react";
import { X, Swords, Share2, Trash2, Trophy, Clock } from "lucide-react";
import Axo from "../components/Axo";
import { topicOf, challengeUrl, shareLink, rematchWords, CHALLENGE_TTL_MS, CHALLENGE_SIZE, PHRASES } from "../lib/challenge";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };

// Tiempo que le queda a un reto antes de vencer ("vence en 3 días", "vence hoy").
function timeLeft(at) {
  const ms = at + CHALLENGE_TTL_MS - Date.now();
  if (ms >= 86400000) { const days = Math.ceil(ms / 86400000); return `vence en ${days} días`; }
  const hours = Math.max(1, Math.floor(ms / 3600000));
  return `vence en ${hours} h`;
}

function Section({ title, children }) {
  return (
    <div className="mt-5">
      <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2] mb-2">{title}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

// Mis retos: resultados nuevos, retos que esperan respuesta (vencen a los 5 días) y el historial con
// cada amigo, con botón para volver a retarlo.
export default function ChallengesScreen({ store, onClose, onNew, onOpen }) {
  const [toast, setToast] = useState("");
  const { played, sent } = store.challenges;
  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };

  const fresh = Object.entries(played).filter(([, p]) => p.fresh && p.them).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const waiting = Object.entries(sent).filter(([k]) => !played[k]?.them).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const rivals = Object.values(store.rivals).sort((a, b) => (b.at || 0) - (a.at || 0));

  const resend = async (key, entry) => {
    const me = played[key]?.me;
    if (!me || !entry.words) return flash("Este reto es de una versión anterior; manda uno nuevo");
    const x = entry.x;
    const text = `${x ? `${PHRASES[x]} ` : ""}⚔️ Te reto en VocaFlow: hice ${me.p} puntos (${me.c}/${CHALLENGE_SIZE}) con ${topicOf(entry.words)}. ¿Me ganas?`;
    const r = await shareLink(text, challengeUrl({ seed: Number(key), words: entry.words, from: me, h: entry.h || undefined, x: x || undefined, at: entry.at, i: entry.cloud || undefined }));
    if (r === "copied") flash("¡Enlace copiado! Pégalo en WhatsApp");
    else if (r === "fail") flash("No se pudo compartir el enlace");
  };

  // Abrir la batalla guardada de una partida.
  const openBattle = (key) => {
    const p = played[key];
    if (!p?.them) return;
    const rec = store.rivals[p.them.n.trim().toLowerCase()];
    if (sent[key]) onOpen({ mode: "reply", seed: Number(key), words: p.words || sent[key].words || [], rival: p.them, me: p.me, rec });
    else onOpen({ mode: "incoming", seed: Number(key), words: p.words || [], rival: p.them });
  };
  const rematch = (r) => {
    const last = r.seed != null ? played[String(r.seed)] : null;
    const words = last?.words || sent[String(r.seed)]?.words;
    onOpen({ mode: "create", rematch: true, words: words ? rematchWords(words) : null, rival: { n: r.name, m: r.m || "leucistico", a: r.a || [] }, rec: { w: r.w, l: r.l, t: r.t } });
  };

  const empty = !fresh.length && !waiting.length && !rivals.length;

  return (
    <div className="fixed inset-0 z-[42] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      <div className="flex items-center px-4 pt-3">
        <button onClick={onClose} aria-label="Cerrar" className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
        <p className="flex-1 text-center text-lg font-extrabold -ml-9">Mis retos</p>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-10">
        <button onClick={onNew} className="w-full mt-3 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}>
          <Swords size={19} /> Nuevo reto
        </button>

        {empty && (
          <div className="flex flex-col items-center text-center mt-10">
            <Axo morph={store.axo.morph} acc={store.axo.acc} expr="think" size={110} full live />
            <p className="text-[15px] text-[#C9D6E0] mt-3">Aún no tienes retos. Reta a un amigo y aquí verás quién va ganando.</p>
          </div>
        )}

        {fresh.length > 0 && (
          <Section title="RESULTADOS NUEVOS">
            {fresh.map(([key, p]) => {
              const won = p.me.p > p.them.p, tie = p.me.p === p.them.p;
              return (
                <button key={key} onClick={() => openBattle(key)} className="flex items-center gap-3 rounded-[18px] px-3 py-2.5 text-left border border-[#F5B83D]/50"
                  style={{ background: "linear-gradient(160deg, rgba(245,184,61,.16), rgba(255,143,171,.06))" }}>
                  <Axo morph={p.them.m} acc={p.them.a} size={46} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14.5px] font-extrabold truncate">{p.them.n} respondió tu reto</span>
                    <span className="block text-[12.5px] text-[#C9D6E0]">{won ? "¡Ganaste! 🏆" : tie ? "Empataron 🤝" : "Te ganó 😅"} · {p.me.p} vs {p.them.p}</span>
                  </span>
                  <span className="text-[12px] font-extrabold text-[#3A2400] rounded-full px-2.5 py-1.5" style={GOLD}>🫧 Ver</span>
                </button>
              );
            })}
          </Section>
        )}

        {waiting.length > 0 && (
          <Section title="ESPERANDO RESPUESTA">
            {waiting.map(([key, entry]) => {
              const me = played[key]?.me;
              return (
                <div key={key} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-3">
                  <div className="flex items-start gap-2">
                    <span className="flex-1 min-w-0 text-[14px] font-bold leading-snug">
                      {entry.rival ? `Para ${entry.rival}` : "Reto abierto"} · {entry.words ? topicOf(entry.words) : "palabras variadas"}
                    </span>
                    <button onClick={() => store.deleteChallenge(key)} aria-label="Borrar reto" className="w-8 h-8 -mt-1 -mr-1 rounded-full bg-white/[.07] flex-none flex items-center justify-center">
                      <Trash2 size={14} color="#9FB3C2" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="flex-1 flex items-center gap-1 text-[12.5px] text-[#9FB3C2] whitespace-nowrap">
                      {me && <>Tu récord: <b className="text-white">{me.p}</b><span className="opacity-40 mx-1">·</span></>}<Clock size={12} /> {timeLeft(entry.at || Date.now())}
                    </span>
                    <button onClick={() => resend(key, entry)} className="h-9 px-3.5 rounded-full bg-[#3FD0A8] text-[#08322A] text-[12.5px] font-extrabold flex items-center gap-1.5">
                      <Share2 size={14} /> Reenviar
                    </button>
                  </div>
                </div>
              );
            })}
            <p className="text-[12px] text-[#9FB3C2] leading-snug">Verás la batalla cuando tu amigo te mande su resultado. Si nadie contesta en 5 días, el reto se borra solo.</p>
          </Section>
        )}

        {rivals.length > 0 && (
          <Section title="TUS RIVALES">
            {rivals.map((r) => {
              const lead = r.w > r.l ? "#3FD0A8" : r.w < r.l ? "#FF8FAB" : "#C9D6E0";
              const lastKey = r.seed != null ? String(r.seed) : null;
              const canView = lastKey && played[lastKey]?.them;
              return (
                <div key={r.name} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3 py-2.5 flex items-center gap-3">
                  <Axo morph={r.m || "leucistico"} acc={r.a || []} size={46} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14.5px] font-extrabold truncate">{r.name}</span>
                    <span className="flex items-center gap-1.5 text-[12.5px] font-bold">
                      <Trophy size={12} color="#F5B83D" />
                      <span style={{ color: lead }}>Tú {r.w} – {r.l}</span>
                      {r.t > 0 && <span className="text-[#9FB3C2] font-semibold">· {r.t} {r.t === 1 ? "empate" : "empates"}</span>}
                    </span>
                    {canView && <button onClick={() => openBattle(lastKey)} className="text-[12px] text-[#6CC4FF] font-semibold mt-0.5">Ver última batalla</button>}
                  </span>
                  <button onClick={() => rematch(r)} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold flex items-center gap-1" style={GOLD}>
                    <Swords size={14} /> Retar
                  </button>
                </div>
              );
            })}
          </Section>
        )}
      </div>
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap">{toast}</div>}
    </div>
  );
}
