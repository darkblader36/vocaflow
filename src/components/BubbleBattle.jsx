import React, { useEffect, useRef, useState } from "react";
import { headRise, crowned } from "../lib/axo";
import { iconUrl } from "../lib/icons";
import { RotateCcw } from "lucide-react";
import Axo from "./Axo";
import { sfx } from "../lib/sound";
import { BUBBLE_SKINS, skinDef } from "../lib/challenge";
import { bossBadgeSvg } from "../lib/bosses";
import { $t } from "../lib/i18n";

// Final de un reto 1 vs 1: el Axo ganador carga una burbuja, se la lanza al perdedor en arco,
// revienta en su cara ("¡PLOP!"), el perdedor sale golpeado, se marea y queda triste y mojado,
// y al ganador le cae la corona y festeja. En empate las dos burbujas chocan en el aire.
//
// Los Axos se miran: el de la izquierda va volteado (scaleX -1). Así, en las coordenadas propias de
// cada Axo, "hacia el rival" siempre es -x. Lanza con el brazo de atrás (axo-arm-r), por encima del hombro,
// y apunta con el de adelante (axo-arm-l). Animaciones en index.css (bb-*).

const T = { charge: 700, throw: 1350, release: 1500, flight: 480 }; // ms (desde que la escena es visible)
const IMPACT = T.release + T.flight;

