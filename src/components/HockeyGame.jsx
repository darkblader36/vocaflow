import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Axo from "./Axo";
import Countdown from "./Countdown";
import { bubbleSvg, bubbleGlow, splash } from "./BubbleBattle";
import { Roma } from "./Practice";
import { WORDS } from "../data/words";
import { fit } from "../lib/fit";
import { speakLater, stopSpeech, preloadWords } from "../lib/audio";
import { sfx } from "../lib/sound";
import { $t, target, lang, LANGS } from "../lib/i18n";
import { hitPuck, slipPuck, goalPuck, progress, isOver, botPuck, GOAL_MS } from "../lib/puck";

// Mesa de hockey. t = estado de la burbuja (lib/puck.js); side = mi lado (0 = abrí la sala). Solo quien la recibe la mueve:
// onMove(nuevo estado). En la mesa siempre estoy abajo.
const OPT = {
  idle: { background: "rgba(255,255,255,.07)", borderColor: "rgba(255,255,255,.13)" },
  ok: { background: "rgba(63,208,168,.2)", borderColor: "#3FD0A8" },
  bad: { background: "rgba(255,143,171,.16)", borderColor: "#FF8FAB", opacity: 0.45 },
  dim: { background: "rgba(255,255,255,.03)", borderColor: "rgba(255,255,255,.06)", opacity: 0.4 },
};
const byId = (id) => WORDS[id - 1];
const BALL = 56;
// Dónde termina cada recorrido (−1 a 1, dentro de la portería) y qué tanto rebota en las bandas: sale del número de pregunta, igual en los dos celulares.
const rnd = (n) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5; return x - Math.floor(x); };
const lane = (q) => (rnd(q) - 0.5) * 0.62;
const bend = (q) => { const r = rnd(q + 500); return r < 0.3 ? 0 : (r < 0.65 ? -1 : 1) * 0.8; };
const pathX = (q, p) => { const m = 0.42 + rnd(q + 900) * 0.16, tri = p < m ? p / m : (1 - p) / (1 - m); return (lane(q - 1) + (lane(q) - lane(q - 1)) * p) * (1 - tri) + (bend(q) || lane(q)) * tri; };

