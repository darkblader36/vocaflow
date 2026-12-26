// Ataques de los jefes de capítulo: lo que vuela del jefe hacia Axo. Los usan la escena final del examen (BossFinale)
// y el jefe en equipo (RaidGame).
import { BOSS_ATTACK, ANCHOR_SVG, BILL_SVG, GEAR_SVG, ROCK_SVG, FLAKE_SVG, BOMB_SVG, BOOK_SVG, STAR_SVG } from "./bosses";
import { $t } from "./i18n";

// Palabra y gotas del golpe al llegar.
export const attackHit = (chapter) => ({
  text: { bite: $t("¡ÑAM!"), vines: $t("¡ATRAPADO!"), freeze: $t("¡CRACK!"), bolt: $t("¡ZAS!"), fire: $t("¡FUAAA!"), anchor: $t("¡CLONC!"), ink: $t("¡SPLOTCH!"), cash: $t("¡PLAF!"), gears: $t("¡CLANG!"), rocks: $t("¡CRASH!"), venom: $t("¡PIC!"), bomb: $t("¡KABUM!"), book: $t("¡PUM!"), stars: $t("¡ESTRELLADO!") }[BOSS_ATTACK[chapter]] || $t("¡SPLASH!"),
  drop: { vines: "bb-leaf", freeze: "bb-icebit", fire: "bb-ember", ink: "bb-inkdrop", cash: "bb-coin", gears: "bb-ember", rocks: "bb-dust", venom: "bb-venom", bomb: "bb-ember", book: "bb-paper", stars: "bb-coin" }[BOSS_ATTACK[chapter]] || "bb-drop",
});

