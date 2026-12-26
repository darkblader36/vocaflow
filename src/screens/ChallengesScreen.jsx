import React, { useState } from "react";
import { Swords, Share2, Trash2, Trophy, Clock, Lock, X, Users } from "lucide-react";
import Axo from "../components/Axo";
import {
  topicOf, challengeUrl, shareLink, rematchWords, CHALLENGE_TTL_MS, CHALLENGE_SIZE, PHRASES,
  GROUP_KINDS, GROUP_DEADLINE_MS, groupStatus, groupInviteUrl, groupInviteText, isExpired,
  BUBBLE_SKINS, skinUnlocked, skinDef, CHAPTER_SKIN_IDS, titleFor, BOT_LEVELS, BOT_NAME, BADGES,
} from "../lib/challenge";
import { bubbleSvg } from "../components/BubbleBattle";
import { $t, lang } from "../lib/i18n";
import { LIVE_GAMES } from "../lib/liveDuel";
import { addDuel } from "../hooks/useProgress";
import { findRival } from "../lib/player";
import Tag from "../components/Tag";
import { inviteText } from "../components/InviteBanner";
import { langTag } from "../lib/course";

const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
const FRESH_CARD = { background: "linear-gradient(160deg, rgba(245,184,61,.16), rgba(255,143,171,.06))" };

// Tiempo que le queda a un reto ("vence en 3 días", "termina en 5 h").
function timeLeft(at, ttl = CHALLENGE_TTL_MS, verb = $t("vence")) {
  const ms = at + ttl - Date.now();
  if (ms >= 86400000) return $t("{0} en {1} días", verb, Math.ceil(ms / 86400000));
  if (ms >= 3600000) return $t("{0} en {1} h", verb, Math.floor(ms / 3600000));
  return $t("{0} en {1} min", verb, Math.max(1, Math.floor(ms / 60000)));
}

