import React, { useEffect, useRef, useState } from "react";
import Axo from "./Axo";
import Boss from "./Boss";
import { bubbleSvg, bubbleGlow, splash, reduced, useCountUp } from "./BubbleBattle";
import { sfx } from "../lib/sound";
import { BOSS_SCORE, PASS_PCT, bossAl, bossEl } from "../data/regions";
import { bossPoint, BOSS_ATTACK, ANCHOR_SVG, BILL_SVG, GEAR_SVG, ROCK_SVG, FLAKE_SVG, BOMB_SVG, BOOK_SVG, STAR_SVG } from "../lib/bosses";
import { $t } from "../lib/i18n";

// Escena final del examen de capítulo: tu porcentaje contra el del jefe (siempre 79%) y el vencedor ataca.
// Ganas: el jefe se burla y alza el tridente, Axo carga una burbuja gigante y se la revienta en la cara,
// dos burbujas más, al jefe se le cae la corona y el tridente, se marea y cae de espaldas: K.O.
// Pierdes: tu burbuja se revienta contra el tridente, el jefe golpea el suelo y lanza una ola verde
// que empapa a Axo (mareado y luego triste) mientras el jefe se ríe.
const BOSS_LINES = {
  1: { taunt: $t("¡Nadie cruza MI lago!"), win: $t("¡Vuelve cuando estés listo, renacuajo!"), lose: $t("¡Mi casco! Im… imposible…") },
  15: { taunt: $t("¡Has llegado lejos… pero las estrellas me obedecen a mí!"), win: $t("¡Vuelve cuando brilles más, pequeño!"), lose: $t("Mi aureola… Eres… la nueva estrella del lago…") },
  14: { taunt: $t("¡Hoy toca examen sorpresa, renacuajo!"), win: $t("¡Reprobado! Vuelve a estudiar."), lose: $t("¡Mi birrete! Me… graduaste…") },
  13: { taunt: $t("¡Llevo millones de años esperando un bocadillo!"), win: $t("¡Ñam! Qué rico renacuajo."), lose: $t("¡Mis placas! Me… extinguieron…") },
  12: { taunt: $t("¡Prepárate para mi nuevo invento!"), win: $t("¡Experimento exitoso! Je, je."), lose: $t("¡Mis lentes! Mi invento… falló…") },
  11: { taunt: $t("¡En mi selva, yo soy el cazador!"), win: $t("¡La selva te atrapó, renacuajo!"), lose: $t("¡Mi corona de hojas! La selva… me abandona…") },
  10: { taunt: $t("¡Un piquete y te quedas verde, renacuajo!"), win: $t("¡Nadie le gana al rey del oasis!"), lose: $t("¡Mis gafas! No veo… nada…") },
  9: { taunt: $t("¡Te voy a congelar hasta los bigotes!"), win: $t("¡Quédate quietecito… para siempre!"), lose: $t("¡Mis hombreras! Qué… frío… hace…") },
  8: { taunt: $t("¡Estas ruinas serán tu tumba!"), win: $t("¡Vuelve a la edad de piedra, renacuajo!"), lose: $t("¡Mi casco! Esto… ya es… historia…") },
  7: { taunt: $t("¡Iniciando… modo… destrucción!"), win: $t("¡Bip bup! Misión cumplida."), lose: $t("¡Mi chimenea! Se… me… acaba… la cuerda…") },
  6: { taunt: $t("¡Esta ciudad es MÍA, renacuajo!"), win: $t("¡Los negocios son los negocios!"), lose: $t("¡Mis lentes! Esto… me costará caro…") },
  5: { taunt: $t("¡Tu tiempo se acabó, renacuajo!"), win: $t("¡El tiempo siempre gana!"), lose: $t("¡Mi reloj! No… me queda… tiempo…") },
  4: { taunt: $t("¡Todos a bordo… del fondo del mar!"), win: $t("¡Al agua, grumete!"), lose: $t("¡Mi gorra! Abandonen… el barco…") },
  3: { taunt: $t("¡Mis linternas iluminarán tu derrota!"), win: $t("¡Te dejé tostadito, renacuajo!"), lose: $t("¡Mi diadema! Mis… linternas…") },
  2: { taunt: $t("¡Desde aquí arriba eres un renacuajo!"), win: $t("¡La tormenta siempre gana!"), lose: $t("¡Mi cresta! Me… me desplumaste…") },
};