// layer: capa donde se dibuja · stage: escena (destellos) · from(punto del jefe) y to(x, y del Axo): posiciones en la capa.
// down: el jefe está arriba y no enfrente (jefe en equipo). El golpe llega a los ~600 ms.
export function attackFx(chapter, { layer, stage, from, to, down = false }) {
  const kind = BOSS_ATTACK[chapter], fire = kind === "fire" || kind === "ink";
  if (kind === "stars") {
    // Lluvia de estrellas fugaces que caen en diagonal sobre Axo.
    const b = to(0.5, 0.4);
    for (let i = 0; i < 7; i++) {
      const st = document.createElement("i");
      st.className = "absolute pointer-events-none";
      const sx = b.x + 120 + i * 22, sy = b.y - 220 - (i % 3) * 30;
      Object.assign(st.style, { left: `${sx - 30}px`, top: `${sy - 14}px`, width: "60px", height: "28px" });
      st.innerHTML = STAR_SVG;
      layer.appendChild(st);
      const tx = b.x + ((i * 37) % 50 - 25), ty = b.y + ((i * 29) % 40 - 20), ang = Math.atan2(ty - sy, tx - sx);
      st.animate([{ transform: `translate(0,0) rotate(${ang}rad)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${tx - sx}px, ${ty - sy}px) rotate(${ang}rad)`, opacity: 1 }],
        { duration: 520, delay: i * 90, easing: "ease-in", fill: "both" }).onfinish = () => st.remove();
    }
    return;
  }
  if (kind === "book") {
    // Libro gigante: sale girando en arco y cae sobre la cabeza de Axo.
    const a = from("weapon"), b = to(0.5, 0.2);
    const bk = document.createElement("i");
    bk.className = "absolute pointer-events-none";
    Object.assign(bk.style, { left: `${a.x - 25}px`, top: `${a.y - 20}px`, width: "50px", height: "40px" });
    bk.innerHTML = BOOK_SVG;
    layer.appendChild(bk);
    const frames = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return { transform: `translate(${(b.x - a.x) * t}px, ${(b.y - a.y) * t - Math.sin(Math.PI * t) * 130}px) rotate(${-t * 540}deg) scale(${1 + t * 0.3})` }; });
    bk.animate(frames, { duration: 620, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () =>
      bk.animate([{ transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) rotate(0) scale(1.3)`, opacity: 1 }, { transform: `translate(${b.x - a.x - 30}px, ${b.y - a.y + 90}px) rotate(-200deg) scale(1.1)`, opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () => bk.remove();
    return;
  }
  if (kind === "bite" || kind === "vines") { if (down) wrapFx(kind, layer, to(0.5, 0.5)); return; } // en BossFinale se dibujan sobre Axo
  if (kind === "bomb") {
    // Invento-bomba: sale en arco girando y explota sobre Axo.
    const a = from("weapon"), b = to(0.5, 0.35);
    const bm = document.createElement("i");
    bm.className = "absolute pointer-events-none";
    Object.assign(bm.style, { left: `${a.x - 20}px`, top: `${a.y - 21}px`, width: "40px", height: "42px" });
    bm.innerHTML = BOMB_SVG;
    layer.appendChild(bm);
    const frames = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return { transform: `translate(${(b.x - a.x) * t}px, ${(b.y - a.y) * t - Math.sin(Math.PI * t) * 120}px) rotate(${-t * 400}deg)` }; });
    bm.animate(frames, { duration: 600, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () => {
      bm.remove();
      for (let i = 0; i < 7; i++) {
        const p = document.createElement("i"); p.className = "boss-smoke";
        const ang = (i / 7) * Math.PI * 2, r = 26 + (i % 3) * 8;
        Object.assign(p.style, { left: `${b.x - 18}px`, top: `${b.y - 18}px` });
        layer.appendChild(p);
        p.animate([{ transform: "translate(0,0) scale(.3)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r - 10}px) scale(1.3)`, opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }).onfinish = () => p.remove();
      }
    };
    return;
  }
  if (kind === "venom") {
    // Disparo de veneno: tres gotas verdes salen del aguijón en arco hacia Axo.
    const a = from("weapon"), b = to(0.5, 0.35);
    for (let i = 0; i < 3; i++) {
      const v = document.createElement("i");
      v.className = "absolute pointer-events-none boss-venomball";
      const sz = 26 - i * 6;
      Object.assign(v.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
      layer.appendChild(v);
      const dx = b.x - a.x + (i - 1) * 10, dy = b.y - a.y + i * 8;
      const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * 70}px) scale(${1 + t * 0.2})` }; });
      v.animate(frames, { duration: 560, delay: i * 90, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () => v.remove();
    }
    return;
  }
  if (kind === "freeze") {
    // Ventisca: copos de nieve girando del hacha hacia Axo.
    const a = from("weapon"), b = to(0.5, 0.45);
    for (let i = 0; i < 14; i++) {
      const fl = document.createElement("i");
      fl.className = "absolute pointer-events-none";
      const sz = 14 + (i % 4) * 5;
      Object.assign(fl.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
      fl.innerHTML = FLAKE_SVG.replace('width="22" height="22"', `width="${sz}" height="${sz}"`);
      layer.appendChild(fl);
      const dx = b.x - a.x + ((i * 37) % 50 - 25), dy = b.y - a.y + ((i * 53) % 60 - 30), w = ((i * 29) % 40) - 20;
      fl.animate([{ transform: "translate(0,0) rotate(0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + w}px) rotate(180deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) rotate(360deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${dx}px, ${dy}px) rotate(400deg)`, opacity: 0 }],
        { duration: 650, delay: i * 30, easing: "ease-in", fill: "both" }).onfinish = () => fl.remove();
    }
    return;
  }
  if (kind === "rocks") {
    // Golpe de columna: el suelo truena y salen rocas volando hacia Axo.
    const a = from("feet"), b = to(0.5, 0.4);
    for (let i = 0; i < 5; i++) {
      const rk = document.createElement("i");
      rk.className = "absolute pointer-events-none";
      const sz = 20 + (i % 3) * 10;
      Object.assign(rk.style, { left: `${a.x - 40 - sz / 2}px`, top: `${a.y - sz}px`, width: `${sz}px`, height: `${sz}px` });
      rk.innerHTML = ROCK_SVG.replace('width="30" height="26"', `width="${sz}" height="${sz}"`);
      layer.appendChild(rk);
      const dx = b.x - a.x + 40 + (i % 3 - 1) * 18, dy = b.y - a.y + (i % 2 ? 10 : -12), h = 90 + (i % 3) * 30;
      const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${t * (i % 2 ? 300 : -300)}deg)` }; });
      rk.animate(frames, { duration: 600, delay: i * 60, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
        rk.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx - 20 + i * 10}px, ${dy + 70}px) rotate(160deg)`, opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = () => rk.remove();
    }
    if (down) return;
    const crack = document.createElement("i"); crack.className = "boss-quake"; Object.assign(crack.style, { left: `${b.x}px`, top: `${a.y - 4}px`, width: `${a.x - b.x}px` });
    layer.appendChild(crack); setTimeout(() => crack.remove(), 1200);
    return;
  }
  if (kind === "gears") {
    // Lanza tuercas y engranes girando desde la tenaza.
    const a = from("weapon"), b = to(0.5, 0.35);
    for (let i = 0; i < 6; i++) {
      const gr = document.createElement("i");
      gr.className = "absolute pointer-events-none";
      const sz = 22 + (i % 3) * 8;
      Object.assign(gr.style, { left: `${a.x - sz / 2}px`, top: `${a.y - sz / 2}px`, width: `${sz}px`, height: `${sz}px` });
      gr.innerHTML = GEAR_SVG.replace('width="30" height="30"', `width="${sz}" height="${sz}"`);
      layer.appendChild(gr);
      const dx = b.x - a.x + (i % 3 - 1) * 16, dy = b.y - a.y + (i % 2 ? 12 : -10), h = 60 + (i % 3) * 30;
      const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${-t * 720}deg)` }; });
      gr.animate(frames, { duration: 520, delay: i * 70, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
        gr.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx - 30 + i * 10}px, ${dy + 70}px) rotate(200deg)`, opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = () => gr.remove();
    }
    return;
  }
  if (kind === "cash") {
    // Lluvia de billetes: el león los avienta en abanico y caen sobre Axo.
    const a = from("weapon"), b = to(0.5, 0.3);
    for (let i = 0; i < 9; i++) {
      const bill = document.createElement("i");
      bill.className = "absolute pointer-events-none";
      Object.assign(bill.style, { left: `${a.x - 20}px`, top: `${a.y - 11}px`, width: "40px", height: "22px" });
      bill.innerHTML = BILL_SVG;
      layer.appendChild(bill);
      const dx = b.x - a.x + (i % 3 - 1) * 24, dy = b.y - a.y + (Math.floor(i / 3) - 1) * 20, h = 70 + (i % 4) * 20;
      const frames = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return { transform: `translate(${dx * t}px, ${dy * t - Math.sin(Math.PI * t) * h}px) rotate(${(i % 2 ? 1 : -1) * t * 420}deg)` }; });
      bill.animate(frames, { duration: 560, delay: i * 40, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }).onfinish = () =>
        bill.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${dx + (i % 3 - 1) * 20}px, ${dy + 60}px) rotate(${i * 40}deg)`, opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () => bill.remove();
    }
    return;
  }
  if (kind === "anchor") {
    // El ancla sale girando en arco con su cadena y cae sobre Axo.
    const a = from("weapon"), b = to(0.5, 0.2);
    const an = document.createElement("i");
    an.className = "absolute pointer-events-none";
    Object.assign(an.style, { left: `${a.x - 23}px`, top: `${a.y - 32}px`, width: "46px", height: "64px" });
    an.innerHTML = ANCHOR_SVG;
    layer.appendChild(an);
    const frames = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return { transform: `translate(${(b.x - a.x) * k}px, ${(b.y - a.y) * k - Math.sin(Math.PI * k) * 110}px) rotate(${-k * 540}deg)` }; });
    an.animate(frames, { duration: 600, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }).onfinish = () => an.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).onfinish = () => an.remove();
    return;
  }
  if (fire) {
    // Llamarada: un chorro de fuego que sale de la boca del dragón hasta Axo.
    const a = from("mouth"), b = to(0.55, 0.45);
    const len = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
    const f = document.createElement("i");
    f.className = kind === "ink" ? "boss-fire boss-ink" : "boss-fire";
    Object.assign(f.style, { left: `${a.x}px`, top: `${a.y - 26}px`, width: `${len + 30}px`, transform: `rotate(${ang}rad)` });
    layer.appendChild(f);
    f.animate([{ clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", opacity: 1, offset: 0.45 }, { clipPath: "inset(0 0 0 0)", opacity: 1, offset: 0.8 }, { clipPath: "inset(0 0 0 0)", opacity: 0 }],
      { duration: 1000, easing: "ease-out", fill: "forwards" }).onfinish = () => f.remove();
    return;
  }
  if (kind === "bolt") {
    // Rayo en zigzag del arma del jefe a Axo, con destello de pantalla.
    const a = from("weapon"), b = to(0.5, 0.3);
    const W = layer.clientWidth, H = layer.clientHeight;
    const pts = Array.from({ length: 8 }, (_, i) => { const k = i / 7; return [a.x + (b.x - a.x) * k + (i % 2 ? 14 : -14) * (i && i < 7 ? 1 : 0), a.y + (b.y - a.y) * k]; });
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    const sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sv.setAttribute("class", "boss-bolt"); sv.setAttribute("width", W); sv.setAttribute("height", H); sv.style.left = "0"; sv.style.top = "0";
    sv.innerHTML = `<path d="${d}" stroke="#7FFBFF" stroke-width="14" fill="none" opacity=".35" stroke-linejoin="round"/><path d="${d}" stroke="#E8FFFF" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
    layer.appendChild(sv);
    sv.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 650, fill: "forwards" }).onfinish = () => sv.remove();
    const fl = document.createElement("i"); fl.className = "boss-flash"; stage.appendChild(fl); setTimeout(() => fl.remove(), 500);
    return;
  }
  // Ola verde que corre del tridente hacia Axo.
  const a = from("feet"), b = to(0.5, 0.7), dy = down ? b.y - a.y + 20 : 0;
  const w = document.createElement("i");
  w.className = "absolute pointer-events-none boss-wave";
  Object.assign(w.style, { left: `${a.x - 50}px`, top: `${a.y - 60}px` });
  layer.appendChild(w);
  const an = w.animate([
    { transform: "translate(0,0) scale(.4,.3)", opacity: 0.2 },
    { transform: `translate(${(b.x - a.x) * 0.5}px, ${dy * 0.5}px) scale(1,1)`, opacity: 1, offset: 0.4 },
    { transform: `translate(${b.x - a.x}px, ${dy}px) scale(1.25,1.15)`, opacity: 1 },
  ], { duration: 600, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
  an.onfinish = () => w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = () => w.remove();
}

// Mandíbulas que se cierran o enredaderas que envuelven a Axo (jefe en equipo).
function wrapFx(kind, layer, p) {
  const el = document.createElement("i");
  el.className = "absolute pointer-events-none";
  Object.assign(el.style, { left: `${p.x - 45}px`, top: `${p.y - 48}px`, width: "90px", height: "96px" });
  const teeth = (n, x0, y0, k, d) => Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * 15} ${y0 - k * Math.sin((Math.PI * i) / (n - 1)) * 19} l7 ${d} l7 ${-d}Z" fill="#FFF" stroke="#08101A" stroke-width="1.4"/>`).join("");
  el.innerHTML = kind === "bite"
    ? `<svg viewBox="0 0 160 170" width="90" height="96" style="overflow:visible"><g class="boss-jaw-top"><path d="M6 76 Q80 -10 154 76 Q80 40 6 76Z" fill="#3A3E48" stroke="#08101A" stroke-width="3"/>${teeth(9, 14, 70, 1, 18)}</g><g class="boss-jaw-bot"><path d="M6 94 Q80 180 154 94 Q80 130 6 94Z" fill="#3A3E48" stroke="#08101A" stroke-width="3"/>${teeth(8, 20, 100, -1, -18)}</g></svg>`
    : `<svg class="boss-vines" viewBox="0 0 130 140" width="90" height="96"><g fill="none" stroke-linecap="round"><path d="M10 140 C 0 100, 40 96, 30 70 S 70 40, 60 20" stroke="#1E7A3A" stroke-width="9"/><path d="M120 140 C 130 104, 86 100, 96 76 S 60 50, 76 26" stroke="#2E8A4A" stroke-width="8"/><path d="M64 140 C 40 120, 100 110, 70 92 S 30 70, 50 50" stroke="#3AAA5A" stroke-width="7"/></g></svg>`;
  layer.appendChild(el);
  el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1000, fill: "forwards" }).onfinish = () => el.remove();
}
