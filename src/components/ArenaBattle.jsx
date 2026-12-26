import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { headRise, crowned } from "../lib/axo";
import { RotateCcw } from "lucide-react";
import Axo from "./Axo";
import Tag from "./Tag";
import { bubbleSvg, bubbleGlow, splash, reduced, useCountUp } from "./BubbleBattle";
import { rankPlayers, teamScores } from "../lib/challenge";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// Final de los retos de grupo, con castigos según el lugar.
//
// Batalla de 3 o de 5 (kind "trio" / "group"): se revelan los lugares del 5.º al 1.º sobre podios. El 1.º le lanza la burbuja
// grande al último (en un arco alto que pasa sobre el 3.º, que se agacha y se cubre la cabeza), y el 2.º le lanza
// una burbujita al 4.º. Después: 1.º corona y festeja; 2.º medalla de plata y aplaude; 3.º "¡uf!" de alivio;
// 4.º mojado y molesto (brazos cruzados, sin mareo); último: golpe completo, mareo y tristeza (como el 1 vs 1).
// Con menos jugadores se reparten los mismos papeles (el último siempre recibe la burbuja grande).
//
// 2 vs 2 (kind "team"): los dos ganadores levantan juntos una burbuja gigante y la lanzan de empujón; revienta
// ("¡SPLASH!") entre los dos perdedores, que quedan mojados y molestos. El mejor del equipo ganador lleva corona.
//
// Igual que en BubbleBattle, cada Axo mira hacia su objetivo (volteado con scaleX(-1) si mira a la derecha),
// así en sus coordenadas "hacia el objetivo" siempre es -x (animaciones bb-* en index.css).

const PLACE_STYLE = [
  { bg: "linear-gradient(160deg,#FFE27A,#E8A91E)", fg: "#4A2E00" },
  { bg: "linear-gradient(160deg,#F1F4F8,#AAB6C4)", fg: "#2A3440" },
  { bg: "linear-gradient(160deg,#F3B98A,#C07338)", fg: "#3E1E05" },
  { bg: "rgba(255,255,255,.14)", fg: "#EAF2F7" },
  { bg: "rgba(255,255,255,.14)", fg: "#EAF2F7" },
];
const PODIUM = [30, 19, 10];

// Asientos y papeles de cada jugador.
function layoutGroup(players) {
  const ranked = rankPlayers(players);
  const n = ranked.length;
  const first = 0, last = n - 1;
  const second = n >= 3 ? 1 : null;
  const light = n >= 4 ? n - 2 : null;
  const middle = []; for (let i = 2; i <= n - 3; i++) middle.push(i);
  const order = [light, second, first, ...middle, last].filter((v, i, arr) => v !== null && arr.indexOf(v) === i);
  const size = { 2: 92, 3: 80, 4: 68, 5: 60 }[n] || 60;
  const kb = { 2: 16, 3: 13, 4: 10, 5: 8 }[n] || 8;
  const role = (k) => (k === first ? "first" : k === last ? "last" : k === second ? "second" : k === light ? "light" : "middle");
  const flipFor = (k) => {
    const r = role(k);
    if (r === "first" || r === "light") return true; // miran a la derecha
    if (r === "second") return light === null; // sin 4.º, mira al 1.º
    return false;
  };
  return {
    roles: { first, last, second, light, middle },
    seats: order.map((k, i) => ({ key: k, p: ranked[k], place: k, role: role(k), x: (i + 0.5) / order.length, size, kb, flip: flipFor(k), podium: PODIUM[k] || 0 })),
  };
}

function layoutTeam(players) {
  const A = players.filter((p) => p.t === "A"), B = players.filter((p) => p.t === "B");
  const xs = (list, side) => (list.length === 1 ? [side === "A" ? 0.22 : 0.78] : side === "A" ? [0.12, 0.33] : [0.67, 0.88]);
  const xa = xs(A, "A"), xb = xs(B, "B");
  const sc = teamScores(players);
  const winner = !A.length ? "B" : !B.length ? "A" : sc.A === sc.B ? null : sc.A > sc.B ? "A" : "B";
  const mvp = winner ? rankPlayers(winner === "A" ? A : B)[0] : null;
  const seats = [
    ...A.map((p, i) => ({ key: `A${i}`, p, team: "A", x: xa[i], size: 72, kb: 10, flip: true, podium: 0 })),
    ...B.map((p, i) => ({ key: `B${i}`, p, team: "B", x: xb[i], size: 72, kb: 10, flip: false, podium: 0 })),
  ];
  return { seats, winner, mvp, scores: sc };
}