export default function BossFinale({ chapter, boss, axo, skin = "classic", pct, onDone }) {
  const won = pct >= PASS_PCT;
  const lines = BOSS_LINES[chapter] || { taunt: $t("¡No pasarás!"), win: $t("¡Ja! Inténtalo otra vez."), lose: $t("No puede ser…") };
  const skip = reduced();
  const stage = useRef(null), fx = useRef(null), axoRef = useRef(null), bossRef = useRef(null);
  const [started, setStarted] = useState(skip);
  const [s, setS] = useState(() => skip ? endState(won, chapter) : {
    axoFace: "happy", bossFace: "angry", bossCls: "", rigCls: "", say: null, axoSay: null, stars: false, drips: false, ko: false, verdict: false, done: false,
  });
  const set = (p) => setS((o) => ({ ...o, ...p }));
  const mine = useCountUp(pct, started, 1100);
  const theirs = useCountUp(BOSS_SCORE, started, 1100);

  useEffect(() => { const t = setTimeout(() => setStarted(true), 300); return () => clearTimeout(t); }, []);

  useEffect(() => {
    if (skip || !started) return undefined;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const rel = (el, fx0 = 0.5, fy0 = 0.5) => {
      const a = el.getBoundingClientRect(), b = fx.current.getBoundingClientRect();
      return { x: a.left - b.left + a.width * fx0, y: a.top - b.top + a.height * fy0 };
    };
    const shake = () => { const e = stage.current; if (!e) return; e.classList.remove("bb-shake"); void e.offsetWidth; e.classList.add("bb-shake"); };
    // Burbuja en arco de a → b. Devuelve la animación.
    const lob = (from, to, size, ms, height = 120) => {
      const el = document.createElement("i");
      el.className = "absolute pointer-events-none";
      Object.assign(el.style, { left: `${from.x - size / 2}px`, top: `${from.y - size / 2}px`, width: `${size}px`, height: `${size}px`, filter: `drop-shadow(0 0 10px ${bubbleGlow(skin)})` });
      el.innerHTML = bubbleSvg(skin);
      el.firstChild.setAttribute("width", size); el.firstChild.setAttribute("height", size);
      fx.current.appendChild(el);
      const frames = Array.from({ length: 11 }, (_, i) => {
        const k = i / 10, dx = (to.x - from.x) * k, dy = (to.y - from.y) * k - Math.sin(Math.PI * k) * height;
        return { transform: `translate(${dx}px, ${dy}px) rotate(${k * 300}deg) scale(${1 - k * 0.1})` };
      });
      const an = el.animate(frames, { duration: ms, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" });
      an.onfinish = () => el.remove();
      return el;
    };

    at(1300, () => { set({ verdict: true }); sfx(won ? "claim" : "wrong"); });

    if (won) {
      at(1900, () => { set({ bossFace: "laugh", rigCls: "bs-raise bs-glow bs-laughing", say: lines.taunt }); sfx("boing"); });
      at(3900, () => set({ say: null, axoFace: "squint", axoSay: $t("¡Ahora verás!") }));
      at(4550, () => set({ axoSay: null }));
      // Axo carga la burbuja gigante sobre su cabeza.
      let charge;
      at(4600, () => {
        const p = rel(axoRef.current, 0.5, 0.05);
        charge = document.createElement("i");
        charge.className = "absolute pointer-events-none";
        Object.assign(charge.style, { left: `${p.x - 40}px`, top: `${p.y - 70}px`, width: "80px", height: "80px", filter: `drop-shadow(0 0 14px ${bubbleGlow(skin)})` });
        charge.innerHTML = bubbleSvg(skin); charge.firstChild.setAttribute("width", 80); charge.firstChild.setAttribute("height", 80);
        fx.current.appendChild(charge);
        charge.animate([{ transform: "scale(.1)" }, { transform: "scale(1.15)" }, { transform: "scale(.95)" }, { transform: "scale(1.05)" }], { duration: 900, easing: "ease-out", fill: "forwards" });
        sfx("tap");
      });
      at(5500, () => {
        charge?.remove();
        set({ axoFace: "celebrate" });
        sfx("throw");
        const from = rel(axoRef.current, 0.5, -0.1), to = rel(bossRef.current, ...bossPoint(chapter, "head"));
        lob(from, to, 80, 650, 140);
      });
      at(6150, () => {
        const p = rel(bossRef.current, ...bossPoint(chapter, "head"));
        splash(fx.current, p, 1, { scale: 1.5, text: $t("¡PLOP!") }); sfx("pop"); shake();
        set({ bossFace: "hit", rigCls: "bs-crown-fly bs-staff-drop", bossCls: "boss-hit-anim" });
      });
      [6700, 7100].forEach((ms, i) => {
        const fy = i ? 0.62 : 0.3;
        at(ms, () => { sfx("throw"); lob(rel(axoRef.current, 0.6, 0.1), rel(bossRef.current, 0.42, fy), 40, 380, 60); });
        at(ms + 380, () => { splash(fx.current, rel(bossRef.current, 0.42, fy), 1, { scale: 0.7, text: i ? $t("¡PLIC!") : $t("¡PAF!") }); sfx("pop"); });
      });
      at(7800, () => { set({ bossFace: "dizzy", stars: true, rigCls: "bs-crown-gone bs-staff-drop", bossCls: "" }); sfx("boing"); });
      at(8400, () => set({ rigCls: "bs-crown-gone bs-staff-drop bs-cloud-gone" }));
      at(8900, () => { set({ bossFace: "defeated", say: lines.lose, bossCls: `boss-fall fall-c${chapter}` }); });
      at(9900, () => { set({ say: null, stars: false, ko: true, bossCls: `boss-fall-done fall-c${chapter}` }); sfx("complete"); shake(); });
      at(10600, () => set({ done: true }));
    } else {
      at(1900, () => set({ axoFace: "squint", axoSay: $t("¡Toma esto!") }));
      at(2400, () => { set({ axoSay: null }); sfx("throw"); lob(rel(axoRef.current, 0.5, 0), rel(bossRef.current, ...bossPoint(chapter, "weapon")), 46, 600, 90); });
      at(2700, () => set({ rigCls: "bs-raise bs-glow" }));
      at(3000, () => { splash(fx.current, rel(bossRef.current, ...bossPoint(chapter, "weapon")), -1, { scale: 0.6, text: $t("¡plic!") }); sfx("pop"); set({ axoFace: "surprised" }); });
      at(3600, () => { set({ bossFace: "laugh", rigCls: "bs-raise bs-glow bs-laughing", say: $t("¡Ja, ja, ja!") }); sfx("boing"); });
      at(4600, () => { const fire = BOSS_ATTACK[chapter] === "fire" || BOSS_ATTACK[chapter] === "ink";
        const thrown = BOSS_ATTACK[chapter] === "anchor" || BOSS_ATTACK[chapter] === "book";
        set({ say: null, bossFace: fire ? "laugh" : "angry", rigCls: fire ? "bs-glow bs-breath" : `bs-slam bs-glow${thrown ? " bs-staff-thrown" : ""}`, bossCls: "boss-step" }); shake(); sfx("throw");
        if (BOSS_ATTACK[chapter] === "stars") {
          // Lluvia de estrellas fugaces que caen en diagonal sobre Axo.
          const b = rel(axoRef.current, 0.5, 0.4);
          for (let i = 0; i < 7; i++) {
            const st = document.createElement("i");
            st.className = "absolute pointer-events-none";
            const sx = b.x + 120 + i * 22, sy = b.y - 220 - (i % 3) * 30;
            Object.assign(st.style, { left: `${sx - 30}px`, top: `${sy - 14}px`, width: "60px", height: "28px" });
            st.innerHTML = STAR_SVG;
            fx.current.appendChild(st);
            const tx = b.x + ((i * 37) % 50 - 25), ty = b.y + ((i * 29) % 40 - 20), ang = Math.atan2(ty - sy, tx - sx);
            st.animate([{ transform: `translate(0,0) rotate(${ang}rad)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${tx - sx}px, ${ty - sy}px) rotate(${ang}rad)`, opacity: 1 }],
              { duration: 520, delay: i * 90, easing: "ease-in", fill: "both" }).onfinish = () => st.remove();
          }
          return;
        }
        if (BOSS_ATTACK[chapter] === "book") {
          // Libro gigante: sale girando en arco y cae sobre la cabeza de Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.2);
          const bk = document.createElement("i");
          bk.className = "absolute pointer-events-none";
          Object.assign(bk.style, { left: `${a.x - 25}px`, top: `${a.y - 20}px`, width: "50px", height: "40px" });
          bk.innerHTML = BOOK_SVG;
          fx.current.appendChild(bk);
          const frames = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return { transform: `translate(${(b.x - a.x) * t}px, ${(b.y - a.y) * t - Math.sin(Math.PI * t) * 130}px) rotate(${-t * 540}deg) scale(${1 + t * 0.3})` }; });
          bk.animate(frames, { duration: 620, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () =>
            bk.animate([{ transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) rotate(0) scale(1.3)`, opacity: 1 }, { transform: `translate(${b.x - a.x - 30}px, ${b.y - a.y + 90}px) rotate(-200deg) scale(1.1)`, opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () => bk.remove();
          return;
        }
        if (BOSS_ATTACK[chapter] === "bite") return; // la mordida se dibuja sobre Axo (ver abajo)
        if (BOSS_ATTACK[chapter] === "bomb") {
          // Invento-bomba: sale en arco girando y explota sobre Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.35);
          const bm = document.createElement("i");
          bm.className = "absolute pointer-events-none";
          Object.assign(bm.style, { left: `${a.x - 20}px`, top: `${a.y - 21}px`, width: "40px", height: "42px" });
          bm.innerHTML = BOMB_SVG;
          fx.current.appendChild(bm);
          const frames = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return { transform: `translate(${(b.x - a.x) * t}px, ${(b.y - a.y) * t - Math.sin(Math.PI * t) * 120}px) rotate(${-t * 400}deg)` }; });
          bm.animate(frames, { duration: 600, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () => {
            bm.remove();
            for (let i = 0; i < 7; i++) {
              const p = document.createElement("i"); p.className = "boss-smoke";
              const ang = (i / 7) * Math.PI * 2, r = 26 + (i % 3) * 8;
              Object.assign(p.style, { left: `${b.x - 18}px`, top: `${b.y - 18}px` });
              fx.current.appendChild(p);
              p.animate([{ transform: "translate(0,0) scale(.3)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r - 10}px) scale(1.3)`, opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }).onfinish = () => p.remove();
            }
          };
          return;
        }
        if (BOSS_ATTACK[chapter] === "vines") return; // las enredaderas salen del suelo y atrapan a Axo (ver abajo)
        if (BOSS_ATTACK[chapter] === "venom") {
          // Disparo de veneno: tres gotas verdes salen del aguijón en arco hacia Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.35);
          for (let i = 0; i < 3; i++) {
            const v = document.createElement("i");
            v.className = "absolute pointer-events-none boss-venomball";
            const sz = 26 - i * 6;
            Object.assign(v.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
            fx.current.appendChild(v);
            const dx = b.x - a.x + (i - 1) * 10, dy = b.y - a.y + i * 8;
            const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * 70}px) scale(${1 + t * 0.2})` }; });
            v.animate(frames, { duration: 560, delay: i * 90, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () => v.remove();
          }
          return;
        }
        if (BOSS_ATTACK[chapter] === "freeze") {
          // Ventisca: copos de nieve girando del hacha hacia Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.45);
          for (let i = 0; i < 14; i++) {
            const fl = document.createElement("i");
            fl.className = "absolute pointer-events-none";
            const sz = 14 + (i % 4) * 5;
            Object.assign(fl.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
            fl.innerHTML = FLAKE_SVG.replace('width="22" height="22"', `width="${sz}" height="${sz}"`);
            fx.current.appendChild(fl);
            const dx = b.x - a.x + ((i * 37) % 50 - 25), dy = b.y - a.y + ((i * 53) % 60 - 30), w = ((i * 29) % 40) - 20;
            fl.animate([{ transform: "translate(0,0) rotate(0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + w}px) rotate(180deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) rotate(360deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${dx}px, ${dy}px) rotate(400deg)`, opacity: 0 }],
              { duration: 650, delay: i * 30, easing: "ease-in", fill: "both" }).onfinish = () => fl.remove();
          }
          return;
        }
        if (BOSS_ATTACK[chapter] === "rocks") {
          // Golpe de columna: el suelo truena y salen rocas volando hacia Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "feet")), b = rel(axoRef.current, 0.5, 0.4);
          for (let i = 0; i < 5; i++) {
            const rk = document.createElement("i");
            rk.className = "absolute pointer-events-none";
            const sz = 20 + (i % 3) * 10;
            Object.assign(rk.style, { left: `${a.x - 40 - sz / 2}px`, top: `${a.y - sz}px`, width: `${sz}px`, height: `${sz}px` });
            rk.innerHTML = ROCK_SVG.replace('width="30" height="26"', `width="${sz}" height="${sz}"`);
            fx.current.appendChild(rk);
            const dx = b.x - a.x + 40 + (i % 3 - 1) * 18, dy = b.y - a.y + (i % 2 ? 10 : -12), h = 90 + (i % 3) * 30;
            const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${t * (i % 2 ? 300 : -300)}deg)` }; });
            rk.animate(frames, { duration: 600, delay: i * 60, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
              rk.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx - 20 + i * 10}px, ${dy + 70}px) rotate(160deg)`, opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = () => rk.remove();
          }
          const crack = document.createElement("i"); crack.className = "boss-quake"; Object.assign(crack.style, { left: `${b.x}px`, top: `${a.y - 4}px`, width: `${a.x - b.x}px` });
          fx.current.appendChild(crack); setTimeout(() => crack.remove(), 1200);
          return;
        }
        if (BOSS_ATTACK[chapter] === "gears") {
          // Lanza tuercas y engranes girando desde la tenaza.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.35);
          for (let i = 0; i < 6; i++) {
            const gr = document.createElement("i");
            gr.className = "absolute pointer-events-none";
            const sz = 22 + (i % 3) * 8;
            Object.assign(gr.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
            gr.innerHTML = GEAR_SVG.replace('width="30" height="30"', `width="${sz}" height="${sz}"`);
            fx.current.appendChild(gr);
            const dx = b.x - a.x + (i % 3 - 1) * 16, dy = b.y - a.y + (i % 2 ? 12 : -10), h = 60 + (i % 3) * 30;
            const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${-t * 720}deg)` }; });
            gr.animate(frames, { duration: 520, delay: i * 70, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
              gr.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx - 30 + i * 10}px, ${dy + 70}px) rotate(200deg)`, opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = () => gr.remove();
          }
          return;
        }
        if (BOSS_ATTACK[chapter] === "cash") {
          // Lluvia de billetes: el león los avienta en abanico y caen sobre Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.3);
          for (let i = 0; i < 9; i++) {
            const bill = document.createElement("i");
            bill.className = "absolute pointer-events-none";
            Object.assign(bill.style, { left: `${a.x - 20}px`, top: `${a.y - 11}px`, width: "40px", height: "22px" });
            bill.innerHTML = BILL_SVG;
            fx.current.appendChild(bill);
            const dx = b.x - a.x + (i % 3 - 1) * 24, dy = b.y - a.y + (Math.floor(i / 3) - 1) * 20, h = 70 + (i % 4) * 20;
            const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${(i % 2 ? 1 : -1) * t * 420}deg)` }; });
            bill.animate(frames, { duration: 560, delay: i * 40, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
              bill.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx + (i % 3 - 1) * 20}px, ${dy + 60}px) rotate(${i * 40}deg)`, opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () => bill.remove();
          }
          return;
        }
        if (BOSS_ATTACK[chapter] === "anchor") {
          // El ancla sale girando en arco con su cadena y cae sobre Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.2);
          const an = document.createElement("i");
          an.className = "absolute pointer-events-none";
          Object.assign(an.style, { left: `${a.x - 23}px`, top: `${a.y - 32}px`, width: "46px", height: "64px" });
          an.innerHTML = ANCHOR_SVG;
          fx.current.appendChild(an);
          const frames = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return { transform: `translate(${(b.x - a.x) * k}px, ${(b.y - a.y) * k - Math.sin(Math.PI * k) * 110}px) rotate(${-k * 540}deg)` }; });
          an.animate(frames, { duration: 600, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () => an.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).onfinish = () => an.remove();
          return;
        }
        if (fire) {
          // Llamarada: un chorro de fuego que sale de la boca del dragón hasta Axo.
          const a = rel(bossRef.current, ...bossPoint(chapter, "mouth")), b = rel(axoRef.current, 0.55, 0.45);
          const len = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
          const f = document.createElement("i");
          f.className = BOSS_ATTACK[chapter] === "ink" ? "boss-fire boss-ink" : "boss-fire";
          Object.assign(f.style, { left: `${a.x}px`, top: `${a.y - 26}px`, width: `${len + 30}px`, transform: `rotate(${ang}rad)` });
          fx.current.appendChild(f);
          f.animate([{ clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", opacity: 1, offset: 0.45 }, { clipPath: "inset(0 0 0 0)", opacity: 1, offset: 0.8 }, { clipPath: "inset(0 0 0 0)", opacity: 0 }],
            { duration: 1000, easing: "ease-out", fill: "forwards" }).onfinish = () => f.remove();
          return;
        }
        if (BOSS_ATTACK[chapter] === "bolt") {
          // Rayo en zigzag del arma del jefe a Axo, con destello de pantalla.
          const a = rel(bossRef.current, ...bossPoint(chapter, "weapon")), b = rel(axoRef.current, 0.5, 0.3);
          const W = fx.current.clientWidth, H = fx.current.clientHeight;
          const pts = Array.from({ length: 8 }, (_, i) => { const k = i / 7; return [a.x + (b.x - a.x) * k + (i % 2 ? 14 : -14) * (i && i < 7 ? 1 : 0), a.y + (b.y - a.y) * k]; });
          const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
          const sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          sv.setAttribute("class", "boss-bolt"); sv.setAttribute("width", W); sv.setAttribute("height", H); sv.style.left = "0"; sv.style.top = "0";
          sv.innerHTML = `<path d="${d}" stroke="#7FFBFF" stroke-width="14" fill="none" opacity=".35" stroke-linejoin="round"/><path d="${d}" stroke="#E8FFFF" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
          fx.current.appendChild(sv);
          sv.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 650, fill: "forwards" }).onfinish = () => sv.remove();
          const fl = document.createElement("i"); fl.className = "boss-flash"; stage.current.appendChild(fl); setTimeout(() => fl.remove(), 500);
          return;
        }
        // Ola verde que corre del tridente hacia Axo.
        const from = rel(bossRef.current, ...bossPoint(chapter, "feet")), to = rel(axoRef.current, 0.5, 0.7);
        const w = document.createElement("i");
        w.className = "absolute pointer-events-none boss-wave";
        Object.assign(w.style, { left: `${from.x - 50}px`, top: `${from.y - 60}px` });
        fx.current.appendChild(w);
        const an = w.animate([
          { transform: "translateX(0) scale(.4,.3)", opacity: 0.2 },
          { transform: `translateX(${(to.x - from.x) * 0.5}px) scale(1,1)`, opacity: 1, offset: 0.4 },
          { transform: `translateX(${to.x - from.x}px) scale(1.25,1.15)`, opacity: 1 },
        ], { duration: 600, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
        an.onfinish = () => w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = () => w.remove();
      });
      if (BOSS_ATTACK[chapter] === "bite") {
        // Mordida gigante: unas mandíbulas aparecen sobre Axo y se cierran de golpe.
        at(4700, () => { set({ biting: true, axoFace: "surprised" }); sfx("throw"); });
        at(5150, () => { shake(); sfx("pop"); });
        at(5700, () => { set({ biting: false }); splash(fx.current, rel(axoRef.current, 0.5, 0.45), -1, { scale: 1.3, text: $t("¡ÑAM!"), drop: "bb-drop" }); sfx("pop"); shake(); set({ axoFace: "dizzy", stars: true });
          axoRef.current?.animate([{ transform: "none" }, { transform: "translateX(22px) rotate(-12deg)" }, { transform: "translateX(14px) rotate(-6deg)" }], { duration: 500, easing: "ease-out", fill: "forwards" }); });
        at(7000, () => { set({ axoFace: "sad", stars: false, drips: true, bossFace: "laugh", rigCls: "bs-laughing", bossCls: "", say: lines.win }); });
        at(8400, () => set({ done: true }));
        return () => timers.forEach(clearTimeout);
      }
      if (BOSS_ATTACK[chapter] === "vines") {
        // Enredaderas que brotan del suelo y envuelven a Axo; luego se rompen.
        at(4900, () => { set({ vined: true, axoFace: "surprised" }); sfx("boing"); shake(); });
        at(6400, () => { set({ vined: false }); splash(fx.current, rel(axoRef.current, 0.5, 0.5), -1, { scale: 1.3, text: $t("¡ATRAPADO!"), drop: "bb-leaf" }); sfx("pop"); shake();
          set({ axoFace: "dizzy", stars: true }); });
        at(7300, () => { set({ axoFace: "sad", stars: false, drips: true, bossFace: "laugh", rigCls: "bs-laughing", bossCls: "", say: lines.win }); });
        at(8700, () => set({ done: true }));
        return () => timers.forEach(clearTimeout);
      }
      if (BOSS_ATTACK[chapter] === "freeze") {
        // Axo queda congelado en un bloque de hielo y luego se rompe.
        at(5150, () => { set({ frozen: true, axoFace: "surprised" }); shake(); sfx("pop"); });
        at(6300, () => { set({ frozen: false }); splash(fx.current, rel(axoRef.current, 0.5, 0.45), -1, { scale: 1.3, text: $t("¡CRACK!"), drop: "bb-icebit" }); sfx("pop"); shake();
          set({ axoFace: "dizzy", stars: true }); });
        at(7200, () => { set({ axoFace: "sad", stars: false, drips: true, bossFace: "laugh", rigCls: "bs-laughing", bossCls: "", say: lines.win }); });
        at(8600, () => set({ done: true }));
        return () => timers.forEach(clearTimeout);
      }
      if (BOSS_ATTACK[chapter] === "venom") at(5200, () => set({ poisoned: true }));
      if (BOSS_ATTACK[chapter] === "book") at(5250, () => axoRef.current?.animate([{ transform: "scale(1,1)" }, { transform: "scale(1.25,.7) translateY(20px)" }, { transform: "scale(.95,1.05)" }, { transform: "scale(1,1)" }], { duration: 600, easing: "ease-out" }));
      at(5200, () => {
        splash(fx.current, rel(axoRef.current, 0.5, 0.35), -1, { scale: 1.5, text: { bolt: $t("¡ZAS!"), fire: $t("¡FUAAA!"), anchor: $t("¡CLONC!"), ink: $t("¡SPLOTCH!"), cash: $t("¡PLAF!"), gears: $t("¡CLANG!"), rocks: $t("¡CRASH!"), venom: $t("¡PIC!"), bomb: $t("¡KABUM!"), book: $t("¡PUM!"), stars: $t("¡ESTRELLADO!") }[BOSS_ATTACK[chapter]] || $t("¡SPLASH!"), drop: { fire: "bb-ember", ink: "bb-inkdrop", cash: "bb-coin", gears: "bb-ember", rocks: "bb-dust", venom: "bb-venom", bomb: "bb-ember", book: "bb-paper", stars: "bb-coin" }[BOSS_ATTACK[chapter]] || "bb-drop" }); sfx("pop"); shake();
        set({ axoFace: "dizzy", stars: true });
        axoRef.current?.animate([{ transform: "none" }, { transform: "translateX(22px) rotate(-12deg)" }, { transform: "translateX(14px) rotate(-6deg)" }], { duration: 500, easing: "ease-out", fill: "forwards" });
      });
      at(6600, () => { set({ axoFace: "sad", stars: false, drips: true, bossFace: "laugh", rigCls: "bs-laughing", bossCls: "", say: lines.win }); });
      at(8000, () => set({ done: true }));
    }
    return () => timers.forEach(clearTimeout);
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps

  const diff = pct - BOSS_SCORE;
  return (
    <div className="flex-1 flex flex-col items-center px-4 pt-6 pb-6 text-center overflow-hidden" data-testid="boss-finale">
      <p className="text-[11px] font-extrabold tracking-[.18em] text-[#FF8FAB]">{$t("EXAMEN FINAL · CAPÍTULO {0}", chapter)}</p>
      <div className="flex items-end justify-between w-full mt-3 px-2">
        <Score label={$t("TÚ")} value={mine} win={s.verdict && won} />
        <span className="text-[22px] font-black text-[#FF8FAB] mb-2">VS</span>
        <Score label={boss.name.toUpperCase()} value={theirs} win={s.verdict && !won} />
      </div>
      <p className={`text-[15px] font-extrabold mt-2 h-6 transition-opacity duration-300 ${s.verdict ? "opacity-100" : "opacity-0"}`} style={{ color: won ? "#F5B83D" : "#FF8FAB" }}>
        {won ? $t("¡Lo superaste por {0} {1}!", diff, diff === 1 ? $t("punto") : $t("puntos")) : $t("Te faltaron {0} {1} para vencerlo", PASS_PCT - pct, PASS_PCT - pct === 1 ? $t("punto") : $t("puntos"))}
      </p>

      <div className="flex-1 w-full flex items-center">
      <div ref={stage} className="relative w-full" style={{ height: 320 }}>
        <div className="absolute inset-x-0 bottom-6 h-10 rounded-[50%]" style={{ background: "radial-gradient(ellipse, rgba(63,208,168,.18), transparent 70%)" }} />
        {/* Axo, a la izquierda mirando al jefe */}
        <div className="absolute left-1 bottom-4" style={{ width: 130, height: 140 }}>
          <div style={{ transform: "scaleX(-1)", width: 130, height: 140 }}>
            <div ref={axoRef} className={`relative ${s.poisoned ? "boss-poisoned" : ""}`} style={{ width: 130, height: 140 }}>
              <Axo morph={axo.morph} acc={axo.acc} expr={s.axoFace} size={130} full live={!s.frozen} mirror />
              {s.frozen && <span className="boss-iceblock" />}
              {s.biting && <svg className="boss-jaws" viewBox="0 0 160 170" width="160" height="170">
                <g className="boss-jaw-top"><path d="M6 76 Q80 -10 154 76 Q80 40 6 76Z" fill="#3A3E48" stroke="#08101A" strokeWidth="3" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${14 + i * 15} ${70 - Math.sin(Math.PI * i / 8) * 20} l7 18 l7 -18Z`} fill="#FFF" stroke="#08101A" strokeWidth="1.4" />)}</g>
                <g className="boss-jaw-bot"><path d="M6 94 Q80 180 154 94 Q80 130 6 94Z" fill="#3A3E48" stroke="#08101A" strokeWidth="3" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${20 + i * 15} ${100 + Math.sin(Math.PI * i / 7) * 18} l7 -18 l7 18Z`} fill="#FFF" stroke="#08101A" strokeWidth="1.4" />)}</g>
              </svg>}
              {s.vined && <svg className="boss-vines" viewBox="0 0 130 140" width="130" height="140"><g fill="none" strokeLinecap="round">
                <path d="M10 140 C 0 100, 40 96, 30 70 S 70 40, 60 20" stroke="#1E7A3A" strokeWidth="9" />
                <path d="M120 140 C 130 104, 86 100, 96 76 S 60 50, 76 26" stroke="#2E8A4A" strokeWidth="8" />
                <path d="M64 140 C 40 120, 100 110, 70 92 S 30 70, 50 50" stroke="#3AAA5A" strokeWidth="7" />
                <path d="M10 140 C 0 100, 40 96, 30 70 S 70 40, 60 20" stroke="#7AE89A" strokeWidth="2" opacity=".6" />
              </g>{[[30, 70], [96, 76], [70, 92], [56, 30], [40, 110]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q8 -8 16 0 q-8 6 -16 0Z`} fill="#3AC86A" stroke="#123A1E" strokeWidth="1.2" />)}</svg>}
              {s.drips && BOSS_ATTACK[chapter] === "ink" && <span className="boss-inked"><i /><i /><i /></span>}
              {s.drips && BOSS_ATTACK[chapter] === "cash" && <span className="bb-drips boss-cash"><i>💵</i><i>💸</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "gears" && <span className="bb-drips boss-cash"><i>🔩</i><i>⚙️</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "rocks" && <span className="bb-drips boss-cash"><i>🪨</i><i>💨</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "freeze" && <span className="bb-drips boss-cash"><i>❄️</i><i>🧊</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "venom" && <span className="bb-drips boss-cash"><i>🫧</i><i>🤢</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "vines" && <span className="bb-drips boss-cash"><i>🍃</i><i>🌿</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "bomb" && <span className="bb-drips boss-soot"><i>💨</i><i>🔩</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "bite" && <span className="bb-drips boss-cash"><i>💢</i><i>💧</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "book" && <span className="bb-drips boss-cash"><i>📚</i><i>💫</i></span>}
              {s.drips && BOSS_ATTACK[chapter] === "stars" && <span className="bb-drips boss-cash"><i>⭐</i><i>💫</i></span>}
              {s.drips && BOSS_ATTACK[chapter] !== "ink" && BOSS_ATTACK[chapter] !== "cash" && BOSS_ATTACK[chapter] !== "gears" && BOSS_ATTACK[chapter] !== "rocks" && BOSS_ATTACK[chapter] !== "freeze" && BOSS_ATTACK[chapter] !== "venom" && BOSS_ATTACK[chapter] !== "vines" && BOSS_ATTACK[chapter] !== "bomb" && BOSS_ATTACK[chapter] !== "bite" && BOSS_ATTACK[chapter] !== "book" && BOSS_ATTACK[chapter] !== "stars" && (BOSS_ATTACK[chapter] === "fire"
                ? <span className="bb-drips boss-soot"><i>💨</i><i>💨</i></span>
                : <span className="bb-drips"><i>💧</i><i>💧</i></span>)}
              {!won && s.stars && <span className="bb-stars"><i>⭐</i><i>💫</i><i>⭐</i></span>}
            </div>
          </div>
          {s.axoSay && <Bubble side="left">{s.axoSay}</Bubble>}
        </div>
        {/* El jefe, a la derecha */}
        <div className="absolute right-0 bottom-2" style={{ width: 190, height: 190 }}>
          <div ref={bossRef} className={`relative ${s.bossCls}`} style={{ width: 190, height: 190 }}>
            <Boss chapter={chapter} size={190} face={s.bossFace} live={!s.ko} className={s.rigCls} />
            {won && s.stars && <span className="bb-stars" style={{ left: "46%", top: "10%" }}><i>⭐</i><i>💫</i><i>⭐</i></span>}
          </div>
          {s.say && <Bubble side="right">{s.say}</Bubble>}
        </div>
        <div ref={fx} className="absolute inset-0 pointer-events-none" />
        {s.ko && <p className="absolute inset-x-0 top-0 text-[64px] font-black boss-ko" style={{ color: "#F5B83D", textShadow: "0 4px 0 #7A3A00, 0 0 24px rgba(245,184,61,.6)" }}>K.O.</p>}
      </div>
      </div>

      <p className="text-[14px] text-[#C9D6E0] font-bold min-h-5">{s.done ? (won ? $t("¡Venciste {0}!", bossAl(boss.name)) : $t("{0} resistió esta vez.", bossEl(boss.name))) : ""}</p>
      <div className="w-full flex flex-col gap-2 pt-3">
        <button onClick={onDone} className={`h-[54px] rounded-[18px] font-extrabold text-[17px] ${s.done ? "bg-[#3FD0A8] text-[#08322A]" : "bg-white/[.07] text-[#9FB3C2]"}`}>
          {s.done ? (won ? $t("Ver mis premios") : $t("Ver resultado")) : $t("Saltar")}
        </button>
      </div>
    </div>
  );
}

