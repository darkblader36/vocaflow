import React, { useEffect, useMemo, useRef, useState } from "react";
import Axo from "./Axo";
import Countdown from "./Countdown";
import { bubbleSvg, bubbleGlow, splash } from "./BubbleBattle";
import { Roma } from "./Practice";
import { WORDS } from "../data/words";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { SHOTS, AIM_MS, goalAt, kickResult, settled, tally, botAnswer } from "../lib/penalty";

// Tanda de penales. mine/them = estado de cada quien: n = tiros para los que está listo, q = respuestas [esquina, ms].
// Cada tiro: los dos listos → sale la palabra → eligen esquina → animación. Las respuestas son lo único que viaja.
const SHOW_MS = 2300, BALL = 48;
const ZONE = {
  idle: { background: "rgba(8,24,38,.72)", borderColor: "rgba(200,220,235,.5)" },
  mine: { background: "rgba(245,184,61,.3)", borderColor: "#F5B83D" },
  ok: { background: "rgba(63,208,168,.38)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.3)", borderColor: "#FF8FAB" },
};
const byId = (id) => WORDS[id - 1];

function Dots({ list, right }) {
  const color = right ? "#FF8FAB" : "#3FD0A8";
  return (
    <div className={`flex gap-1 mt-1 flex-wrap ${right ? "justify-end" : ""}`}>
      {Array.from({ length: Math.max(SHOTS, list.length) }, (_, i) => (
        <i key={i} className="w-[15px] h-[15px] rounded-full border-2 flex items-center justify-center not-italic text-[10px] font-black leading-none"
          style={{ borderColor: list[i] && list[i] !== "goal" ? "#6F8494" : color, background: list[i] === "goal" ? color : "transparent", color: "#6F8494" }}>{list[i] && list[i] !== "goal" ? "×" : ""}</i>
      ))}
    </div>
  );
}

