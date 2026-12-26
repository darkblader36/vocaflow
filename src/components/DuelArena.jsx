import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Axo from "./Axo";
import { bubbleSvg, bubbleGlow, splash } from "./BubbleBattle";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// Escenario del duelo en vivo: los dos Axos frente a frente con su barra de vida.
// ref.hit(lado, vida): ese lado lanza una burbuja; al reventar, la barra del otro baja a "vida".
const RELEASE = 130, FLIGHT = 460, SIZE = 128, MOVES = ["bb-throw", "bb-hit-light", "bb-cheer"];

function LifeBar({ p, life, max, right }) {
  const k = life / max;
  return (
    <div className="flex-1 min-w-0" data-testid={right ? "life-rival" : "life-me"} data-life={life}>
      <div className={`flex items-baseline gap-1.5 text-[15px] font-extrabold ${right ? "flex-row-reverse" : ""}`}>
        <span className="truncate">{right ? p.n : $t("Tú")}</span>
        <span className="tabular-nums text-[#9FB3C2]">{life}</span>
      </div>
      <div className="h-[18px] mt-1 rounded-full bg-black/35 border border-white/15 overflow-hidden flex" style={{ justifyContent: right ? "flex-end" : "flex-start" }}>
        <div className="h-full rounded-full" style={{ width: `${k * 100}%`, transition: "width .3s cubic-bezier(.2,.8,.3,1), background .3s", background: k > 0.5 ? "linear-gradient(180deg,#5FE6C0,#2BA886)" : k > 0.25 ? "linear-gradient(180deg,#FFD36B,#E39A1E)" : "linear-gradient(180deg,#FF9FB5,#E0506F)" }} />
      </div>
    </div>
  );
}

export default forwardRef(function DuelArena({ left, right, max, before, notice }, ref) {
  const stage = useRef(null), fx = useRef(null);
  const el = { left: useRef(null), right: useRef(null) };
  const faceT = useRef({});
  const [life, setLife] = useState({ left: max, right: max });
  const [face, setFace] = useState({});

  const show = (side, f, ms) => {
    clearTimeout(faceT.current[side]);
    setFace((s) => ({ ...s, [side]: f }));
    faceT.current[side] = setTimeout(() => setFace((s) => ({ ...s, [side]: null })), ms);
  };
  const move = (side, cls) => { // reinicia la animación aunque sea la misma
    const e = el[side].current;
    if (!e) return;
    e.classList.remove(...MOVES);
    void e.offsetWidth;
    e.classList.add(cls);
  };
  const spot = (side, sel, up) => {
    const s = stage.current.getBoundingClientRect(), r = (el[side].current.querySelector(sel) || el[side].current).getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * up };
  };

  useImperativeHandle(ref, () => ({
    hit(side, left_) {
      const to = side === "left" ? "right" : "left";
      const skin = (side === "left" ? left : right).b || "classic";
      move(side, "bb-throw"); show(side, "squint", 420);
      sfx("throw");
      setTimeout(() => {
        if (!stage.current) return;
        const a = spot(side, ".axo-arm-r", 0.2), b = spot(to, ".axo-head", 0.56);
        const ball = document.createElement("div");
        ball.className = "bb-bubble";
        ball.innerHTML = `<div class="bb-bubble-in" style="filter:drop-shadow(0 0 8px ${bubbleGlow(skin)})">${bubbleSvg(skin)}</div>`;
        fx.current.appendChild(ball);
        const frames = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          frames.push({ transform: `translate(${a.x + (b.x - a.x) * t - 24}px, ${a.y + (b.y - a.y) * t - 34 * 4 * t * (1 - t) - 24}px) scale(${0.6 + 0.35 * Math.min(1, t * 3)})` });
        }
        ball.animate(frames, { duration: FLIGHT, easing: "cubic-bezier(.35,.1,.6,1)", fill: "forwards" });
        setTimeout(() => {
          ball.remove();
          if (!stage.current) return;
          sfx("pop");
          splash(fx.current, b, side === "left" ? 1 : -1, { scale: 0.62, text: null });
          move(to, "bb-hit-light"); show(to, "surprised", 500);
          setLife((s) => ({ ...s, [to]: Math.min(s[to], left_) }));
        }, FLIGHT);
      }, RELEASE);
    },
  }));

  const mood = (side) => face[side] || (life[side] <= max / 4 ? "grumpy" : "happy");
  const fighter = (side, p) => (
    <div className="relative" style={{ width: SIZE, height: SIZE + 4, transform: side === "left" ? "scaleX(-1)" : undefined }}>
      <div ref={el[side]} className="bb-a" style={{ width: SIZE, height: SIZE + 4 }}>
        <Axo morph={p.m} acc={p.a} expr={mood(side)} size={SIZE} full live mirror={side === "left"} />
        {life[side] <= max / 2 && <span className="bb-drips"><i>💧</i><i>💧</i></span>}
      </div>
    </div>
  );
  return (
    <div className="w-full">
      <div className="flex items-start gap-3">{before}<LifeBar p={left} life={life.left} max={max} /><LifeBar p={right} life={life.right} max={max} right /></div>
      <div ref={stage} className="relative flex justify-between items-end px-3 pt-9 pb-1 rounded-[22px] overflow-hidden mt-1.5" style={{ background: "radial-gradient(90% 40% at 50% 100%, rgba(63,208,168,.22), transparent 70%)" }}>
        {fighter("left", left)}
        {fighter("right", right)}
        {notice && <div className="absolute top-1 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#0B1C29] border border-[#FFC37A]/60 text-[13px] font-bold text-[#FFC37A] whitespace-nowrap z-10">{notice}</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none" />
      </div>
    </div>
  );
});