// Burbuja dibujada según su estilo (lib/challenge.js → BUBBLE_SKINS). Ids únicos para que dos burbujas
// distintas en pantalla no compartan degradados.
let bubbleUid = 0;
export function bubbleSvg(skinId = "classic") {
  const k = skinDef(skinId) || BUBBLE_SKINS.classic;
  const u = `bb${++bubbleUid}`;
  const rimStops = k.rim.map((c, i) => `<stop offset="${(i / (k.rim.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("");
  const dark = !!k.stars;
  const stars = k.stars ? [[20, 22, 1.4], [38, 30, 1.1], [27, 40, 1.6], [42, 18, 0.9], [16, 34, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join("") : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="100%" height="100%" overflow="visible">
  <defs>
    <radialGradient id="${u}f" cx="42%" cy="38%" r="62%"><stop offset="0" stop-color="${k.fill[0]}" stop-opacity="${dark ? 0.75 : 0.18}"/><stop offset=".72" stop-color="${k.fill[1]}" stop-opacity="${dark ? 0.8 : 0.24}"/><stop offset="1" stop-color="${k.fill[2]}" stop-opacity="${dark ? 0.9 : 0.55}"/></radialGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1">${rimStops}</linearGradient>
  </defs>
  <circle cx="30" cy="30" r="27" fill="url(#${u}f)" stroke="url(#${u}r)" stroke-width="2.8"/>${stars}${bubbleCenter(k, u)}
  <path d="M14 22 Q19 12 30 10" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/>
  <circle cx="40" cy="15" r="2.6" fill="#fff" opacity=".85"/>
  <path d="M44 42 Q40 47 33 48" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".45"/>
</svg>`;
}
// Centro de la burbuja: la carita del jefe del capítulo (recortada en círculo) o el emoji.
function bubbleCenter(k, u) {
  const face = k.chapter ? bossBadgeSvg(k.chapter, { x: 9, y: 9, size: 42 }) : "";
  if (face) return `<clipPath id="${u}c"><circle cx="30" cy="30" r="25.6"/></clipPath><g clip-path="url(#${u}c)">${face}</g>`;
  const icon = k.emoji && iconUrl(k.emoji);
  if (icon) return `<image x="18" y="18" width="24" height="24" href="${icon}"/>`;
  return k.emoji ? `<text x="30" y="38" font-size="22" text-anchor="middle">${k.emoji}</text>` : "";
}
export const bubbleGlow = (skinId) => (skinDef(skinId) || BUBBLE_SKINS.classic).glow;

export const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function useCountUp(target, start, ms = 750) {
  const [v, setV] = useState(start ? 0 : target);
  useEffect(() => {
    if (!start) { setV(target); return undefined; }
    let raf; const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, ms]);
  return v;
}

function Side({ p, side, face, cls, crown, foam, dizzy, wet, innerRef, label, win, started }) {
  const shown = useCountUp(p.p, started);
  return (
    <div className="flex flex-col items-center" style={{ width: "46%" }}>
      <div className="relative" style={{ width: 118, height: 122, transform: side === "left" ? "scaleX(-1)" : undefined }}>
        <div ref={innerRef} className={`bb-a ${cls}`} style={{ width: 118, height: 122 }}>
          <Axo morph={p.m} acc={crown ? crowned(p.a) : p.a} expr={face} size={118} full live mirror={side === "left"} />
          {crown && <span className="bb-crown" style={{ marginTop: -headRise(crowned(p.a)) * 118 / 248 }}>👑</span>}
          {foam && <span className="bb-foam" style={{ marginTop: -headRise(p.a) * 118 / 248 }}><i /><i /><i /><i /><i /></span>}
          {dizzy && <span className="bb-stars"><i>⭐</i><i>💫</i><i>⭐</i></span>}
          {wet && <span className="bb-drips"><i>💧</i><i>💧</i></span>}
        </div>
      </div>
      <p className="text-[15px] font-extrabold mt-1.5 truncate max-w-full">{p.n}</p>
      <p className="text-[11px] font-bold tracking-[.12em] text-[#9FB3C2]">{label}</p>
      <p className="text-[30px] font-black leading-none mt-1 tabular-nums" style={{ color: win ? "#F5B83D" : "#EAF2F7" }}>{started ? shown : 0}</p>
      <p className="text-[12px] font-semibold text-[#9FB3C2]">{p.note ?? $t("{0}/10 correctas", p.c)}</p>
    </div>
  );
}

export default function BubbleBattle({ left, right, outcome, banner, says }) {
  const [run, setRun] = useState(0);
  return <Battle key={run} left={left} right={right} outcome={outcome} banner={banner} says={says} onReplay={() => setRun((r) => r + 1)} />;
}

function Battle({ left, right, outcome, banner, says, onReplay }) {
  const stage = useRef(null);
  const fx = useRef(null);
  const refs = { left: useRef(null), right: useRef(null) };
  const winner = outcome === "tie" ? null : outcome; // "left" | "right" | null
  const loser = winner === "left" ? "right" : winner === "right" ? "left" : null;
  const skip = reduced();

  // Estado visual de cada lado.
  const [st, setSt] = useState(() => skip ? endState(winner, loser) : {
    left: { face: "happy", cls: "" }, right: { face: "happy", cls: "" },
    crown: false, foam: null, dizzy: null, wet: null, banner: false, says: false, shake: false,
  });
  const set = (patch) => setSt((s) => ({ ...s, ...patch }));
  const setSide = (side, patch) => setSt((s) => ({ ...s, [side]: { ...s[side], ...patch } }));

  const [started, setStarted] = useState(skip);

  // La función empieza cuando ya no está la pantalla de carga (al abrir la app desde el enlace).
  useEffect(() => {
    if (skip) return undefined;
    let t;
    const check = () => {
      if (document.querySelector("[data-splash]")) { t = setTimeout(check, 120); return; }
      t = setTimeout(() => setStarted(true), 350);
    };
    check();
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (skip || !started) return undefined;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const throwers = winner ? [winner] : ["left", "right"];
    const bubbles = [];
    let raf = 0;

    const rel = (el) => {
      const s = stage.current.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };
    // Mano del brazo que lanza (centro de sus deditos) y centro de la cara.
    const hand = (side) => {
      const toes = refs[side].current?.querySelectorAll(".axo-arm-r .axo-pose > circle");
      if (!toes || !toes.length) return { x: 0, y: 0 };
      let x = 0, y = 0;
      toes.forEach((c) => { const r = rel(c); x += r.x + r.w / 2; y += r.y + r.h / 2; });
      return { x: x / toes.length, y: y / toes.length - 10 };
    };
    const faceOf = (side) => {
      const head = refs[side].current?.querySelector(".axo-head");
      const r = rel(head);
      return { x: r.x + r.w / 2, y: r.y + r.h * 0.56 };
    };
    const makeBubble = (side) => {
      const skin = (side === "left" ? left : right)?.b || "classic";
      const el = document.createElement("div");
      el.className = "bb-bubble";
      el.innerHTML = `<div class="bb-bubble-in" style="filter:drop-shadow(0 0 10px ${bubbleGlow(skin)})">${bubbleSvg(skin)}</div>`;
      fx.current.appendChild(el);
      return el;
    };
    const place = (el, p) => { el.style.transform = `translate(${p.x - 24}px, ${p.y - 24}px)`; };

    // 1) Cargar: el ganador se echa para atrás con la burbuja creciendo en la mano.
    at(T.charge, () => {
      throwers.forEach((side) => {
        setSide(side, { face: "squint", cls: "bb-charge" });
        const el = makeBubble(side);
        bubbles.push({ side, el });
        el.firstChild.animate([
          { transform: "scale(.05)" }, { transform: "scale(.55,.45)", offset: 0.35 }, { transform: "scale(.8,.95)", offset: 0.6 },
          { transform: "scale(1.08,.9)", offset: 0.8 }, { transform: "scale(1)" },
        ], { duration: 640, easing: "ease-out", fill: "forwards" });
      });
      const follow = () => { bubbles.forEach((b) => !b.flying && place(b.el, hand(b.side))); raf = requestAnimationFrame(follow); };
      follow();
    });
    at(T.throw - 240, () => sfx("throw"));
    // 2) Lanzar: el rival ve venir la burbuja.
    at(T.throw, () => {
      throwers.forEach((side) => setSide(side, { cls: "bb-throw" }));
      if (loser) setSide(loser, { face: "surprised", cls: "bb-flinch" });
    });
    at(T.release, () => {
      cancelAnimationFrame(raf);
      const mid = (() => { const a = hand("left"), b = hand("right"); return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) + 8 }; })();
      bubbles.forEach((b) => {
        b.flying = true;
        const from = hand(b.side);
        const to = loser ? faceOf(loser) : mid;
        const arc = loser ? 62 : 42;
        const frames = [];
        for (let i = 0; i <= 16; i++) {
          const t = i / 16;
          const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - arc * 4 * t * (1 - t);
          frames.push({ transform: `translate(${x - 24}px, ${y - 24}px)` });
        }
        b.el.animate(frames, { duration: T.flight, easing: "cubic-bezier(.35,.1,.6,1)", fill: "forwards" });
        const dir = to.x > from.x ? 1 : -1;
        b.el.firstChild.animate([
          { transform: "scale(1) rotate(0)" }, { transform: `scale(1.18,.84) rotate(${dir * 120}deg)`, offset: 0.3 },
          { transform: `scale(.9,1.1) rotate(${dir * 240}deg)`, offset: 0.65 }, { transform: `scale(1.1,.92) rotate(${dir * 340}deg)` },
        ], { duration: T.flight, fill: "forwards" });
        // estela de burbujitas
        for (let k = 1; k <= 5; k++) {
          timers.push(setTimeout(() => {
            const t = k / 6;
            const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - arc * 4 * t * (1 - t);
            const s = document.createElement("i");
            s.className = "bb-trail";
            s.style.left = `${x - 5 + (k % 2 ? 4 : -4)}px`; s.style.top = `${y - 5}px`;
            s.style.width = s.style.height = `${6 + (k % 3) * 3}px`;
            fx.current?.appendChild(s);
          }, (T.flight * k) / 6));
        }
      });
    });
    // 3) Impacto: revienta, salpica, tiembla la escena.
    at(IMPACT, () => {
      const p = loser ? faceOf(loser) : (() => { const a = hand("left"), b = hand("right"); return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) + 8 }; })();
      bubbles.forEach((b) => b.el.remove());
      sfx("pop");
      splash(fx.current, p, winner === "left" ? 1 : winner === "right" ? -1 : 0);
      set({ shake: true, banner: true });
      timers.push(setTimeout(() => set({ shake: false }), 380));
      if (loser) {
        setSide(loser, { face: "squint", cls: "bb-hit" });
        set({ foam: loser, wet: null });
        setSide(winner, { face: "xd" });
        timers.push(setTimeout(() => sfx("boing"), 140));
      } else {
        setSide("left", { face: "surprised", cls: "bb-flinch" });
        setSide("right", { face: "surprised", cls: "bb-flinch" });
      }
    });
    if (loser) {
      // 4) El perdedor se marea; el ganador festeja y le cae la corona.
      at(IMPACT + 420, () => setSide(loser, { face: "dizzy" }));
      at(IMPACT + 950, () => { setSide(loser, { cls: "bb-dizzy" }); set({ dizzy: loser }); });
      at(IMPACT + 260, () => setSide(winner, { face: "celebrate", cls: "bb-cheer" }));
      at(IMPACT + 650, () => { set({ crown: true }); if (winner === "left") sfx("complete"); });
      // 5) Queda triste y escurriendo; el ganador, contento.
      at(IMPACT + 2300, () => { setSide(loser, { face: "sad", cls: "bb-sad" }); set({ dizzy: null, wet: loser }); });
      at(IMPACT + 2400, () => { setSide(winner, { face: "content", cls: "bb-happy" }); set({ says: true }); });
    } else {
      at(IMPACT + 450, () => { setSide("left", { face: "xd", cls: "bb-cheer" }); setSide("right", { face: "xd", cls: "bb-cheer" }); });
      at(IMPACT + 1900, () => { setSide("left", { face: "content", cls: "bb-happy" }); setSide("right", { face: "content", cls: "bb-happy" }); set({ says: true }); });
    }
    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); bubbles.forEach((b) => b.el.remove()); };
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="w-full">
      <div ref={stage} className={`relative w-full ${st.shake ? "bb-shake" : ""}`}>
        <div className={`flex items-start justify-between ${says ? "pt-14" : "pt-10"}`}>
          <Side p={left} side="left" innerRef={refs.left} face={st.left.face} cls={st.left.cls} label={$t("TÚ")} win={winner === "left"} started={started}
            crown={st.crown && winner === "left"} foam={st.foam === "left"} dizzy={st.dizzy === "left"} wet={st.wet === "left"} />
          <div className="self-center text-lg font-black text-[#9FB3C2] mt-[-40px]">VS</div>
          <Side p={right} side="right" innerRef={refs.right} face={st.right.face} cls={st.right.cls} label={$t("RIVAL")} win={winner === "right"} started={started}
            crown={st.crown && winner === "right"} foam={st.foam === "right"} dizzy={st.dizzy === "right"} wet={st.wet === "right"} />
        </div>
        <div ref={fx} className="absolute inset-0 pointer-events-none overflow-visible" />
        {says && st.says && (
          // Globo al lado de la cabeza (no encima, para no tapar la corona), con la colita hacia su boca.
          <div className="bb-says absolute top-0" style={says.side === "right" ? { left: "10%", right: "33%" } : { right: "10%", left: "33%" }}>
            <div className="relative rounded-2xl bg-white text-[#1E2140] text-[12.5px] leading-snug font-bold px-3 py-2 shadow-xl">
              {says.text}
              <span className={`absolute -bottom-1.5 ${says.side === "right" ? "right-3" : "left-3"} w-3 h-3 bg-white rotate-45`} />
            </div>
          </div>
        )}
      </div>
      <div className="min-h-12 flex flex-col items-center justify-center">
        {st.banner && banner}
      </div>
      {!skip && (
        <button data-nosfx onClick={onReplay} className="mx-auto flex items-center gap-1.5 text-[12.5px] font-bold text-[#9FB3C2] px-3 py-1.5 rounded-full bg-white/[.06]">
          <RotateCcw size={13} /> {$t("Ver otra vez")}
        </button>
      )}
    </div>
  );
}