function Seat({ seat, W, st, innerRef, revealed, started, kind, mvp }) {
  const shown = useCountUp(seat.p.p, started && revealed);
  const ps = PLACE_STYLE[seat.place] || PLACE_STYLE[4];
  return (
    <div className="absolute bottom-0 flex flex-col items-center" style={{ left: seat.x * W - 40, width: 80 }}>
      <div className="h-7" />
      <div className="relative" style={{ width: seat.size, height: seat.size * 1.02, transform: seat.flip ? "scaleX(-1)" : undefined }}>
        <div ref={innerRef} className={`bb-a ${st.cls || ""}`} style={{ width: seat.size, height: seat.size * 1.02, "--kb": `${seat.kb}px`, "--kb2": `${st.kb2 || 3}px` }}>
          <Axo morph={seat.p.m} acc={st.crown ? crowned(seat.p.a) : seat.p.a} expr={st.face || "happy"} size={seat.size} full live mirror={seat.flip} />
          {st.crown && <span className="bb-crown" style={{ fontSize: Math.round(seat.size * 0.26), marginTop: -headRise(crowned(seat.p.a)) * seat.size / 248 }}>👑</span>}
          {st.medal && <span className="bb-medal" style={{ fontSize: Math.round(seat.size * 0.24) }}>🥈</span>}
          {st.foam && <span className="bb-foam" style={{ transform: `scale(${seat.size / 118})`, marginTop: -headRise(seat.p.a) * seat.size / 248 }}><i /><i /><i /><i /><i /></span>}
          {st.dizzy && <span className="bb-stars" style={{ transform: `scale(${seat.size / 118})` }}><i>⭐</i><i>💫</i><i>⭐</i></span>}
          {st.wet && <span className="bb-drips" style={{ transform: `scale(${seat.size / 118})` }}><i>💧</i><i>💧</i></span>}
          {st.sweat && <span key={st.sweat} className="bb-sweat">💦</span>}
          {st.uf && <span className="bb-uf" style={seat.flip ? { transform: "translate(-50%,-100%) scaleX(-1)" } : undefined}>{$t("¡uf!")}</span>}
        </div>
      </div>
      {kind !== "team" && (
        // Lugar: en el podio (1.º a 3.º) o en una plaquita a los pies (4.º y 5.º).
        <div className="w-[86%] flex items-start justify-center rounded-t-lg" style={{ height: Math.max(seat.podium, 16), background: seat.podium ? ps.bg : "transparent", opacity: revealed || !seat.podium ? 1 : 0.35 }}>
          {revealed && <span className={`bb-place text-[11px] font-black leading-none rounded-full px-1.5 py-0.5 ${seat.podium ? "" : "mt-0.5"}`}
            style={{ color: ps.fg, background: seat.podium ? "transparent" : ps.bg }}>{$t("{0}°", seat.place + 1)}</span>}
        </div>
      )}
      {kind === "team" && (
        <div className="h-4 flex items-center justify-center">
          {mvp && st.crown && <span className="bb-place text-[10px] font-black leading-none rounded-full px-1.5 py-0.5" style={{ background: PLACE_STYLE[0].bg, color: PLACE_STYLE[0].fg }}>MVP</span>}
        </div>
      )}
      <p className="text-[12px] font-extrabold mt-1 truncate max-w-full leading-tight">{seat.p.me ? $t("Tú") : seat.p.n}{seat.twin && <Tag u={seat.p.u} />}</p>
      {seat.p.note ? <p className="text-[12px] font-bold text-[#9FB3C2] leading-tight whitespace-nowrap">{revealed ? seat.p.note : "\u00a0"}</p>
        : <p className="text-[15px] font-black tabular-nums leading-tight" style={{ color: revealed ? "#EAF2F7" : "transparent" }}>{revealed ? shown : 0}</p>}
    </div>
  );
}

function TeamScore({ value, on, color }) {
  const v = useCountUp(value, on, 1200);
  return <p className="text-[19px] font-black tabular-nums" style={{ color }}>{on ? v : 0}</p>;
}