export default function PenaltyGame({ kicks, first, host, me, rival, mine, them, bot, frozen, notice, before, onAnswer, onReady, onBot, onMiss, onEnd }) {
  const [k, setK] = useState(0);
  const [stage, setStage] = useState("wait"); // wait → aim → show
  const [shown, setShown] = useState(0); // tiros ya vistos (el marcador no se adelanta a la animación)
  const box = useRef(null), fx = useRef(null), ball = useRef(null), keeper = useRef(null), kicker = useRef(null), zones = useRef([]);
  const t0 = useRef(0), plan = useRef(null), moving = useRef([]);
  const live = useRef({});
  live.current = { mine, frozen };
  const kick = kicks[k], word = byId(kick[0]), g = goalAt(kick);
  const iShoot = (k % 2 === 0) === first;
  const shooter = iShoot ? me : rival, guard = iShoot ? rival : me;
  const myAns = mine.q[k], theirAns = them.q[k];
  const res = stage === "show" ? kickResult(kick, iShoot ? myAns : theirAns, iShoot ? theirAns : myAns) : null;
  const score = useMemo(() => tally(kicks, mine.q.slice(0, shown), them.q.slice(0, shown), first, host), [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { preloadWords(kicks.map((x) => byId(x[0]).en), LANGS[lang].teaches); return stopSpeech; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (o, ms) => {
    const S = live.current;
    if (S.frozen || S.mine.q.length > k) return;
    onAnswer(k, [o, Math.min(AIM_MS, Math.round(ms ?? performance.now() - t0.current))]);
  };
  // Los dos listos: sale la palabra.
  useEffect(() => {
    if (stage !== "wait" || mine.n <= k || them.n <= k) return;
    moving.current.forEach((a) => a.cancel()); moving.current = [];
    t0.current = performance.now(); plan.current = bot ? botAnswer(bot, kick) : null;
    setStage("aim");
    speakLater(word.en, 60);
  }, [stage, mine.n, them.n, k]); // eslint-disable-line react-hooks/exhaustive-deps
  // Se acaba el tiempo; y Burbu contesta a su hora.
  useEffect(() => {
    if (stage !== "aim") return undefined;
    const a = setTimeout(() => answer(-1, AIM_MS), AIM_MS);
    const b = plan.current && setTimeout(() => onBot(k, plan.current), plan.current[1]);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [stage, k]); // eslint-disable-line react-hooks/exhaustive-deps
  // Contestaron los dos → se ve el tiro. Si con la primera respuesta ya quedó decidido, no se espera a la otra.
  useEffect(() => {
    if (stage !== "aim") return undefined;
    if (myAns && theirAns) { setStage("show"); return undefined; }
    const got = theirAns || (bot && myAns);
    if (!got) return undefined;
    const limit = settled(kick, got, theirAns ? !iShoot : iShoot);
    if (limit === null) return undefined;
    const t = setTimeout(() => (theirAns ? answer(-1) : onBot(k, [-1, Math.round(performance.now() - t0.current)])), Math.max(0, limit - (performance.now() - t0.current)));
    return () => clearTimeout(t);
  }, [stage, !!myAns, !!theirAns]); // eslint-disable-line react-hooks/exhaustive-deps

  // Animación del tiro.
  useEffect(() => {
    if (stage !== "show" || !res) return undefined;
    if (myAns[0] !== -1 && myAns[0] !== g) onMiss(word);
    const timers = [], later = (ms, f) => timers.push(setTimeout(f, ms));
    const S = box.current.getBoundingClientRect();
    const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - S.left + r.width / 2, y: r.top - S.top + r.height / 2 }; };
    const shot = iShoot ? myAns[0] : theirAns[0], keep = iShoot ? theirAns[0] : myAns[0];
    const from = mid(ball.current), aim = mid(zones.current[res === "out" ? (shot === -1 ? 0 : shot) : g]);
    // Fuera: el balón pasa por encima de la portería, del lado al que tiró.
    const to = res === "out" ? { x: aim.x + (aim.x < S.width / 2 ? -50 : 50), y: -40 } : aim;
    const run = (el, frames, o) => { const a = el.animate(frames, { fill: "forwards", ...o }); moving.current.push(a); return a; };
    run(kicker.current, [{ transform: "none" }, { transform: "translateX(-8px) rotate(-6deg)", offset: 0.35 }, { transform: "translateX(16px) rotate(9deg)", offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-in-out" });
    // El portero: ataja en la esquina; si no llega, se lanza a otra (o a la que eligió mal).
    const dive = res === "save" ? g : keep !== -1 && keep !== g ? keep : res === "out" ? null : g ^ 1;
    if (dive !== null) {
      const p = mid(zones.current[dive]), c = mid(keeper.current);
      const reach = res === "save" ? 1 : 0.72, side = p.x < c.x ? -1 : 1;
      run(keeper.current, [{ transform: "none" }, { transform: "scale(1.08,.86)", offset: 0.25 }, { transform: `translate(${(p.x - c.x) * reach - side * 6}px, ${(p.y - c.y) * reach}px) rotate(${side * (p.y < c.y ? 38 : 66)}deg)` }], { duration: 430, delay: 260, easing: "cubic-bezier(.3,.7,.3,1)" });
    }
    later(240, () => sfx("throw"));
    const arc = 46, frames = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      frames.push({ transform: `translate(${(to.x - from.x) * t}px, ${(to.y - from.y) * t - arc * 4 * t * (1 - t)}px) rotate(${t * 420}deg) scale(${1 - 0.3 * t})` });
    }
    run(ball.current, frames, { duration: 470, delay: 250, easing: "cubic-bezier(.25,.4,.5,1)" });
    later(720, () => {
      setShown(k + 1);
      const layer = fx.current;
      if (!layer) return;
      if (res === "goal") { sfx(iShoot ? "complete" : "pop"); splash(layer, to, 0, { scale: 0.9, text: $t("¡GOL!") }); ball.current.style.opacity = 0; }
      else if (res === "save") { sfx(iShoot ? "boing" : "complete"); splash(layer, to, 0, { scale: 0.45, text: $t("¡ATAJADA!") }); }
      else { sfx(iShoot ? "wrong" : "whoosh"); splash(layer, { x: S.width / 2, y: 90 }, 0, { scale: 0.45, text: shot === -1 ? $t("¡TIEMPO!") : $t("¡FUERA!") }); }
    });
    later(SHOW_MS, () => {
      if (live.current.frozen) return;
      const now = tally(kicks, live.current.mine.q, themRef.current.q, first, host);
      if (now.over) { onEnd(now.won); return; }
      ball.current.style.opacity = "";
      moving.current.forEach((a) => a.cancel()); moving.current = [];
      setK(k + 1); setStage("wait"); onReady(k + 2);
    });
    return () => timers.forEach(clearTimeout);
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  const themRef = useRef(them);
  themRef.current = them;

  const after = shown > k; // ya se vio en qué acabó
  const face = (isShooter) => {
    if (!after) return stage === "show" ? (isShooter ? "squint" : "surprised") : isShooter ? "content" : "happy";
    return (res === "goal") === isShooter ? "celebrate" : isShooter ? "sad" : "grumpy";
  };
  const sudden = k >= SHOTS * 2;
  const long = word.en.length > 13;
  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]" data-testid="penalty" data-kick={k} data-stage={stage} data-role={iShoot ? "shoot" : "keep"} data-score={score.goals.join("-")} data-answer={window.__vfTest ? g : undefined}>
      <div className="flex items-start gap-2">
        {before}
        <div className="flex-1 min-w-0"><p className="text-[15px] font-extrabold leading-tight">{$t("Tú")}</p><Dots list={score.me} /></div>
        <p className="text-[34px] font-black leading-none tabular-nums">{score.goals[0]}<span className="opacity-50 mx-1">–</span>{score.goals[1]}</p>
        <div className="flex-1 min-w-0 text-right"><p className="text-[15px] font-extrabold leading-tight truncate">{rival.n}</p><Dots list={score.them} right /></div>
      </div>

      <div className="flex-1 min-h-[112px] flex flex-col items-center justify-center text-center">
        <p className="text-[12.5px] font-extrabold px-3 py-1 rounded-full" style={iShoot ? { background: "rgba(245,184,61,.18)", color: "#F5B83D" } : { background: "rgba(108,196,255,.18)", color: "#8FD4FF" }}>
          {sudden && `${$t("Muerte súbita")} · `}{iShoot ? $t("⚽ Tú tiras: toca el significado") : $t("🧤 Tú atajas: gánale al tiro")}
        </p>
        <div className="min-h-[76px] flex flex-col items-center justify-center mt-1">
          {stage === "wait" ? <p className="text-[14px] font-bold text-[#9FB3C2]">…</p> : (
            <><p {...target()} {...fit(word.en, 42, 330, 0.4)} data-testid="word" className={`${long ? "text-[32px]" : "text-[42px]"} font-black leading-tight`}>{word.en}</p><Roma word={word} size={16} />
              <p className="h-6 text-[18px] font-extrabold text-[#3FD0A8] leading-6">{stage === "show" ? word.es : ""}</p></>
          )}
        </div>
      </div>

      <div ref={box} className="relative rounded-[22px] overflow-hidden flex-none" style={{ "--goal": "clamp(214px, 33dvh, 288px)", background: "linear-gradient(180deg,#123049 0,#0F2A40 calc(var(--goal) + 20px),#23805A calc(var(--goal) + 20px),#2F9E6D 100%)" }}>
        <div className="relative mx-2 mt-3 border-[7px] border-b-0 border-[#F4F8FB] rounded-t-lg" style={{ height: "var(--goal)", backgroundImage: "repeating-linear-gradient(45deg,rgba(255,255,255,.13) 0 1px,transparent 1px 13px),repeating-linear-gradient(-45deg,rgba(255,255,255,.13) 0 1px,transparent 1px 13px)" }}>
          {kick[1].map((id, i) => {
            const o = byId(id);
            const st = stage === "show" ? (i === g ? "ok" : i === myAns?.[0] ? "bad" : "idle") : stage === "aim" && myAns?.[0] === i ? "mine" : "idle";
            return (
              <button key={`${k}:${i}`} ref={(e) => { zones.current[i] = e; }} data-nosfx data-testid="corner" disabled={stage !== "aim" || !!myAns || frozen} onPointerDown={() => stage === "aim" && answer(i)} onClick={() => stage === "aim" && answer(i)}
                className="absolute rounded-[14px] border-2 border-dashed px-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
                style={{ width: "36%", height: "calc(50% - 10px)", [i % 2 ? "right" : "left"]: 6, [i < 2 ? "top" : "bottom"]: 6, ...ZONE[st], ...(stage === "show" && st === "idle" ? { opacity: 0.35 } : {}) }}>
                {stage !== "wait" && <><span className="text-[28px] leading-none">{o.emoji}</span><span className="text-[14px] font-bold leading-tight break-words max-w-full">{o.es}</span></>}
              </button>
            );
          })}
        </div>
        <div ref={keeper} className="absolute left-1/2 pointer-events-none" style={{ width: 104, height: 108, marginLeft: -52, top: "calc(var(--goal) - 92px)" }}><Axo morph={guard.m} acc={guard.a} expr={face(false)} size={104} full live /></div>
        <div className="h-[150px] flex items-end">
          <div className="absolute left-3 bottom-2 pointer-events-none" style={{ transform: "scaleX(-1)" }}><div ref={kicker}><Axo morph={shooter.m} acc={shooter.a} expr={face(true)} size={122} full live mirror /></div></div>
          <div ref={ball} className="absolute pointer-events-none" style={{ width: BALL, height: BALL, left: "50%", marginLeft: -BALL / 2 + 6, bottom: 26, filter: `drop-shadow(0 0 8px ${bubbleGlow(shooter.b || "classic")})` }} dangerouslySetInnerHTML={{ __html: bubbleSvg(shooter.b || "classic") }} />
          <p className="absolute right-3 bottom-3 w-[34%] text-right text-[12.5px] font-extrabold text-white/90 leading-tight">{stage === "aim" && myAns ? $t("Esperando a {0}…", rival.n) : iShoot ? $t("Portero: {0}", rival.n) : $t("Tira: {0}", rival.n)}</p>
        </div>
        {notice && <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none" />
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-2.5 flex-none">
        {stage === "aim" && <div key={k} className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#F5B83D,#FF8FAB)", transformOrigin: "left", animation: `vf-drain ${AIM_MS}ms linear forwards` }} />}
      </div>
      <Countdown onDone={() => onReady(1)} />
    </div>
  );
}