function Section({ title, children }) {
  return (
    <div className="mt-5">
      <p className="text-[12px] font-extrabold tracking-[.14em] text-[#9FB3C2] mb-2">{title}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

// Elegir tipo de reto: 1 vs 1 (todos) o de grupo (solo Premium crea; los invitados pueden ser gratis).
function NewChallengeSheet({ premium, onPick, onPremium, onClose }) {
  const opts = [
    { kind: "duel", icon: "⚔️", title: "1 vs 1", text: $t("Reta a un amigo con tus palabras.") },
    { kind: "team", icon: "🤝", title: "2 vs 2", text: $t("Tu equipo contra otro. El que pierda se lleva una burbuja gigante."), premium: true },
    { kind: "trio", icon: "🎯", title: $t("Batalla de 3"), text: $t("Tú y dos amigos, cada quien por su cuenta. El último recibe la burbuja."), premium: true },
    { kind: "group", icon: "🏆", title: $t("Batalla de 5"), text: $t("Hasta 5 amigos. Podio para los mejores y burbuja para el último."), premium: true },
  ];
  return (
    <div className="fixed inset-0 z-[44] flex items-end justify-center bg-black/55" onClick={onClose}>
      <div className="w-full max-w-sm rounded-t-[26px] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] text-[#EAF2F7]"
        style={{ background: "linear-gradient(180deg,#22284A,#141A33)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center">
          <p className="flex-1 text-lg font-extrabold">{$t("Nuevo reto")}</p>
          <button onClick={onClose} aria-label={$t("Cerrar")} className="w-9 h-9 flex items-center justify-center"><X size={22} color="#9FB3C2" /></button>
        </div>
        <div className="flex flex-col gap-2 mt-2">
          {opts.map((o) => {
            const locked = o.premium && !premium;
            return (
              <button key={o.kind} onClick={() => (locked ? onPremium() : onPick(o.kind))}
                className="flex items-center gap-3 rounded-[18px] px-3.5 py-3 text-left border"
                style={o.premium ? { background: "linear-gradient(160deg, rgba(245,184,61,.14), rgba(255,143,171,.05))", borderColor: "rgba(245,184,61,.4)" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.1)" }}>
                <span className="text-3xl">{o.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-1.5 text-[15.5px] font-extrabold">{o.title}
                    {o.premium && <span className="text-[10px] font-black tracking-[.08em] px-1.5 py-0.5 rounded-full bg-[#F5B83D] text-[#3A2400]">{$t("PREMIUM")}</span>}
                  </span>
                  <span className="block text-[12.5px] text-[#C9D6E0] leading-snug">{o.text}</span>
                </span>
                {locked ? <Lock size={18} color="#F5B83D" /> : <span className="text-[#9FB3C2] text-lg">›</span>}
              </button>
            );
          })}
        </div>
        <p className="text-[12px] text-[#9FB3C2] mt-3 leading-snug">{$t("En los retos de grupo, quien crea el reto necesita Premium; sus amigos pueden unirse gratis.")}</p>
      </div>
    </div>
  );
}

// Pestaña "Retos": crear retos, resultados nuevos (sin revelar quién ganó hasta ver la batalla), retos de grupo
// en curso, retos 1 vs 1 esperando respuesta (vencen a los 5 días) e historial con cada amigo.
// Una burbuja para elegir (apagada si aún no se gana).
function SkinChip({ id, name, open, on, hint, onPick }) {
  return (
    <button onClick={() => open && onPick(id)} disabled={!open} title={hint}
      className="flex-none w-[66px] rounded-2xl py-1.5 flex flex-col items-center border"
      style={{ borderColor: on ? "#F5B83D" : "rgba(255,255,255,.1)", background: on ? "rgba(245,184,61,.14)" : "rgba(255,255,255,.04)" }}>
      <span className="w-9 h-9 relative" style={{ opacity: open ? 1 : 0.3, filter: open ? "none" : "grayscale(1)" }} dangerouslySetInnerHTML={{ __html: bubbleSvg(id) }} />
      <span className="text-[10px] font-bold mt-0.5 px-1 leading-tight text-center line-clamp-2">{open ? name : hint}</span>
    </button>
  );
}

// Burbujas: las especiales se ganan venciendo amigos; las de capítulo, venciendo el examen final de cada capítulo.
function BubblePicker({ store }) {
  const ctx = { wins: store.duelStats.wins, chapterExams: store.chaptersWon };
  const chapterOpen = CHAPTER_SKIN_IDS.filter((id) => skinUnlocked(id, ctx));
  const nextLocked = CHAPTER_SKIN_IDS.filter((id) => !skinUnlocked(id, ctx)).slice(0, 2);
  const pick = (id) => store.setBubbleSkin(id);
  return (
    <>
      <p className="text-[11px] font-extrabold tracking-[.1em] text-[#F5B83D] mt-2 mb-1">{$t("DE VICTORIAS")}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {Object.entries(BUBBLE_SKINS).map(([id, k]) => (
          <SkinChip key={id} id={id} name={k.name} open={skinUnlocked(id, ctx)} on={store.bubbleSkin === id} hint={$t("🔒 {0} victorias", k.wins)} onPick={pick} />
        ))}
      </div>
      <p className="text-[11px] font-extrabold tracking-[.1em] text-[#F5B83D] mt-2 mb-1">{$t("DE CAPÍTULOS · {0}/{1}", chapterOpen.length, CHAPTER_SKIN_IDS.length)}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {chapterOpen.map((id) => <SkinChip key={id} id={id} name={$t("Cap. {0}", skinDef(id).chapter)} open on={store.bubbleSkin === id} onPick={pick} />)}
        {nextLocked.map((id) => <SkinChip key={id} id={id} open={false} hint={$t("🔒 Cap. {0}", skinDef(id).chapter)} onPick={pick} />)}
      </div>
      <p className="text-[11px] text-[#9FB3C2] mt-0.5">{$t("Vence el examen final de cada capítulo para ganar su burbuja (con la carita de su jefe).")}</p>
    </>
  );
}

// Tu récord de retador: título, victorias, racha y la burbuja que lanzas (se desbloquean ganando).
function DuelerCard({ store }) {
  const st = store.duelStats;
  const { title, next } = titleFor(st.wins);
  const pct = next ? Math.min(100, (st.wins / next.n) * 100) : 100;
  return (
    <div className="mt-3 rounded-[22px] border border-white/10 p-3.5" style={{ background: "linear-gradient(160deg, rgba(245,184,61,.14), rgba(108,196,255,.06))" }}>
      <div className="flex items-center gap-3">
        <div className="w-[64px] h-[64px] rounded-full flex-none flex items-center justify-center" style={{ background: "radial-gradient(circle, #3A3270, #141A33)" }}>
          <Axo morph={store.axo.morph} acc={store.axo.acc} size={60} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-extrabold tracking-[.14em] text-[#F5B83D]">{$t("TU TÍTULO")}</p>
          <p className="text-[17px] font-black leading-tight">{title}</p>
          <div className="h-1.5 rounded-full bg-white/10 mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-[#F5B83D]" style={{ width: `${pct}%` }} /></div>
          <p className="text-[11.5px] text-[#9FB3C2] mt-1">{next ? $t("{0} victorias más para \"{1}\"", next.n - st.wins, next.name) : $t("¡El título más alto!")}</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5 mt-3 text-center">
        {[["🏆", st.wins, $t("ganados")], ["🫧", st.losses, $t("perdidos")], ["🔥", st.streak, $t("racha")], ["⭐", st.best, $t("mejor racha")]].map(([e, v, l]) => (
          <div key={l} className="rounded-xl bg-white/[.06] py-1.5">
            <p className="text-[15px] font-black">{e} {v}</p>
            <p className="text-[10.5px] text-[#9FB3C2] font-semibold">{l}</p>
          </div>
        ))}
      </div>
      <p className="text-[12px] font-bold text-[#9FB3C2] mt-3">{$t("Tu burbuja (tus rivales la ven cuando se la lanzas)")}</p>
      <BubblePicker store={store} />
    </div>
  );
}

// Entrenar con Burbu: rival de práctica para jugar ya, aunque no tengas amigos en la app.
function BotCard({ store, onPlayBot }) {
  const r = store.rivals[BOT_NAME.toLowerCase()];
  return (
    <div className="mt-3 rounded-[20px] bg-white/[.05] border border-white/10 p-3.5">
      <div className="flex items-center gap-3">
        <Axo morph="lavanda" acc={["visor"]} size={50} />
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-extrabold">{$t("Entrena con Burbu 🤖")}</p>
          <p className="text-[12.5px] text-[#C9D6E0] leading-snug">{$t("Un ajolote robot para practicar. Da XP{0}.", r ? $t(" · Tú {0} – {1}", r.w, r.l) : "")}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-2.5">
        {Object.entries(BOT_LEVELS).map(([lv, L]) => (
          <button key={lv} onClick={() => onPlayBot(lv)} className="h-10 rounded-full text-[13px] font-extrabold border border-white/15 bg-white/[.06]">{L.label}</button>
        ))}
      </div>
    </div>
  );
}

// Logros de retos: medallas ganadas (a color) y por ganar (apagadas); al tocar se ve cómo se gana.
function BadgesSection({ store }) {
  const [open, setOpen] = useState(null);
  const got = store.badges;
  const count = BADGES.filter((b) => got[b.id]).length;
  const sel = BADGES.find((b) => b.id === open);
  return (
    <Section title={$t("LOGROS · {0}/{1}", count, BADGES.length)}>
      <div className="grid grid-cols-5 gap-2">
        {BADGES.map((b) => (
          <button key={b.id} onClick={() => setOpen(open === b.id ? null : b.id)} aria-label={b.name}
            className="aspect-square rounded-2xl flex items-center justify-center text-[26px] border"
            style={got[b.id] ? { background: "linear-gradient(160deg, rgba(245,184,61,.25), rgba(255,143,171,.1))", borderColor: "rgba(245,184,61,.55)" }
              : { background: "rgba(255,255,255,.04)", borderColor: open === b.id ? "rgba(255,255,255,.3)" : "rgba(255,255,255,.08)", filter: "grayscale(1)", opacity: 0.45 }}>
            {b.emoji}
          </button>
        ))}
      </div>
      {sel && (
        <p className="text-[13px] rounded-2xl px-3 py-2 bg-white/[.06] text-[#C9D6E0]">
          <b className="text-white">{sel.emoji} {sel.name}</b> · {sel.text} {got[sel.id] ? $t("✅ ¡Lo tienes!") : ""}
        </p>
      )}
    </Section>
  );
}

// Reto del día: las mismas 10 palabras para todos; aquí se juega o se ve el lugar.
function DailyCard({ store, onOpenDaily }) {
  const me = store.daily.me;
  return (
    <button onClick={onOpenDaily} data-testid="daily-card" className="mt-3 w-full rounded-[22px] p-3.5 flex items-center gap-3 text-left border"
      style={me ? { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.12)" } : { background: "linear-gradient(160deg, rgba(255,143,171,.22), rgba(245,184,61,.16))", borderColor: "rgba(255,170,120,.55)" }}>
      <span className="text-[34px] leading-none">🌅</span>
      <span className="flex-1 min-w-0">
        <span className="block text-[15.5px] font-extrabold">{$t("Reto del día")} · {langTag(lang)}</span>
        <span className="block text-[12.5px] text-[#E9DCEB] leading-snug">{me ? $t("Hiciste {0} puntos hoy. Mira en qué lugar vas.", me.p) : $t("Las mismas 10 palabras para todos. Un intento. ¿Qué lugar sacas?")}</span>
        {store.dailyStreak > 0 && <span className="block text-[12px] font-bold text-[#FFC37A] mt-0.5">🔥 {store.dailyStreak} {store.dailyStreak === 1 ? $t("día") : $t("días seguidos")}{me ? "" : $t(" · ¡no la rompas!")}</span>}
      </span>
      <span className="text-[12px] font-extrabold rounded-full px-3 py-1.5" style={me ? { background: "rgba(255,255,255,.1)", color: "#fff" } : GOLD}>{me ? $t("Ver tabla") : $t("¡A jugar!")}</span>
    </button>
  );
}

export default function ChallengesScreen({ store, onNewDuel, onNewGroup, onOpen, onOpenGroup, onOpenPaywall, onPlayBot, onOpenDaily, onOpenFriends, requests, inbox, onOpenInvite, onDecline, onOpenProfile, onResume, onLive }) {
  const [toast, setToast] = useState("");
  const [sheet, setSheet] = useState(false);
  const { played, sent } = store.challenges;
  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const share = async (text, url) => {
    const r = await shareLink(text, url);
    if (r === "copied") flash($t("¡Enlace copiado! Pégalo en WhatsApp"));
    else if (r === "fail") flash($t("No se pudo compartir el enlace"));
  };

  const fresh = Object.entries(played).filter(([, p]) => p.fresh && p.them).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const waiting = Object.entries(sent).filter(([k, s]) => !played[k]?.them && !isExpired(s.at)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const rivals = Object.values(store.rivals).filter((r) => r.u || r.name !== BOT_NAME).sort((a, b) => (b.at || 0) - (a.at || 0));
  const groups = Object.entries(store.groups).map(([id, g]) => ({ id, g, status: groupStatus(g) })).sort((a, b) => (b.g.at || 0) - (a.g.at || 0));
  const groupsNew = groups.filter((x) => x.status === "ready" && !x.g.seen);
  const groupsOpen = groups.filter((x) => x.status === "open");
  const groupsDone = groups.filter((x) => (x.status === "ready" && x.g.seen) || x.status === "empty").slice(0, 6);

  const resend = (key, entry) => {
    const me = played[key]?.me;
    if (!me || !entry.words) return flash($t("Este reto es de una versión anterior; manda uno nuevo"));
    const x = entry.x;
    const text = $t("{0}⚔️ Te reto en VocaFlow: hice {1} puntos ({2}/{3}) con {4}. ¿Me ganas?", x ? `${PHRASES[x]} ` : "", me.p, me.c, CHALLENGE_SIZE, topicOf(entry.words));
    share(text, challengeUrl({ seed: Number(key), words: entry.words, from: me, h: entry.h || undefined, x: x || undefined, at: entry.at, i: entry.cloud || undefined, l: entry.l }));
  };
  const openBattle = (key) => {
    const p = played[key];
    if (!p?.them) return;
    const now = findRival(store.rivals, p.them);
    const rec = p.pendingRec ? addDuel(now, p.me.p - p.them.p) : now;
    if (sent[key]) onOpen({ mode: "reply", seed: Number(key), words: p.words || sent[key].words || [], rival: p.them, me: p.me, rec });
    else onOpen({ mode: "incoming", seed: Number(key), words: p.words || [], rival: p.them });
  };
  const rematch = (r) => {
    const last = r.seed != null ? played[String(r.seed)] : null;
    const words = last?.words || sent[String(r.seed)]?.words;
    onOpen({ mode: "create", rematch: true, words: words ? rematchWords(words) : null, rival: { n: r.name, u: r.u, m: r.m || "leucistico", a: r.a || [] }, rec: { w: r.w, l: r.l, t: r.t } });
  };
  const pick = (kind) => { setSheet(false); if (kind === "duel") onNewDuel(); else onNewGroup(kind); };

  const friends = rivals.filter((r) => r.friend), others = rivals.filter((r) => !r.friend);
  const canSend = friends.some((r) => r.friend === "ok");
  const rivalCard = (r) => {
    const lead = r.w > r.l ? "#3FD0A8" : r.w < r.l ? "#FF8FAB" : "#C9D6E0";
    const lastKey = r.seed != null ? String(r.seed) : null;
    const canView = lastKey && played[lastKey]?.them && !played[lastKey]?.fresh;
    return (
      <div key={r.u || r.name} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3 py-2.5 flex items-center gap-3">
        <button onClick={() => onOpenProfile(r)} aria-label={$t("Ver perfil de {0}", r.name)} className="flex-none"><Axo morph={r.m || "leucistico"} acc={r.a || []} size={46} /></button>
        <span className="flex-1 min-w-0">
          <button onClick={() => onOpenProfile(r)} className="block max-w-full text-left text-[14.5px] font-extrabold truncate">{r.name}<Tag u={r.u} /><span className="text-[#9FB3C2]"> ›</span></button>
          {r.was && <span className="block text-[11.5px] text-[#9FB3C2] truncate">{$t("Antes: {0}", r.was)}</span>}
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold">
            <Trophy size={12} color="#F5B83D" />
            <span className="whitespace-nowrap" style={{ color: lead }}>{$t("Tú {0} – {1}", r.w, r.l)}</span>
            {r.t > 0 && <span className="text-[#9FB3C2] font-semibold">· {r.t} {r.t === 1 ? $t("empate") : $t("empates")}</span>}
          </span>
          {canView && <button onClick={() => openBattle(lastKey)} className="text-[12px] text-[#6CC4FF] font-semibold mt-0.5">{$t("Ver última batalla")}</button>}
        </span>
        <button onClick={() => rematch(r)} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold flex items-center gap-1" style={GOLD}>
          <Swords size={14} /> {$t("Retar")}
        </button>
      </div>
    );
  };

  const empty = !fresh.length && !waiting.length && !rivals.length && !groups.length;

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <p className="text-[30px] font-extrabold">{$t("Retos")}</p>
      <p className="text-[13.5px] text-[#9FB3C2] -mt-0.5">{$t("Juega contra tus amigos. Quien pierde se lleva la burbuja 🫧")}</p>
      {inbox.length > 0 && (
        <Section title={$t("TE RETARON")}>
          {inbox.map((c) => (
            <div key={c.i} className="flex items-center gap-1 rounded-[18px] pl-3 pr-1 py-2.5 border border-[#FF8FAB]/50" style={{ background: "linear-gradient(160deg, rgba(255,143,171,.2), rgba(120,100,255,.1))" }}>
              <button onClick={() => onOpenInvite(c)} data-testid="invite" className="flex-1 min-w-0 flex items-center gap-3 text-left">
                <Axo morph={c.by.m} acc={c.by.a} expr="wink" size={46} />
                <span className="flex-1 min-w-0">
                  <span className="block text-[14.5px] font-extrabold truncate">{c.by.n}<Tag u={c.by.u} /></span>
                  <span className="block text-[12.5px] text-[#E9DCEB]">{inviteText(c)}</span>
                  <span className="block text-[11.5px] text-[#9FB3C2]">{timeLeft(c.at, c.k ? GROUP_DEADLINE_MS : CHALLENGE_TTL_MS)}</span>
                </span>
                <span className="text-[12.5px] font-extrabold rounded-full px-3 py-2" style={GOLD}>{$t("Jugar")}</span>
              </button>
              <button onClick={() => onDecline(c)} aria-label={$t("Quitar este reto")} className="w-8 h-9 flex items-center justify-center"><X size={16} color="#9FB3C2" /></button>
            </div>
          ))}
        </Section>
      )}
      {(fresh.length > 0 || groupsNew.length > 0) && (
        <Section title={$t("RESULTADOS NUEVOS")}>
          {groupsNew.map(({ id, g }) => (
            <button key={id} onClick={() => onOpenGroup(id)} className="flex items-center gap-3 rounded-[18px] px-3 py-2.5 text-left border border-[#F5B83D]/50" style={FRESH_CARD}>
              <span className="text-3xl w-[46px] text-center">{GROUP_KINDS[g.kind].icon}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-extrabold truncate">{$t("{0} terminó", GROUP_KINDS[g.kind].label)}</span>
                <span className="block text-[12.5px] text-[#C9D6E0]">{$t("{0} Toca para ver 🫧", g.kind === "team" ? $t("¿Qué equipo se mojó?") : $t("¿Quién quedó en último lugar?"))}</span>
              </span>
              <span className="text-[12px] font-extrabold rounded-full px-2.5 py-1.5" style={GOLD}>{$t("🫧 Ver")}</span>
            </button>
          ))}
          {fresh.map(([key, p]) => (
            <button key={key} onClick={() => openBattle(key)} className="flex items-center gap-3 rounded-[18px] px-3 py-2.5 text-left border border-[#F5B83D]/50" style={FRESH_CARD}>
              <Axo morph={p.them.m} acc={p.them.a} size={46} />
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-extrabold truncate">{$t("{0} respondió tu reto", p.them.n)}</span>
                <span className="block text-[12.5px] text-[#C9D6E0]">{$t("¿Quién ganó? Toca para ver la batalla 🫧")}</span>
              </span>
              <span className="text-[12px] font-extrabold rounded-full px-2.5 py-1.5" style={GOLD}>{$t("🫧 Ver")}</span>
            </button>
          ))}
        </Section>
      )}
      <div className="mt-3 rounded-[22px] border border-[#8FE8FF]/45 p-3" style={{ background: "linear-gradient(150deg, rgba(108,196,255,.24), rgba(120,100,255,.18) 60%, rgba(255,143,171,.16))" }}>
        <p className="flex items-center gap-2 text-[13px] font-bold text-[#D5E6F2]">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-[.14em] px-2 py-0.5 rounded-full bg-[#FF5C7A] text-white"><i className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />{$t("EN VIVO")}</span>
          {$t("Todos juegan al mismo tiempo")}
        </p>
        {[{ title: $t("1 VS 1"), list: [{ g: "duel", text: $t("Cada acierto es un burbujazo."), face: "squint" }, { g: "goal", text: $t("Tira y ataja con palabras."), face: "surprised" }, { g: "hockey", text: $t("Devuélvela, cada vez más rápido."), face: "celebrate" }] },
          { title: $t("EN GRUPO"), premium: true, list: [{ g: "hot", text: $t("Pásala antes de que truene."), face: "surprised" }, { g: "raid", text: $t("Todos contra un jefe que ataca."), face: "squint" }, { g: "lily", text: $t("Salta al correcto: no caben todos."), face: "surprised" }, { g: "race", text: $t("Cada acierto empuja tu bote."), face: "celebrate" }, { g: "rope", text: $t("2 contra 2: jalen juntos."), face: "squint" }] }].map((group) => (
          <div key={group.title}>
            <p className="flex items-center gap-2 text-[11px] font-extrabold tracking-[.14em] text-[#9FB3C2] mt-3">{group.title}{group.premium && <span className="text-[10px] font-black tracking-[.08em] px-1.5 py-0.5 rounded-full bg-[#F5B83D] text-[#3A2400]">{$t("PREMIUM")}</span>}</p>
            <div className="grid grid-cols-2 gap-2.5 mt-1.5">
              {group.list.map((x, i, l) => {
                const wide = i === l.length - 1 && i % 2 === 0; // el último sin pareja ocupa todo el ancho
                return (
                  <button key={x.g} onClick={() => onLive(x.g)} data-testid={`live-${x.g}`} className={`rounded-[18px] bg-[#0B1C29]/60 border border-white/15 px-2.5 pt-2.5 pb-3 flex items-center ${wide ? "col-span-2 gap-3 text-left" : "flex-col text-center"}`}>
                    <span className="flex items-end flex-none"><Axo morph={store.axo.morph} acc={store.axo.acc} expr={x.face} size={58} /><span className="text-[30px] leading-none -ml-2 mb-0.5">{LIVE_GAMES[x.g].icon}</span></span>
                    <span className="flex-1 flex flex-col min-w-0">
                      <span className={`text-[15px] font-black leading-tight ${wide ? "" : "mt-1.5"}`}>{LIVE_GAMES[x.g].name}</span>
                      <span className="flex-1 text-[12px] text-[#C9D6E0] leading-snug mt-0.5">{x.text}</span>
                    </span>
                    <span className={`flex-none text-[13px] font-extrabold rounded-full px-5 py-1.5 ${wide ? "" : "mt-2"}`} style={GOLD}>{$t("Jugar")}</span>
                  </button>
                );
              })}
            </div>
            {group.premium && !store.isPremium && <p className="text-[12px] text-[#C9D6E0] mt-1.5">{$t("Con Premium abres la sala. Tus amigos entran gratis.")}</p>}
          </div>
        ))}
      </div>
      <DailyCard store={store} onOpenDaily={onOpenDaily} />
      <DuelerCard store={store} />
      <button onClick={() => setSheet(true)} className="w-full mt-3 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}>
        <Swords size={19} /> {$t("Retar a mis amigos")}
      </button>
      <button onClick={onOpenFriends} data-testid="friends" className="w-full mt-2 h-12 rounded-[18px] font-extrabold text-[15px] flex items-center justify-center gap-2 border border-[#3FD0A8]/50 bg-[#3FD0A8]/10 text-[#7FE8CB]">
        <Users size={18} /> {$t("Agregar amigos")}
        {requests > 0 && <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FF8FAB] text-[#3A0A18] text-[12.5px] font-black flex items-center justify-center">{requests}</span>}
      </button>
      <BotCard store={store} onPlayBot={onPlayBot} />

      {empty && (
        <p className="text-[13.5px] text-[#9FB3C2] text-center mt-5 px-4">{$t("Cuando retes a tus amigos, aquí verás los resultados y quién va ganando.")}</p>
      )}

      {groupsOpen.length > 0 && (
        <Section title={$t("RETOS DE GRUPO EN CURSO")}>
          {groupsOpen.map(({ id, g }) => {
            const size = GROUP_KINDS[g.kind].size;
            const players = g.players || [];
            const myTeam = g.team || "A";
            const otherTeam = myTeam === "A" ? "B" : "A";
            const iPlayed = players.some((p) => p.me);
            return (
              <div key={id} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{GROUP_KINDS[g.kind].icon}</span>
                  <span className="flex-1 text-[14.5px] font-extrabold">{GROUP_KINDS[g.kind].label}{g.kind === "team" ? $t(" · Equipo {0}", myTeam) : ""}</span>
                  <span className="flex items-center gap-1 text-[12px] text-[#9FB3C2] whitespace-nowrap"><Clock size={12} /> {timeLeft(g.at || Date.now(), GROUP_DEADLINE_MS, $t("termina"))}</span>
                </div>
                <div className="flex items-end gap-1.5 mt-2">
                  {Array.from({ length: size }).map((_, i) => {
                    const p = players[i];
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center min-w-0">
                        {p ? <Axo morph={p.m} acc={p.a} size={38} /> : <span className="w-[38px] h-[36px] rounded-full border-2 border-dashed border-white/20 flex items-center justify-center text-white/30 text-lg">?</span>}
                        <span className="text-[10.5px] font-bold text-[#C9D6E0] truncate max-w-full mt-0.5">{p ? (p.me ? $t("Tú") : p.n) : "…"}{p && g.kind === "team" ? ` (${p.t})` : ""}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[12px] text-[#9FB3C2] mt-1.5">{$t("{0}/{1} jugaron · los puntos se ven al final{2}", players.length, size, iPlayed ? "" : $t(" · ¡te falta jugar!"))}</p>
                <div className="flex gap-2 mt-2">
                  {g.kind === "team" ? (
                    <>
                      <button onClick={() => share(groupInviteText(g, myTeam, myTeam), groupInviteUrl(id, g, myTeam))} className="flex-1 h-9 rounded-full bg-[#3FD0A8] text-[#08322A] text-[12.5px] font-extrabold flex items-center justify-center gap-1"><Share2 size={13} /> {$t("A mi equipo")}</button>
                      <button onClick={() => share(groupInviteText(g, otherTeam, myTeam), groupInviteUrl(id, g, otherTeam))} className="flex-1 h-9 rounded-full text-[12.5px] font-extrabold flex items-center justify-center gap-1" style={GOLD}><Share2 size={13} /> {$t("A rivales")}</button>
                    </>
                  ) : (
                    <button onClick={() => share(groupInviteText(g), groupInviteUrl(id, g))} className="flex-1 h-9 rounded-full bg-[#3FD0A8] text-[#08322A] text-[12.5px] font-extrabold flex items-center justify-center gap-1"><Share2 size={13} /> {$t("Invitar jugadores")}</button>
                  )}
                </div>
                {canSend && iPlayed && <button onClick={() => onOpenGroup(id)} className="mt-2 w-full h-9 rounded-full text-[12.5px] font-extrabold border border-[#3FD0A8]/50 bg-[#3FD0A8]/10 text-[#7FE8CB]">{$t("Invitar directo a mis amigos")}</button>}
              </div>
            );
          })}
        </Section>
      )}

      {waiting.length > 0 && (
        <Section title={$t("ESPERANDO RESPUESTA")}>
          {waiting.map(([key, entry]) => {
            const me = played[key]?.me;
            return (
              <div key={key} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-3">
                <div className="flex items-start gap-2">
                  <span className="flex-1 min-w-0 text-[14px] font-bold leading-snug">
                    {entry.rival ? $t("Para {0}", entry.rival) : $t("Reto abierto")} · {entry.words ? topicOf(entry.words) : $t("palabras variadas")}{entry.l ? ` · ${langTag(entry.l)}` : ""}
                  </span>
                  <button onClick={() => store.deleteChallenge(key)} aria-label={$t("Borrar reto")} className="w-8 h-8 -mt-1 -mr-1 rounded-full bg-white/[.07] flex-none flex items-center justify-center">
                    <Trash2 size={14} color="#9FB3C2" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="flex-1 flex items-center gap-1 text-[12.5px] text-[#9FB3C2] whitespace-nowrap">
                    {me && <>{$t("Tu récord:")} <b className="text-white">{me.p}</b><span className="opacity-40 mx-1">·</span></>}<Clock size={12} /> {timeLeft(entry.at || Date.now())}
                  </span>
                  {entry.to ? <span className="text-[12px] font-extrabold text-[#7FE8CB] whitespace-nowrap">{$t("✅ En su app")}</span>
                    : canSend && entry.cloud && me && entry.words && (
                      <button onClick={() => onResume(Number(key), entry)} className="h-9 px-3 rounded-full text-[12.5px] font-extrabold whitespace-nowrap" style={GOLD}>{$t("A un amigo")}</button>
                    )}
                  <button onClick={() => resend(key, entry)} className="h-9 px-3.5 rounded-full bg-[#3FD0A8] text-[#08322A] text-[12.5px] font-extrabold flex items-center gap-1.5">
                    <Share2 size={14} /> {$t("Reenviar")}
                  </button>
                </div>
              </div>
            );
          })}
          <p className="text-[12px] text-[#9FB3C2] leading-snug">{$t("Cuando tu amigo juegue, su resultado te llegará aquí solo. Si nadie contesta en 5 días, el reto se borra.")}</p>
        </Section>
      )}

      {friends.length > 0 && <Section title={$t("TUS AMIGOS · {0}", friends.length)}>{friends.map(rivalCard)}</Section>}
      {others.length > 0 && <Section title={$t("TUS RIVALES")}>{others.map(rivalCard)}</Section>}

      {groupsDone.length > 0 && (
        <Section title={$t("RETOS DE GRUPO TERMINADOS")}>
          {groupsDone.map(({ id, g, status }) => (
            <div key={id} className="rounded-[18px] bg-white/[.05] border border-white/10 px-3.5 py-2.5 flex items-center gap-3">
              <span className="text-2xl">{GROUP_KINDS[g.kind].icon}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-extrabold">{GROUP_KINDS[g.kind].label}</span>
                <span className="block text-[12px] text-[#9FB3C2]">{status === "empty" ? $t("Terminó sin rivales suficientes") : $t("{0} jugadores", (g.players || []).length)}</span>
              </span>
              {status === "ready" && <button onClick={() => onOpenGroup(id)} className="text-[12.5px] text-[#6CC4FF] font-bold">{$t("Ver batalla")}</button>}
            </div>
          ))}
        </Section>
      )}

      <BadgesSection store={store} />

      {sheet && <NewChallengeSheet premium={store.isPremium} onPick={pick} onClose={() => setSheet(false)} onPremium={() => { setSheet(false); onOpenPaywall(); }} />}
      {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap z-50">{toast}</div>}
    </div>
  );
}