function endState(winner, loser) {
  if (!winner) return { left: { face: "content", cls: "" }, right: { face: "content", cls: "" }, crown: false, foam: null, dizzy: null, wet: null, banner: true, says: true, shake: false };
  return {
    [winner]: { face: "content", cls: "" }, [loser]: { face: "sad", cls: "" },
    crown: true, foam: loser, dizzy: null, wet: loser, banner: true, says: true, shake: false,
  };
}

// Salpicadura: gotitas que salen disparadas (más hacia atrás del golpe), anillos y "¡PLOP!".
// opts: scale (tamaño de la salpicadura), text ("¡PLOP!", "¡SPLASH!", "¡plic!" o null).
export function splash(layer, p, dir, { scale = 1, text = $t("¡PLOP!"), drop = "bb-drop" } = {}) {
  if (!layer) return;
  try { navigator.vibrate?.(scale >= 1 ? [40, 30, 60] : 25); } catch (e) { /* sin vibración (p. ej. iPhone) */ }
  const add = (cls, css) => { const e = document.createElement("i"); e.className = cls; Object.assign(e.style, css); layer.appendChild(e); return e; };
  const count = Math.round(14 * Math.max(0.6, scale));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
    const sp = (34 + ((i * 37) % 40)) * scale;
    const dx = Math.cos(a) * sp + dir * 22, dy = Math.sin(a) * sp * 0.8 - 18;
    const s = (5 + (i % 4) * 2.5) * Math.max(0.7, Math.min(1.3, scale));
    const d = add(drop, { left: `${p.x - s / 2}px`, top: `${p.y - s / 2}px`, width: `${s}px`, height: `${s}px` });
    d.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.75}px, ${dy * 0.75}px) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy + 55}px) scale(.4)`, opacity: 0 },
    ], { duration: 720 + (i % 4) * 90, easing: "cubic-bezier(.2,.6,.5,1)", fill: "forwards" });
  }
  [0, 110].forEach((delay, k) => {
    const r = add("bb-ring", { left: `${p.x - 22}px`, top: `${p.y - 22}px` });
    r.animate([{ transform: "scale(.3)", opacity: 0.9 }, { transform: `scale(${(k ? 2.6 : 2) * scale})`, opacity: 0 }], { duration: 520, delay, easing: "ease-out", fill: "both" });
  });
  if (!text) return;
  // El texto nunca se sale de la escena (cuando el golpe es en una orilla).
  const fs = Math.round(30 * Math.max(0.6, Math.min(1.25, scale)));
  const half = (text.length * fs * 0.62) / 2 + 4;
  const W = layer.clientWidth || 340;
  const cx = Math.max(half, Math.min(W - half, p.x));
  const t = add("bb-plop", { left: `${cx}px`, top: `${p.y - 46 * Math.min(1.2, scale)}px`, fontSize: `${fs}px` });
  t.textContent = text;
  t.animate([
    { transform: "translate(-50%,0) scale(0) rotate(-20deg)", opacity: 0 },
    { transform: "translate(-50%,-6px) scale(1.35) rotate(-8deg)", opacity: 1, offset: 0.18 },
    { transform: "translate(-50%,-10px) scale(1) rotate(-6deg)", opacity: 1, offset: 0.3 },
    { transform: "translate(-50%,-14px) scale(1) rotate(-6deg)", opacity: 1, offset: 0.8 },
    { transform: "translate(-50%,-24px) scale(.9) rotate(-6deg)", opacity: 0 },
  ], { duration: 1150, easing: "ease-out", fill: "forwards" });
}