function endState(won, chapter) {
  return won
    ? { axoFace: "celebrate", bossFace: "defeated", bossCls: `boss-fall-done fall-c${chapter}`, rigCls: "bs-crown-gone bs-staff-drop bs-cloud-gone", say: null, axoSay: null, stars: false, drips: false, ko: true, verdict: true, done: true }
    : { axoFace: "sad", bossFace: "laugh", bossCls: "", rigCls: "", say: null, axoSay: null, stars: false, drips: true, ko: false, verdict: true, done: true };
}

function Score({ label, value, win }) {
  return (
    <div className="flex flex-col items-center w-[40%]">
      <p className="text-[11px] font-extrabold tracking-[.1em] text-[#9FB3C2] text-center leading-tight max-w-full">{label}</p>
      <p className="text-[40px] font-black leading-none tabular-nums mt-1 transition-colors" style={{ color: win ? "#F5B83D" : "#EAF2F7" }}>{value}%</p>
    </div>
  );
}

function Bubble({ side, children }) {
  return (
    <span className={`absolute -top-12 ${side === "left" ? "left-2" : "right-6"} max-w-[170px] text-[13px] font-extrabold text-[#1A1830] bg-white rounded-2xl px-3 py-1.5 boss-say`}
      style={{ boxShadow: "0 4px 12px rgba(0,0,0,.3)" }}>{children}</span>
  );
}