export default function ArenaBattle(props) {
  const [run, setRun] = useState(0);
  return <Arena key={run} {...props} onReplay={() => setRun((r) => r + 1)} />;
}

function Arena({ kind, players, banner, onReplay }) {
  const stage = useRef(null);
  const fx = useRef(null);
  const [W, setW] = useState(340);
  useLayoutEffect(() => { if (stage.current) setW(stage.current.clientWidth); }, []);
  const lay = useMemo(() => (kind === "team" ? layoutTeam(players) : layoutGroup(players)), [kind, players]);
  const seatRefs = useRef({});
  const skip = reduced();
  const maxSize = Math.max(...lay.seats.map((s) => s.size));
  const height = 28 + maxSize * 1.02 + 30 + 40;

  const [st, setSt] = useState(() => (skip ? finalState(kind, lay) : {}));
  const [revealed, setRevealed] = useState(() => (skip ? lay.seats.map((s) => s.key) : []));
  const [showBanner, setShowBanner] = useState(skip);
  const [shake, setShake] = useState(false);
  const [started, setStarted] = useState(skip);
  const setSeat = (key, patch) => setSt((s) => ({ ...s, [key]: { ...(s[key] || {}), ...patch } }));

  useEffect(() => { // espera a que no haya pantalla de carga encima
    if (skip) return undefined;
    let t;
    const check = () => { if (document.querySelector("[data-splash]")) { t = setTimeout(check, 120); return; } t = setTimeout(() => setStarted(true), 300); };
    check();
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (skip || !started) return undefined;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const bubbles = [];
    let raf = 0;
    const rel = (el) => {
      const s = stage.current.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };
    const inner = (key) => seatRefs.current[key];
    const hand = (key) => {
      const toes = inner(key)?.querySelectorAll(".axo-arm-r .axo-pose > circle");
      if (!toes?.length) return headTop(key);
      let x = 0, y = 0;
      toes.forEach((c) => { const r = rel(c); x += r.x + r.w / 2; y += r.y + r.h / 2; });
      return { x: x / toes.length, y: y / toes.length - 6 };
    };
    const face = (key) => { const r = rel(inner(key).querySelector(".axo-head")); return { x: r.x + r.w / 2, y: r.y + r.h * 0.56 }; };
    const headTop = (key) => { const r = rel(inner(key).querySelector(".axo-head")); return { x: r.x + r.w / 2, y: r.y }; };
    const makeBubble = (size, skin = "classic") => {
      const el = document.createElement("div");
      el.className = "bb-bubble";
      el.style.width = el.style.height = `${size}px`;
      el.innerHTML = `<div class="bb-bubble-in" style="filter:drop-shadow(0 0 ${Math.round(size / 5)}px ${bubbleGlow(skin)})">${bubbleSvg(skin)}</div>`;
      fx.current.appendChild(el);
      const b = { el, size, flying: false };
      bubbles.push(b);
      return b;
    };
    const place = (b, p) => { b.el.style.transform = `translate(${p.x - b.size / 2}px, ${p.y - b.size / 2}px)`; };
    const grow = (b, ms) => b.el.firstChild.animate([
      { transform: "scale(.05)" }, { transform: "scale(.55,.45)", offset: 0.35 }, { transform: "scale(.8,.95)", offset: 0.6 },
      { transform: "scale(1.08,.9)", offset: 0.8 }, { transform: "scale(1)" },
    ], { duration: ms, easing: "ease-out", fill: "forwards" });
    const fly = (b, from, to, arc, dur) => {
      b.flying = true;
      const frames = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - arc * 4 * t * (1 - t);
        frames.push({ transform: `translate(${x - b.size / 2}px, ${y - b.size / 2}px)` });
      }
      b.el.animate(frames, { duration: dur, easing: "cubic-bezier(.35,.1,.6,1)", fill: "forwards" });
      const dir = to.x > from.x ? 1 : -1;
      b.el.firstChild.animate([
        { transform: "scale(1) rotate(0)" }, { transform: `scale(1.16,.86) rotate(${dir * 120}deg)`, offset: 0.3 },
        { transform: `scale(.9,1.1) rotate(${dir * 240}deg)`, offset: 0.65 }, { transform: `scale(1.08,.94) rotate(${dir * 340}deg)` },
      ], { duration: dur, fill: "forwards" });
      for (let k = 1; k <= 5; k++) {
        timers.push(setTimeout(() => {
          const t = k / 6;
          const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - arc * 4 * t * (1 - t);
          const s = document.createElement("i");
          s.className = "bb-trail";
          s.style.left = `${x - 4 + (k % 2 ? 4 : -4)}px`; s.style.top = `${y - 4}px`;
          s.style.width = s.style.height = `${(5 + (k % 3) * 3) * Math.min(1.6, b.size / 46)}px`;
          fx.current?.appendChild(s);
        }, (dur * k) / 6));
      }
    };
    const pop = (b, p, dir, opts) => { b.el.remove(); splash(fx.current, p, dir, opts); };
    const startFollow = (fn) => { const loop = () => { fn(); raf = requestAnimationFrame(loop); }; loop(); };

    if (kind !== "team") {
      const { roles } = lay;
      const keyOf = (k) => k; // la clave del asiento es el lugar
      const n = lay.seats.length;
      // 1) Revelar lugares del último al primero.
      [...lay.seats].sort((a, b) => b.place - a.place).forEach((s, i) => {
        at(150 + i * 300, () => { setRevealed((r) => [...r, s.key]); sfx(s.place === 0 ? "reveal" : "tap"); });
      });
      const base = 150 + n * 300 + 350;
      const F = keyOf(roles.first), L = keyOf(roles.last), S = roles.second, LT = roles.light;
      const mids = roles.middle;
      // 2) Cargar burbujas.
      let big, small;
      at(base, () => {
        setSeat(F, { face: "squint", cls: "bb-charge" });
        const skinOf = (place) => lay.seats.find((x) => x.place === place)?.p.b || "classic";
        big = makeBubble(Math.round(lay.seats[0].size * 0.78), skinOf(F)); grow(big, 640);
        if (LT !== null) { setSeat(S, { face: "squint", cls: "bb-charge" }); small = makeBubble(Math.round(lay.seats[0].size * 0.44), skinOf(S)); grow(small, 640); }
        // La burbuja va en la mano levantada, un poco por encima (para no tapar caras de los vecinos).
        const lifted = (k, b) => { const h = hand(k); return { x: h.x, y: h.y - b.size * 0.28 }; };
        startFollow(() => { if (big && !big.flying) place(big, lifted(F, big)); if (small && !small.flying) place(small, lifted(S, small)); });
      });
      at(base + 220, () => {
        setSeat(L, { face: "surprised", cls: "bb-flinch" });
        if (LT !== null) setSeat(LT, { face: "surprised", cls: "bb-flinch" });
        mids.forEach((m) => setSeat(m, { face: "surprised" }));
      });
      // 3) Lanzar.
      const T = base + 650, R = T + 150;
      const flightBig = 680, flightSmall = 400;
      at(T - 240, () => sfx("throw"));
      at(T, () => { setSeat(F, { cls: "bb-throw" }); if (LT !== null) setSeat(S, { cls: "bb-throw" }); });
      at(R, () => {
        cancelAnimationFrame(raf);
        fly(big, { x: hand(F).x, y: hand(F).y - big.size * 0.28 }, face(L), 70 + (mids.length ? 34 : 0), flightBig);
        if (small) fly(small, { x: hand(S).x, y: hand(S).y - small.size * 0.28 }, face(LT), 34, flightSmall);
      });
      mids.forEach((m) => {
        at(R + 60, () => setSeat(m, { face: "squint", cls: "bb-duck" }));
        at(R + flightBig + 450, () => setSeat(m, { face: "content", cls: "bb-relief", sweat: 1 }));
        at(R + flightBig + 1250, () => setSeat(m, { uf: true })); // cuando ya se fue el "¡PLOP!"
        at(R + flightBig + 2900, () => setSeat(m, { cls: "bb-calm", uf: false }));
      });
      // 4) Impactos.
      if (LT !== null) { // (la burbujita se crea al cargar; aquí solo se programa su impacto)
        const I = R + flightSmall;
        at(I, () => { pop(small, face(LT), -1, { scale: 0.5, text: $t("¡plic!") }); sfx("pop"); setSeat(LT, { face: "squint", cls: "bb-hit-light" }); });
        at(I + 520, () => setSeat(LT, { face: "grumpy", cls: "bb-grumpy", kb2: 3, wet: true }));
      }
      const BI = R + flightBig;
      at(BI, () => {
        pop(big, face(L), 1, { scale: 1, text: $t("¡PLOP!") }); sfx("pop");
        setShake(true); setSeat(L, { face: "squint", cls: "bb-hit", foam: true }); setSeat(F, { face: "xd" });
        setShowBanner(true);
      });
      at(BI + 140, () => sfx("boing"));
      at(BI + 380, () => setShake(false));
      at(BI + 420, () => setSeat(L, { face: "dizzy" }));
      at(BI + 950, () => setSeat(L, { cls: "bb-dizzy", dizzy: true }));
      at(BI + 2300, () => setSeat(L, { face: "sad", cls: "bb-sad", dizzy: false, wet: true }));
      at(BI + 260, () => setSeat(F, { face: "celebrate", cls: "bb-cheer" }));
      at(BI + 650, () => { setSeat(F, { crown: true }); sfx("complete"); });
      at(BI + 2400, () => setSeat(F, { face: "content", cls: "bb-happy" }));
      if (S !== null) {
        at(LT !== null ? R + 320 : BI + 200, () => setSeat(S, { face: "celebrate", cls: "bb-clap" }));
        at(BI + 900, () => setSeat(S, { medal: true }));
        at(BI + 2600, () => setSeat(S, { face: "content", cls: "bb-happy" }));
      }
    } else {
      // ----- 2 vs 2 -----
      const { winner, mvp } = lay;
      const A = lay.seats.filter((s) => s.team === "A").map((s) => s.key);
      const B = lay.seats.filter((s) => s.team === "B").map((s) => s.key);
      lay.seats.forEach((s, i) => at(120 + i * 140, () => { setRevealed((r) => [...r, s.key]); sfx("tap"); }));
      const throwers = winner ? (winner === "A" ? A : B) : [...A, ...B];
      const groups = winner ? [throwers] : [A, B].filter((g) => g.length);
      const losers = winner ? (winner === "A" ? B : A) : [];
      const above = (keys) => {
        const pts = keys.map(headTop);
        return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: Math.min(...pts.map((p) => p.y)) - 26 };
      };
      const mid = (keys) => { const pts = keys.map(face); return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length }; };
      const base = 120 + lay.seats.length * 140 + 700;
      const giants = [];
      at(base, () => {
        throwers.forEach((k) => setSeat(k, { face: "squint", cls: "bb-lift" }));
        groups.forEach((g) => {
          // La burbuja gigante es la del mejor del equipo (el MVP si ganaron).
          const best = rankPlayers(lay.seats.filter((x) => g.includes(x.key)).map((x) => x.p))[0];
          const b = makeBubble(winner ? 92 : 70, best?.b || "classic"); b.group = g; grow(b, 1100); giants.push(b);
        });
        startFollow(() => giants.forEach((b) => !b.flying && place(b, above(b.group))));
      });
      at(base + 500, () => losers.forEach((k) => setSeat(k, { face: "surprised", cls: "bb-flinch" })));
      const T = base + 1300, R = T + 250, flight = 620;
      at(T - 240, () => sfx("throw"));
      at(T, () => throwers.forEach((k) => setSeat(k, { cls: "bb-heave" })));
      at(R, () => {
        cancelAnimationFrame(raf);
        const center = { x: W / 2, y: above([...A, ...B]).y + 10 };
        giants.forEach((b) => fly(b, above(b.group), winner ? mid(losers) : center, winner ? 56 : 40, flight));
      });
      const I = R + flight;
      at(I, () => {
        const p = winner ? mid(losers) : { x: W / 2, y: above([...A, ...B]).y + 10 };
        giants.forEach((b, i) => (i === 0 ? pop(b, p, winner === "A" ? 1 : winner === "B" ? -1 : 0, { scale: 1.6, text: $t("¡SPLASH!") }) : b.el.remove()));
        sfx("pop"); setShake(true); setShowBanner(true);
        if (winner) {
          losers.forEach((k) => setSeat(k, { face: "squint", cls: "bb-hit-med", foam: true }));
          throwers.forEach((k) => setSeat(k, { face: "xd" }));
        } else {
          [...A, ...B].forEach((k) => setSeat(k, { face: "surprised", cls: "bb-flinch" }));
        }
      });
      at(I + 140, () => winner && sfx("boing"));
      at(I + 380, () => setShake(false));
      if (winner) {
        at(I + 480, () => losers.forEach((k) => setSeat(k, { face: "grumpy" })));
        at(I + 950, () => losers.forEach((k) => setSeat(k, { cls: "bb-grumpy", kb2: 6, wet: true })));
        at(I + 260, () => throwers.forEach((k) => setSeat(k, { face: "celebrate", cls: "bb-cheer" })));
        const mvpKey = lay.seats.find((s) => s.p === mvp)?.key;
        at(I + 700, () => { if (mvpKey) setSeat(mvpKey, { crown: true }); sfx("complete"); });
        at(I + 2400, () => throwers.forEach((k) => setSeat(k, { face: "content", cls: "bb-happy" })));
      } else {
        at(I + 500, () => [...A, ...B].forEach((k) => setSeat(k, { face: "xd", cls: "bb-cheer" })));
        at(I + 2000, () => [...A, ...B].forEach((k) => setSeat(k, { face: "content", cls: "bb-happy" })));
      }
    }
    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); bubbles.forEach((b) => b.el.remove()); };
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps

  const mvpKey = kind === "team" && lay.mvp ? lay.seats.find((s) => s.p === lay.mvp)?.key : null;
  return (
    <div className="w-full">
      <div ref={stage} className={`relative w-full ${shake ? "bb-shake" : ""}`} style={{ height }}>
        {lay.seats.map((s) => (
          <Seat key={s.key} seat={{ ...s, twin: players.filter((p) => p.n === s.p.n).length > 1 }} W={W} kind={kind} st={st[s.key] || {}} revealed={revealed.includes(s.key)} started={started}
            mvp={s.key === mvpKey} innerRef={(el) => { seatRefs.current[s.key] = el; }} />
        ))}
        {kind === "team" && <div className="absolute left-1/2 -translate-x-1/2 text-sm font-black text-[#9FB3C2]" style={{ bottom: 38 + maxSize * 0.45 }}>VS</div>}
        <div ref={fx} className="absolute inset-0 pointer-events-none overflow-visible" />
      </div>
      {kind === "team" && (
        <div className="flex justify-between gap-2 mt-2 px-1">
          {["A", "B"].map((t) => {
            const meTeam = players.find((p) => p.me)?.t;
            const win = lay.winner === t;
            return (
              <div key={t} className="flex-1 rounded-2xl px-3 py-1.5 text-center border" style={{ background: win ? "rgba(245,184,61,.14)" : "rgba(255,255,255,.05)", borderColor: win ? "rgba(245,184,61,.5)" : "rgba(255,255,255,.1)" }}>
                <p className="text-[11px] font-bold text-[#9FB3C2]">{meTeam === t ? $t("Tu equipo") : meTeam ? $t("Rivales") : $t("Equipo {0}", t)}</p>
                <TeamScore value={lay.scores[t]} on={started} color={win ? "#F5B83D" : "#EAF2F7"} />
              </div>
            );
          })}
        </div>
      )}
      <div className="min-h-12 flex flex-col items-center justify-center">{showBanner && banner}</div>
      {!skip && (
        <button data-nosfx onClick={onReplay} className="mx-auto flex items-center gap-1.5 text-[12.5px] font-bold text-[#9FB3C2] px-3 py-1.5 rounded-full bg-white/[.06]">
          <RotateCcw size={13} /> {$t("Ver otra vez")}
        </button>
      )}
    </div>
  );
}

// Estado final (para "reducir movimiento"): cada quien con su cara y sus objetos, sin animación.
function finalState(kind, lay) {
  const out = {};
  if (kind !== "team") {
    const { first, last, second, light, middle } = lay.roles;
    out[first] = { face: "content", crown: true };
    out[last] = { face: "sad", foam: true, wet: true };
    if (second !== null) out[second] = { face: "content", medal: true };
    if (light !== null) out[light] = { face: "grumpy", wet: true };
    middle.forEach((m) => { out[m] = { face: "content" }; });
  } else {
    lay.seats.forEach((s) => {
      if (!lay.winner) out[s.key] = { face: "content" };
      else if (s.team === lay.winner) out[s.key] = { face: "content", crown: s.p === lay.mvp };
      else out[s.key] = { face: "grumpy", wet: true, foam: true };
    });
  }
  return out;
}
