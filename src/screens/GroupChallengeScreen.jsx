import React, { useEffect, useMemo, useState } from "react";
import { X, Share2, Swords, Zap, Shell, Clock } from "lucide-react";
import Axo from "../components/Axo";
import ArenaBattle from "../components/ArenaBattle";
import QuestionRound from "../components/QuestionRound";
import BattleShareCard from "../components/BattleShareCard";
import { sfx } from "../lib/sound";
import {
  buildQuestions, shareLink, GROUP_KINDS, GROUP_DEADLINE_MS, groupStatus, groupInviteUrl, groupInviteText,
  rankPlayers, teamScores, badgesFor,
} from "../lib/challenge";
import { cloudEnabled, cloudCreateChallenge, cloudSubmitResult, cloudGroupSlots } from "../lib/cloud";
import { CHALLENGE_XP } from "../hooks/useProgress";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #2A2456 0%, #141A33 60%, #0A1A27 100%)";

// Resultado para el récord de retador: 2 vs 2 = ganar/perder/empatar en equipo; batallas: 1.º gana, último pierde.
function groupOutcome(kind, players) {
  const me = players.find((p) => p.me);
  if (!me) return null;
  if (kind === "team") {
    const sc = teamScores(players);
    const other = me.t === "A" ? "B" : "A";
    return sc[me.t] > sc[other] ? "win" : sc[me.t] < sc[other] ? "loss" : "tie";
  }
  const i = rankPlayers(players).indexOf(me);
  return i === 0 ? "win" : i === players.length - 1 ? "loss" : "mid";
}

// Jugadores vencidos por "mí": en 2 vs 2, los del equipo perdedor (si ganó mi equipo); en batallas, los que quedaron debajo.
function beatenCount(kind, players) {
  const me = players.find((p) => p.me);
  if (!me) return 0;
  if (kind === "team") {
    const sc = teamScores(players);
    const other = me.t === "A" ? "B" : "A";
    return sc[me.t] > sc[other] ? players.filter((p) => p.t === other).length : 0;
  }
  const ranked = rankPlayers(players);
  return ranked.length - 1 - ranked.indexOf(me);
}
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };

// Retos de grupo (premium): 2 vs 2, batalla de 3 y batalla de 5.
//  "gcreate" → el creador (Premium) juega sus 10 preguntas, se crea el reto en el servidor y comparte invitaciones.
//  "gjoin"   → un amigo (gratis o premium) abre la invitación, juega y espera a los demás.
//  "gresult" → todos jugaron (o pasaron 24 h): batalla con castigos según el lugar.
export default function GroupChallengeScreen({ data, store, onClose, onAgain, onSync }) {
  const { mode } = data;
  const [phase, setPhase] = useState(() => {
    if (mode === "gresult") return "result";
    const saved = mode === "gjoin" ? store.groups[data.id] : null;
    if (saved?.players?.some((p) => p.me)) return groupStatus(saved) === "ready" ? "result" : "waiting";
    return "intro";
  });
  const [id, setId] = useState(data.id || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mine, setMine] = useState(null);
  const [reward, setReward] = useState(false);
  const [toast, setToast] = useState("");
  const [name, setName] = useState(store.axo.name && store.axo.name !== "Axo" ? store.axo.name : "");

  const g = id ? store.groups[id] : null;
  const kind = data.kind || g?.kind;
  const info = GROUP_KINDS[kind];
  const seed = data.seed ?? g?.seed;
  const words = data.words || g?.words || [];
  const questions = useMemo(() => buildQuestions(words, seed), [words, seed]);
  // Equipo (2 vs 2): el del enlace, pero se puede cambiar al otro si el del enlace ya está lleno.
  const [team, setTeam] = useState(mode === "gcreate" ? "A" : (data.tm || g?.team || "A"));
  const myTeam = team;
  const otherTeam = myTeam === "A" ? "B" : "A";
  // Lugares ocupados (se consultan antes de jugar para avisar si ya está lleno).
  const [slots, setSlots] = useState(null);
  const [checking, setChecking] = useState(mode === "gjoin" && phase === "intro" && cloudEnabled());
  const [fullAfter, setFullAfter] = useState(null); // se llenó mientras jugaba: { other: hay lugar en el otro equipo }
  useEffect(() => {
    if (!checking) return undefined;
    const stop = setTimeout(() => setChecking(false), 3500); // si tarda, se deja jugar
    cloudGroupSlots(data.id).then((r) => setSlots(r)).finally(() => { clearTimeout(stop); setChecking(false); });
    return () => clearTimeout(stop);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (t) => (t === "A" ? slots?.a : slots?.b) ?? 0;
  const teamFull = (t) => !!slots && count(t) >= 2;
  const groupFull = !!slots && kind !== "team" && slots.total >= (info?.size || 5) && !slots.mine;
  const bothFull = kind === "team" && teamFull("A") && teamFull("B") && !slots?.mine;
  const expiredJoin = mode === "gjoin" && !store.groups[data.id]?.players?.some((p) => p.me)
    && ((data.at && Date.now() > data.at + GROUP_DEADLINE_MS) || (slots?.expired && !slots?.mine));

  // Al ver el resultado: se marca como visto y se da el premio por ganar (1 concha por jugador vencido).
  useEffect(() => {
    if (phase !== "result" || !id || !g || groupStatus(g) !== "ready") return;
    store.markGroupSeen(id);
    const beaten = beatenCount(g.kind, g.players || []);
    if (beaten > 0) store.awardWin(`g:${id}`, beaten);
    const o = groupOutcome(g.kind, g.players || []);
    if (o) store.recordOutcome(`g:${id}`, o);
    const meP = (g.players || []).find((p) => p.me);
    // Los logros se avisan cuando termina la animación (para no adelantar el resultado).
    if (meP) setTimeout(() => store.unlockBadges(badgesFor({ me: meP, won: o === "win", kind: g.kind, place: rankPlayers(g.players).indexOf(meP), total: g.players.length })), 7000);
  }, [phase, g?.players?.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const share = async (text, url) => {
    const r = await shareLink(text, url);
    if (r === "copied") flash("¡Enlace copiado! Pégalo en WhatsApp");
    else if (r === "fail") flash("No se pudo compartir el enlace");
  };

  // Guardar el resultado en el servidor (crear el reto o unirse). Se puede reintentar si no hay internet.
  const upload = async (me, teamOverride) => {
    const myTeam = teamOverride || team;
    setBusy(true); setError(""); setFullAfter(null);
    const result = { ...me, k: kind, ...(kind === "team" ? { t: myTeam } : {}) };
    if (mode === "gcreate") {
      const newId = cloudEnabled() ? await cloudCreateChallenge({ seed, words, result }) : null;
      if (!newId) { setBusy(false); setError("No se pudo crear el reto. Revisa tu internet e intenta otra vez."); return; }
      store.saveGroup(newId, { kind, seed, words, team: "A", at: Date.now(), creator: true, from: me, players: [{ ...me, t: kind === "team" ? "A" : null, me: true }] });
      setId(newId);
      setPhase("invite");
    } else {
      const ok = cloudEnabled() ? await cloudSubmitResult(data.id, result, null) : false;
      if (!ok) {
        // ¿Se llenó mientras jugaba? (o solo falló el internet)
        const now = await cloudGroupSlots(data.id);
        setBusy(false);
        if (now && kind === "team" && ((myTeam === "A" ? now.a : now.b) >= 2)) {
          const other = (myTeam === "A" ? now.b : now.a) < 2;
          setFullAfter({ other });
          setError(other ? "Tu equipo se llenó mientras jugabas." : "Los dos equipos se llenaron mientras jugabas. Tu resultado no cuenta en este reto, pero sí ganaste tu XP.");
          return;
        }
        if (now && kind !== "team" && now.total >= info.size) {
          setError("La batalla se llenó mientras jugabas. Tu resultado no cuenta en este reto, pero sí ganaste tu XP.");
          setFullAfter({ other: false });
          return;
        }
        setError("No se pudo enviar tu resultado. Revisa tu internet e intenta otra vez.");
        return;
      }
      const prev = store.groups[data.id];
      store.saveGroup(data.id, {
        kind, seed, words, team: myTeam, at: data.at || prev?.at || Date.now(), creator: false, from: data.from,
        players: [...(prev?.players || []).filter((p) => !p.me), { ...me, t: kind === "team" ? myTeam : null, me: true }],
      });
      setPhase("waiting");
      onSync?.(); // trae del servidor a los demás jugadores (para ver cuántos van)
    }
    setBusy(false);
  };

  const finish = (scores) => {
    if (!store.onboarded && name.trim()) store.setAxoName(name);
    const finalName = (!store.onboarded && name.trim()) ? name.trim().slice(0, 14) : (store.axo.name || "Axo");
    const me = { n: finalName, m: store.axo.morph, a: store.axo.acc, p: scores.reduce((a, b) => a + b, 0), c: scores.filter((x) => x > 0).length, q: scores, b: store.bubbleSkin };
    setMine(me);
    setReward(store.challengeRewardsLeft > 0);
    store.recordChallenge({ seed, me, them: null, sent: null, words });
    sfx("whoosh");
    setPhase("upload");
    upload(me);
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-[45] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      {children}
      {toast && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-2xl bg-[#0B1C29] border border-white/15 text-sm font-bold shadow-xl whitespace-nowrap">{toast}</div>}
    </div>
  );
  const closeBtn = <button onClick={onClose} aria-label="Cerrar" className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>;
  const doneBtn = (
    <button onClick={onClose} className="w-full mt-2 h-12 rounded-[18px] border-[1.5px] border-white/25 text-white font-extrabold">
      {store.onboarded ? "Ir a Retos" : "¡Quiero aprender inglés!"}
    </button>
  );
  const rewardLine = reward && (
    <div className="flex items-center justify-center gap-2 text-sm rounded-2xl px-3 py-2 mt-3 bg-white/[.06] text-[#C9D6E0] w-full">
      <Zap size={16} color="#6CC4FF" fill="#6CC4FF" /> <b className="text-white">+{CHALLENGE_XP}</b> XP
    </div>
  );
  const header = (
    <div className="flex w-full items-center">
      {closeBtn}
      <p className="flex-1 text-[11px] font-extrabold tracking-[.2em] text-[#F5B83D] text-center -ml-8">{info.icon} {info.label.toUpperCase()}</p>
    </div>
  );

  if (!info) return shell(<div className="p-6">{closeBtn}<p>Este reto no es válido.</p></div>);

  if (expiredJoin) {
    return shell(
      <div className="flex-1 px-5 pt-3 pb-8 flex flex-col items-center text-center">
        {header}
        <div className="mt-6"><Axo morph={data.from.m} acc={data.from.a} expr="sleep" size={124} full live /></div>
        <p className="text-2xl font-black mt-3">Este reto ya terminó</p>
        <p className="text-[15px] text-[#C9D6E0] mt-2">Los retos de grupo duran 24 horas. Pídele a <b className="text-white">{data.from.n}</b> que arme otro.</p>
        <div className="flex-1" />
        {doneBtn}
      </div>
    );
  }

  // ----- Ya no hay lugar (antes de jugar) -----
  if (phase === "intro" && (bothFull || groupFull)) {
    return shell(
      <div className="flex-1 px-5 pt-3 pb-8 flex flex-col items-center text-center">
        {header}
        <div className="mt-6"><Axo morph={data.from.m} acc={data.from.a} expr="surprised" size={124} full live /></div>
        <p className="text-2xl font-black mt-3">Este reto ya está completo</p>
        <p className="text-[15px] text-[#C9D6E0] mt-2">{kind === "team" ? "Los dos equipos ya tienen 2 jugadores." : `Ya jugaron ${info.size} personas.`} Pídele a <b className="text-white">{data.from.n}</b> que arme otro y te invite desde el principio.</p>
        <div className="flex-1" />
        {doneBtn}
      </div>
    );
  }

  // ----- Presentación -----
  if (phase === "intro") {
    const creating = mode === "gcreate";
    const linkTeamFull = !creating && kind === "team" && teamFull(myTeam) && !slots?.mine;
    const teamName = (t) => (t === "A" ? `equipo de ${data.from?.n}` : `equipo rival de ${data.from?.n}`);
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col">
        {header}
        <div className="flex flex-col items-center text-center mt-2">
          <div className="mt-1"><Axo morph={creating ? store.axo.morph : data.from.m} acc={creating ? store.axo.acc : data.from.a} expr={creating ? "celebrate" : "wink"} size={118} full live /></div>
          {creating ? (
            <>
              <p className="text-2xl font-black mt-1">Arma tu {info.label}</p>
              <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">Juega primero y luego invita a tus amigos{kind === "team" ? ": uno a tu equipo y dos rivales" : ` (hasta ${info.size - 1})`}. Tienen <b className="text-white">24 horas</b> para jugar las mismas preguntas.</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-black mt-1"><span className="text-[#3FD0A8]">{data.from.n}</span> te invitó</p>
              <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">
                {kind === "team" ? <>Reto <b className="text-white">2 vs 2</b> · juegas en el <b className="text-white">{teamName(myTeam)}</b>.</> : <>Batalla de hasta <b className="text-white">{info.size} jugadores</b>.</>}
                {" "}Los puntos se ven al final, cuando jueguen todos.
              </p>
              {slots && !linkTeamFull && (
                <p className="mt-2 text-[12.5px] font-bold text-[#9FB3C2]">
                  {kind === "team" ? `Equipo de ${data.from.n}: ${count("A")}/2 · Rivales: ${count("B")}/2` : `Van ${slots.total} de ${info.size} jugadores`}
                </p>
              )}
              {linkTeamFull && (
                <div className="mt-3 w-full rounded-[18px] px-4 py-3 text-left border border-[#FF8FAB]/50 bg-[#FF8FAB]/10">
                  <p className="text-[14.5px] font-extrabold">El {teamName(myTeam)} ya está completo (2/2)</p>
                  <p className="text-[13px] text-[#C9D6E0] mt-0.5">Todavía hay lugar en el {teamName(otherTeam)} ({count(otherTeam)}/2).</p>
                  <button onClick={() => setTeam(otherTeam)} className="mt-2 w-full h-11 rounded-full bg-[#3FD0A8] text-[#08322A] font-extrabold text-[14px]">
                    Unirme al {teamName(otherTeam)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
        <div className="mt-4 rounded-[18px] bg-white/[.06] border border-white/10 px-4 py-3 text-[13.5px] text-[#C9D6E0] leading-relaxed">
          ⚡ 10 preguntas variadas, algunas con ⭐ palabras de Premium.<br />
          🎯 100 puntos por acierto y hasta 50 más por rapidez.<br />
          {kind === "team" ? <>🫧 El equipo que pierda se lleva una burbuja gigante.</> : <>🥇 Podio para los mejores; 🫧 el último recibe la burbuja grande.</>}
        </div>
        {!store.onboarded && (
          <label className="mt-4 block">
            <span className="text-[13px] font-bold text-[#9FB3C2]">Nombre de tu Axo (opcional)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Axo"
              className="mt-1.5 w-full h-12 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-base outline-none focus:border-[#3FD0A8]" />
          </label>
        )}
        <div className="flex-1" />
        <button onClick={() => { sfx("whoosh"); setPhase("play"); }} disabled={checking || linkTeamFull}
          className="mt-6 h-14 rounded-[18px] font-extrabold text-[17px] flex items-center justify-center gap-2 disabled:opacity-50" style={GOLD}>
          <Swords size={20} /> {checking ? "Revisando lugares…" : creating ? "¡A jugar!" : "Aceptar el reto"}
        </button>
      </div>
    );
  }

  if (phase === "play") return shell(<QuestionRound questions={questions} onClose={onClose} onFinish={finish} />);

  // ----- Subiendo resultado (con reintento) -----
  if (phase === "upload") {
    return shell(
      <div className="flex-1 px-5 pt-3 pb-8 flex flex-col items-center text-center">
        {header}
        <div className="mt-8"><Axo morph={store.axo.morph} acc={store.axo.acc} expr={error ? "think" : "celebrate"} size={124} full live /></div>
        <p className="text-[54px] font-black leading-none mt-3">{mine?.p ?? 0}</p>
        <p className="text-sm text-[#9FB3C2] mt-1">puntos · {mine?.c ?? 0}/10 correctas</p>
        {rewardLine}
        <p className="text-[14px] text-[#C9D6E0] mt-5">{error || (busy ? "Guardando tu resultado…" : "")}</p>
        <div className="flex-1" />
        {fullAfter?.other && (
          <button onClick={() => { setTeam(otherTeam); upload(mine, otherTeam); }} disabled={busy} className="w-full h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold text-[16px] disabled:opacity-60">
            Contar mi resultado en el otro equipo
          </button>
        )}
        {error && !fullAfter && <button onClick={() => upload(mine)} disabled={busy} className="w-full h-14 rounded-[18px] font-extrabold text-[17px] disabled:opacity-60" style={GOLD}>Intentar otra vez</button>}
        {doneBtn}
      </div>
    );
  }

  // ----- Invitar (creador) -----
  if (phase === "invite" && g) {
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        {header}
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={118} full live />
        <p className="text-[11px] font-extrabold tracking-[.18em] text-[#F5B83D] mt-2">¡TU PARTE ESTÁ LISTA!</p>
        <p className="text-[50px] font-black leading-none mt-1">{mine?.p}</p>
        <p className="text-sm text-[#9FB3C2] mt-1">puntos · {mine?.c}/10 correctas · nadie verá tus puntos hasta el final</p>
        {rewardLine}
        <p className="text-[14px] text-[#C9D6E0] mt-4">{kind === "team" ? "Invita a 1 amigo a tu equipo y a 2 rivales." : `Invita hasta ${info.size - 1} amigos. Puedes mandar el enlace a varios.`} Tienen 24 horas.</p>
        <div className="flex-1" />
        {kind === "team" ? (
          <>
            <button onClick={() => share(groupInviteText(g, "A", "A"), groupInviteUrl(id, g, "A"))} className="w-full mt-5 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold text-[16px] flex items-center justify-center gap-2"><Share2 size={19} /> Invitar a mi equipo</button>
            <button onClick={() => share(groupInviteText(g, "B", "A"), groupInviteUrl(id, g, "B"))} className="w-full mt-2 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><Share2 size={19} /> Invitar rivales</button>
          </>
        ) : (
          <button onClick={() => share(groupInviteText(g), groupInviteUrl(id, g))} className="w-full mt-5 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><Share2 size={19} /> Invitar jugadores</button>
        )}
        {doneBtn}
      </div>
    );
  }

  // ----- Esperando a los demás (invitado) -----
  if (phase === "waiting" || (phase === "result" && g && groupStatus(g) !== "ready")) {
    const players = g?.players || [];
    return shell(
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
        {header}
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="think" size={118} full live />
        <p className="text-2xl font-black mt-2">¡Listo! Ya jugaste</p>
        <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">Verás quién ganó (y quién se mojó 🫧) cuando jueguen todos, o al terminar las 24 horas. Te avisaremos en <b className="text-white">Retos</b>.</p>
        {mine && <p className="text-sm text-[#9FB3C2] mt-2">Hiciste {mine.p} puntos · {mine.c}/10 correctas</p>}
        {rewardLine}
        <p className="flex items-center gap-1 text-[12.5px] text-[#9FB3C2] mt-3"><Clock size={12} /> {players.length}/{info.size} jugaron</p>
        <div className="flex-1" />
        {kind !== "team" && g && (
          <button onClick={() => share(groupInviteText(g), groupInviteUrl(id, g))} className="w-full mt-5 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}><Share2 size={19} /> Invitar a más amigos</button>
        )}
        {kind === "team" && g && (
          <button onClick={() => share(groupInviteText(g, myTeam, myTeam), groupInviteUrl(id, g, myTeam))} className="w-full mt-5 h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] font-extrabold text-[16px] flex items-center justify-center gap-2"><Share2 size={19} /> Invitar a mi equipo</button>
        )}
        {doneBtn}
      </div>
    );
  }

  // ----- Resultado: batalla -----
  const players = g?.players || [];
  const me = players.find((p) => p.me);
  let title = "¡TERMINÓ!", color = "#F5B83D";
  if (kind === "team") {
    const sc = teamScores(players);
    const win = sc.A === sc.B ? null : sc.A > sc.B ? "A" : "B";
    title = !win ? "¡EMPATE!" : win === me?.t ? "¡GANÓ TU EQUIPO!" : "¡TU EQUIPO SE MOJÓ!";
    color = !win ? "#fff" : win === me?.t ? "#F5B83D" : "#FF8FAB";
  } else if (me) {
    const place = rankPlayers(players).indexOf(me);
    title = place === 0 ? "¡PRIMER LUGAR!" : place === players.length - 1 ? "¡ÚLTIMO LUGAR!" : `¡${place + 1}.º LUGAR!`;
    color = place === 0 ? "#F5B83D" : place === players.length - 1 ? "#FF8FAB" : "#fff";
  }
  return shell(
    <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 flex flex-col items-center text-center">
      {header}
      <ArenaBattle kind={kind} players={players} banner={<>
        <p className="bb-banner text-[28px] font-black" style={{ color }}>{title}</p>
        {beatenCount(kind, players) > 0 && (
          <p className="bb-banner text-[14px] font-extrabold text-[#F5B83D] -mt-1">🐚 +{beatenCount(kind, players)} {beatenCount(kind, players) === 1 ? "concha" : "conchas"} por ganar{kind === "team" ? "" : ` (le ganaste a ${beatenCount(kind, players)})`}</p>
        )}
      </>} />
      {(() => {
        const ranked = rankPlayers(players);
        const place = me ? ranked.indexOf(me) : -1;
        const sc = kind === "team" ? teamScores(players) : null;
        const detail = kind === "team" ? `Mi equipo ${sc[me?.t || "A"]} – ${sc[me?.t === "B" ? "A" : "B"]} rivales` : me ? `Quedé en ${place + 1}.º lugar de ${players.length} · ${me.p} puntos` : "";
        const text = kind === "team" ? `🤝 ${title.replace(/¡|!/g, "")} en un 2 vs 2 de VocaFlow. ¿Te animas a la revancha?`
          : `${info.icon} Quedé en ${place + 1}.º lugar en una ${info.label} de VocaFlow. ¿Te unes a la próxima?`;
        return <BattleShareCard className="mt-3" data={{ kind: kind === "team" ? "team" : "battle", label: info.label, players, title, titleColor: color, detail }} text={text} />;
      })()}
      <div className="flex-1" />
      <button onClick={() => (store.isPremium ? onAgain(kind) : onAgain(null))} className="w-full mt-5 h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2" style={GOLD}>
        <Swords size={19} /> {store.isPremium ? "Armar otro reto" : "Armar uno (Premium)"}
      </button>
      {doneBtn}
    </div>
  );
}