export default function HockeyGame({ t, kicks, side, me, rival, bot, ready, frozen, notice, before, onReady, onMove, onMiss }) {
  const [go, setGo] = useState(-1); // paso que ya corre (después de la cuenta regresiva o de ver el gol)
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [last, setLast] = useState(null); // la última palabra que devolví, con su significado
  const box = useRef(null), fx = useRef(null), ball = useRef(null), bar = useRef(null);
  const run = useRef({ t0: 0, y: null });
  const L = useRef({});
  L.current = { t, go, frozen, size };
  const mine = t.h === side, on = go === t.k, goal = t.ev === "goal" && !on, over = isOver(t);
  const q = goal ? t.q - 1 : t.q, kick = kicks[q % kicks.length], word = byId(kick[0]), g = kick[1].indexOf(kick[0]);
  const iScored = goal && mine; // después de un gol, la siguiente va hacia quien anotó
  const score = [t.s[side], t.s[1 - side]];

  useEffect(() => { preloadWords(kicks.map((x) => byId(x[0]).en), LANGS[lang].teaches); return stopSpeech; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const f = () => setSize({ w: box.current.clientWidth, h: box.current.clientHeight });
    f();
    const o = new ResizeObserver(f);
    o.observe(box.current);
    return () => o.disconnect();
  }, []);

  // Mesa en perspectiva: v va de 0 (portería del rival) a 1 (la mía); x de −1 a 1.
  const { w, h } = size, top = 66, bottom = Math.max(top + 60, h - 40);
  const half = (v) => (w / 2 - 12) * (0.62 + 0.38 * v);
  const spot = (x, v) => ({ x: w / 2 + x * half(v) * (1 - 0.12), y: top + (bottom - top) * v, s: 0.62 + 0.38 * v });
  const geo = useRef(spot);
  geo.current = spot;

  // Empieza el paso: enseguida si fue un golpe; tras ver el gol si hubo gol; al terminar la cuenta si es el primero.
  useLayoutEffect(() => {
    if (!ready || over) return undefined;
    const start = () => {
      run.current.t0 = performance.now();
      if (t.ev !== "slip") run.current.y = t.h === side ? 0 : 1;
      setGo(t.k);
      if (t.ev !== "slip" && t.h === side) speakLater(byId(kicks[t.q % kicks.length][0]).en, 60);
    };
    if (t.ev !== "goal") { start(); return undefined; }
    const id = setTimeout(start, GOAL_MS);
    return () => clearTimeout(id);
  }, [t.k, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lo que se ve y se oye en cada cambio.
  useEffect(() => {
    if (!t.k) return undefined;
    const layer = fx.current, S = geo.current;
    if (t.ev === "goal") {
      stopSpeech();
      const v = t.h === side ? 0 : 1, p = S(0, v), won = v === 0;
      const id = setTimeout(() => { sfx(won ? "complete" : "wrong"); splash(layer, { x: p.x, y: p.y + (won ? 26 : -14) }, 0, { scale: 0.9, text: $t("¡GOL!") }); }, 170);
      return () => clearTimeout(id);
    }
    const iHit = t.ev !== "slip" && t.h !== side, from = S(lane(t.q - 1), t.h === side ? 0 : 1);
    if (t.ev === "slip") { if (mine) sfx("wrong"); return undefined; }
    if (iHit) setLast({ k: t.k, w: byId(kicks[(t.q - 1) % kicks.length][0]) });
    sfx(t.ev === "smash" ? "throw" : "boing");
    if (t.ev === "smash") splash(layer, { x: from.x, y: from.y + (iHit ? -26 : 34) }, 0, { scale: 0.5, text: $t("¡CAÑONAZO!") });
    return undefined;
  }, [t.k]); // eslint-disable-line react-hooks/exhaustive-deps

  // Movimiento: 60 veces por segundo, sin volver a dibujar la pantalla.
  useEffect(() => {
    let id;
    const tick = () => {
      id = requestAnimationFrame(tick);
      const { t: T, go: G, size: Z } = L.current, R = run.current, el = ball.current;
      if (!el || !Z.w) return;
      const toMe = T.h === side;
      let v, x, op = 1;
      if (G === T.k && !isOver(T)) {
        const p = progress(T, performance.now() - R.t0);
        if (bar.current) bar.current.style.transform = `scaleX(${toMe ? 1 - p : 0})`;
        // Cuando le toca al rival, espera en su orilla hasta saber qué hizo.
        const goalV = toMe ? p : 1 - Math.min(p, 0.97);
        R.y = R.y == null ? goalV : T.ev === "slip" ? R.y + (goalV - R.y) * 0.22 : goalV;
        v = R.y; x = pathX(T.q, toMe ? v : 1 - v); R.x = x;
      } else if (T.ev === "goal") { // entra a la portería y se revienta
        if (R.gk !== T.k) { R.gk = T.k; R.g0 = performance.now(); R.gy = R.y ?? 0.5; R.gx = R.x ?? 0; }
        const f = Math.min(1, (performance.now() - R.g0) / 170), end = toMe ? -0.05 : 1.05;
        v = R.gy + (end - R.gy) * f; x = R.gx * (1 - f * 0.5); op = f < 1 ? 1 : 0;
        if (bar.current) bar.current.style.transform = "scaleX(0)";
      } else { v = 0.46; x = 0; }
      const s = geo.current(x, v);
      el.style.transform = `translate(${s.x - BALL / 2}px, ${s.y - BALL / 2}px) scale(${s.s})`;
      el.style.opacity = op;
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Si me toca y no contesto a tiempo: gol. Burbu contesta a su hora.
  const move = (next) => { const S = L.current; if (!S.frozen && S.t.k === t.k) onMove(next); };
  useEffect(() => {
    if (!on || over || frozen || !(mine || bot)) return undefined;
    const left = Math.max(0, t.l - (performance.now() - run.current.t0));
    const out = setTimeout(() => { if (mine) onMiss(word); move(goalPuck(t)); }, left);
    let b;
    if (!mine) {
      const a = botPuck(bot), ms = t.x.length ? Math.max(450, a.ms * 0.45) : a.ms;
      const wrong = [0, 1, 2, 3].filter((i) => i !== g && !t.x.includes(i));
      if (ms < left) b = setTimeout(() => move(a.ok || wrong.length < 2 ? hitPuck(t, ms) : slipPuck(t, ms, wrong[Math.floor(Math.random() * wrong.length)])), ms);
    }
    return () => { clearTimeout(out); clearTimeout(b); };
  }, [on, t.k, frozen]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (i) => {
    const ms = performance.now() - run.current.t0;
    if (!on || !mine || over || frozen || t.x.includes(i) || ms >= t.l || (t.ev !== "slip" && ms < 150)) return; // 150 ms: un toque que iba para la pregunta anterior
    if (i === g) { stopSpeech(); move(hitPuck(t, ms)); } else { onMiss(word); move(slipPuck(t, ms, i)); }
  };

  const owner = (goal || over ? mine : !mine) ? me : rival; // la burbuja es de quien la golpeó
  const speed = t.n + 1, long = word.en.length > 13;
  const at = (v) => lane(on || goal ? q : 0) * half(v) * 0.88;
  const face = (isMe) => (goal ? (iScored === isMe ? "celebrate" : "sad") : on && mine === isMe ? (t.x.length ? "surprised" : "squint") : "happy");
  const hint = goal ? (iScored ? $t("¡Anotaste!") : $t("Era esta:")) : !on ? "…" : mine ? $t("🏒 ¡Devuélvela antes de que llegue!") : $t("Le toca a {0}…", rival.n);
  const mallet = (color) => (
    <svg viewBox="0 0 48 30" width="44" height="28" aria-hidden="true"><ellipse cx="24" cy="19" rx="22" ry="10" fill="#0B1C29" opacity=".45" /><ellipse cx="24" cy="16" rx="21" ry="10" fill={color} stroke="#2B1838" strokeWidth="2" /><ellipse cx="24" cy="13" rx="15" ry="6.5" fill="#fff" opacity=".28" /><ellipse cx="24" cy="8" rx="8.5" ry="6" fill={color} stroke="#2B1838" strokeWidth="2" /><ellipse cx="22" cy="6" rx="3.6" ry="1.8" fill="#fff" opacity=".7" /></svg>
  );
  const pt = (x, v) => `${(w / 2 + x * half(v)).toFixed(1)} ${(top + (bottom - top) * v).toFixed(1)}`;
  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]" data-testid="hockey" data-k={t.k} data-ev={t.ev} data-mine={mine ? 1 : 0} data-on={on ? 1 : 0} data-score={score.join("-")} data-q={q} data-n={t.n}>
      <div className="flex items-center gap-2 flex-none">
        {before}
        <p className="flex-1 min-w-0 text-[16px] font-extrabold text-[#3FD0A8]">{$t("Tú")}</p>
        <p className="text-[36px] font-black leading-none tabular-nums" data-testid="score">{score[0]}<span className="opacity-50 mx-1">–</span>{score[1]}</p>
        <p className="flex-1 min-w-0 text-right text-[16px] font-extrabold truncate text-[#FF8FAB]">{rival.n}</p>
      </div>

      <div ref={box} className="relative flex-1 min-h-[210px] mt-1">
        {w > 0 && (
          <svg className="absolute inset-0" width={w} height={h} aria-hidden="true">
            <defs><linearGradient id="hk-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1D5A78" /><stop offset="1" stopColor="#2C88A3" /></linearGradient></defs>
            <path d={`M${pt(-1, 1)} l0 11 L${(w / 2 + half(1)).toFixed(1)} ${bottom + 11} L${pt(1, 1)}Z`} fill="#9C6A12" />
            <path d={`M${pt(-1, 0)} L${pt(1, 0)} L${pt(1, 1)} L${pt(-1, 1)}Z`} fill="url(#hk-ice)" stroke="#F5B83D" strokeWidth="7" strokeLinejoin="round" />
            <g fill="none" stroke="#EAF7FF" strokeOpacity=".55" strokeWidth="2.5">
              <path d={`M${pt(-0.97, 0.46)} L${pt(0.97, 0.46)}`} />
              <ellipse cx={w / 2} cy={top + (bottom - top) * 0.46} rx={half(0.46) * 0.3} ry={(bottom - top) * 0.12} />
              <path d={`M${pt(-0.42, 0.015)} Q${pt(0, 0.24)} ${pt(0.42, 0.015)}`} /><path d={`M${pt(-0.42, 0.985)} Q${pt(0, 0.74)} ${pt(0.42, 0.985)}`} />
            </g>
            <path d={`M${pt(-0.42, 0)} L${pt(0.42, 0)}`} stroke="#FF8FAB" strokeWidth="9" strokeLinecap="round" />
            <path d={`M${pt(-0.42, 1)} L${pt(0.42, 1)}`} stroke="#3FD0A8" strokeWidth="10" strokeLinecap="round" />
          </svg>
        )}
        <div className="absolute left-1/2 pointer-events-none" style={{ width: 84, marginLeft: -42, top: top - 74, transform: `translateX(${at(0)}px)`, transition: "transform .32s cubic-bezier(.3,.8,.4,1)" }}>
          <div style={{ transform: "translateX(34px)" }}><Axo morph={rival.m} acc={rival.a} expr={face(false)} size={80} full live /></div>
          <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 scale-[.72]">{mallet("#FF8FAB")}</div>
        </div>
        <div ref={ball} className="absolute left-0 top-0 pointer-events-none" style={{ width: BALL, height: BALL, willChange: "transform", filter: `drop-shadow(0 0 ${8 + Math.min(14, t.n * 2)}px ${t.n >= 4 ? "#FF8F3D" : bubbleGlow(owner.b || "classic")})` }} dangerouslySetInnerHTML={{ __html: bubbleSvg(owner.b || "classic") }} />
        <div className="absolute left-1/2 pointer-events-none" style={{ width: 104, marginLeft: -52, top: bottom - 62, transform: `translateX(${at(1)}px)`, transition: "transform .32s cubic-bezier(.3,.8,.4,1)" }}>
          <div style={{ transform: "translateX(46px)" }}><Axo morph={me.m} acc={me.a} expr={face(true)} size={100} full live /></div>
          <div className="absolute left-1/2 -translate-x-1/2 top-[34px]">{mallet("#3FD0A8")}</div>
        </div>
        {speed > 1 && on && <span key={speed} className="bb-banner absolute top-0 right-0 px-2.5 py-1 rounded-full bg-[#FF8F3D]/20 text-[#FFB070] text-[12.5px] font-bold">{$t("Velocidad x{0}", speed)}</span>}
        {notice && <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none z-[5]" />
      </div>

      <div className="flex-none flex flex-col items-center text-center pt-2" style={{ opacity: on && !mine ? 0.7 : 1 }}>
        <p className="text-[12.5px] font-extrabold" style={{ color: goal ? (iScored ? "#3FD0A8" : "#FF8FAB") : mine ? "#F5B83D" : "#9FB3C2" }}>{hint}</p>
        <div className="min-h-[52px] flex flex-col items-center justify-center">
          {on || goal ? <><p {...target()} {...fit(word.en, 38, 330, 0.4)} data-testid="word" className={`${long ? "text-[30px]" : "text-[38px]"} font-black leading-tight`}>{word.en}</p><Roma word={word} size={15} /></> : <p className="text-[38px] leading-tight">{"\u00a0"}</p>}
        </div>
        <p className="h-[19px] text-[13px] font-bold text-[#3FD0A8] leading-[19px] truncate max-w-full">{on && !mine && last?.k === t.k - t.x.length ? <><span {...target()}>{last.w.en}</span> = {last.w.es}</> : ""}</p>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden my-1.5 flex-none"><div ref={bar} className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#FF8FAB,#F5B83D)", transformOrigin: "left", transform: "scaleX(0)" }} /></div>
      <div className="grid grid-cols-2 gap-2.5 flex-none" data-testid="options" data-answer={window.__vfTest ? g : undefined}>
        {kick[1].map((id, i) => {
          const o = byId(id), show = on || goal;
          const st = goal ? (i === g ? "ok" : "dim") : !on || !mine ? "dim" : t.x.includes(i) ? "bad" : "idle";
          return (
            <button key={`${q}:${i}`} data-nosfx disabled={!on || !mine || frozen} onPointerDown={() => answer(i)} onClick={(e) => { if (e.detail === 0) answer(i); }}
              className="rounded-[18px] border-2 px-2 py-1.5 min-h-[64px] flex flex-col items-center justify-center gap-0.5" style={OPT[st]}>
              {show && <><span className="text-[24px] leading-none">{o.emoji}</span><span className="text-[14.5px] font-bold leading-tight">{o.es}</span></>}
            </button>
          );
        })}
      </div>
      <Countdown onDone={onReady} />
    </div>
  );
}
