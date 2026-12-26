// Piezas para dibujar los iconos propios de VocaFlow (reemplazan a los emojis del teléfono).
// Estilo: contorno morado oscuro grueso, degradado, brillo. Lienzo de 120 × 120.
export const O = "#2B1838";
const K = {
  red: ["#FF7A6E", "#C81E45"], pink: ["#FFB3CB", "#F0628F"], ora: ["#FFC078", "#EE7A2A"], yel: ["#FFE98A", "#F5A623"], gold: ["#FFE98A", "#D98E16"],
  gre: ["#8BE86B", "#2E9E55"], jade: ["#6BEBC6", "#1C9C80"], blue: ["#8FD8FF", "#2577D6"], navy: ["#5E7BD8", "#27367F"], pur: ["#B79BFF", "#6A45D0"],
  bro: ["#C98A55", "#7A4526"], dark: ["#6B5A80", "#35274A"], blk: ["#55496B", "#1D1429"], gray: ["#E3E9F2", "#96A3B8"], whi: ["#FFFFFF", "#D9E3F0"],
  cre: ["#FFF6DF", "#F3CF93"], sky: ["#BDF0FF", "#5CB4F0"], wood: ["#E8B074", "#B0713A"], night: ["#3E4A9C", "#161B4A"], skin: ["#FFD9B5", "#F0A878"],
  tan: ["#E9B382", "#BD7A48"], deep: ["#B57A50", "#7C4A2C"], sil: ["#F7FAFF", "#A4B1C6"],
};
let defs = "", n = 0;
export const g = (a, b, r) => {
  const id = `g${++n}`, s = `<stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`;
  defs += r ? `<radialGradient id="${id}" cx=".35" cy=".28" r=".85">${s}</radialGradient>` : `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${s}</linearGradient>`;
  return `url(#${id})`;
};
// "red" = degradado de arriba a abajo; "red*" = redondo; "#fff" = color liso
const f = (c) => (c.endsWith("*") ? g(...K[c.slice(0, -1)], 1) : K[c] ? g(...K[c]) : c);
const base = (c) => (K[c.replace("*", "")] || [c])[0];
const ln = `stroke-linejoin="round" stroke-linecap="round"`;
export const P = (d, c, w = 4.5) => `<path d="${d}" fill="${f(c)}" stroke="${O}" stroke-width="${w}" ${ln}/>`; // con contorno
export const N = (d, c, o = 1) => `<path d="${d}" fill="${f(c)}" opacity="${o}"/>`; // sin contorno
export const S = (d, c = O, w = 4, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${ln} opacity="${o}"/>`; // solo línea
export const C = (x, y, r, c, w = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f(c)}" stroke="${O}" stroke-width="${w}"/>`;
export const E = (x, y, rx, ry, c, w = 4.5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f(c)}" ${w ? `stroke="${O}" stroke-width="${w}"` : ""}/>`;
export const R = (x, y, w, h, r, c, s = 4.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f(c)}" ${s ? `stroke="${O}" stroke-width="${s}"` : ""}/>`;
// Trazos gruesos unidos con un solo contorno (brazos, dedos, asas): cada pieza es "d" o [d, grosor]
export const M = (ds, c, w = 10, o = 8) => {
  const l = ds.map((d) => (Array.isArray(d) ? d : [d, w]));
  return l.map(([d, k]) => S(d, O, k + o)).join("") + l.map(([d, k]) => S(d, base(c), k)).join("");
};
export const X = (tr, ...s) => `<g transform="${tr}">${s.join("")}</g>`;
export const H = (d, w = 5, o = 0.6) => S(d, "#fff", w, o); // brillo
export const eye = (x, y, r = 5) => E(x, y, r, r * 1.2, O, 0) + E(x + r * 0.3, y - r * 0.45, r * 0.4, r * 0.4, "#fff", 0);
export const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#FF6F95" opacity=".6"/>`;
export const smile = (x, y, w = 5) => S(`M${x - w} ${y}q${w} ${w * 1.1} ${w * 2} 0`, O, 3);
export const cute = (x, y, d = 11, r = 4.6) => eye(x - d, y, r) + eye(x + d, y, r) + smile(x, y + 6) + blush(x - d - 8, y + 8) + blush(x + d + 8, y + 8);
export const heart = (x, y, s, c = "red", w = 4.5) => X(`translate(${x} ${y}) scale(${s})`, P("M0-12C-6-26-26-24-26-6-26 10-10 18 0 27 10 18 26 10 26-6 26-24 6-26 0-12z", c, w / s));
export const star = (x, y, r, c = "yel", w = 4.5, k = 0.48) =>
  P([...Array(10)].map((_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * k : r; return `${i ? "L" : "M"}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join("") + "z", c, w);
export const spark = (x, y, r, c = "#FFE98A") => N(`M${x} ${y - r}q${r * 0.15} ${r * 0.85} ${r} ${r}q${-r * 0.85} ${r * 0.15} ${-r} ${r}q${-r * 0.15} ${-r * 0.85} ${-r} ${-r}q${r * 0.85} ${-r * 0.15} ${r} ${-r}z`, c);
export const drop = (x, y, s = 1, c = "blue") => X(`translate(${x} ${y}) scale(${s})`, P("M0-14C5-5 10 0 10 7a10 10 0 0 1-20 0C-10 0-5-5 0-14z", c, 3.5 / s));

// Letras y números propios (trazos): caja de 20 × 30
const Q = {
  0: "M10 2q-8 0-8 13t8 13 8-13-8-13z", 1: "M4 8 11 2v26", 2: "M3 9q0-7 7-7 8 0 8 7 0 6-15 19h16", 3: "M3 5q4-3 8-3 7 0 7 6 0 6-8 6 9 0 9 7 0 7-9 7-5 0-8-3",
  4: "M14 28V2L2 20h17", 5: "M17 2H5L4 13q3-2 6-2 8 0 8 8 0 9-9 9-4 0-7-3", 6: "M15 3Q3 6 3 19q0 9 7.5 9t7.5-8-7.5-8Q4 12 3 19", 7: "M2 2h16Q9 14 8 28",
  8: "M10 14q-7 0-7-6t7-6 7 6-7 6q-8 0-8 7t8 7 8-7-8-7", 9: "M5 27Q17 24 17 11 17 2 9.5 2T2 10t7.5 8Q16 18 17 11", "?": "M3 8q0-6 7-6t7 7q0 5-7 8v4M10 28v.1", "!": "M10 2v17M10 28v.1",
  $: "M17 7q-2-4-7-4-7 0-7 6 0 5 7 6t7 6q0 6-7 6-6 0-8-4M10-1v32", "%": "M16 2 4 28M5 5a3 3 0 1 0 .1 0M15 20a3 3 0 1 0 .1 0", "#": "M7 3 5 27M15 3 13 27M2 10h17M1 20h17",
  A: "M2 28 10 2l8 26M5 19h10", B: "M3 15h8q7 0 7-6.500T11 2H3v26h8q8 0 8-6.500T11 15", C: "M18 7Q15 2 10 2 2 2 2 15t8 13q5 0 8-5", D: "M3 2v26q15 0 15-13T3 2z", E: "M16 2H4v26h12M4 15h10", F: "M16 2H4v26M4 15h10",
  I: "M10 2v26", K: "M4 2v26M17 2 4 17M9 12l9 16", N: "M3 28V2l14 26V2", O: "M10 2q-8 0-8 13t8 13 8-13-8-13z", P: "M4 28V2h7q7 0 7 8t-7 8H4", S: "M17 6q-2-4-7-4-7 0-7 6 0 5 7 7t7 7q0 6-7 6-6 0-8-4", T: "M2 2h16M10 2v26", V: "M2 2l8 26 8-26", W: "M0 2l5 26 5-18 5 18 5-26", X: "M3 2l14 26M17 2 3 28", Z: "M3 2h14L3 28h14",
};
export const txt = (s, x, y, k = 1, c = "#fff", w = 6, out = 0) => {
  const l = [...s], x0 = x - (l.length * 25 - 5) * k / 2;
  const one = (cc, ww) => l.map((q, i) => X(`translate(${x0 + i * 25 * k} ${y - 15 * k}) scale(${k})`, S(Q[q], cc, ww / k))).join("");
  return (out ? one(O, w + out) : "") + one(c, w);
};
export const tile = (c, ...s) => R(13, 13, 94, 94, 24, c) + H("M25 42q1-14 14-17", 5, 0.5) + s.join("");
export const num = (s, c = "blue") => tile(c, txt(s, 60, 61, [0, 1.7, 1.45, 1.05, 0.8][s.length], "#fff", [0, 10, 9, 7.5, 6][s.length], 6));
export const clock = (h, m, c = "red", face = "whi") => {
  const p = (a, r) => `${(60 + r * Math.sin(a)).toFixed(1)} ${(60 - r * Math.cos(a)).toFixed(1)}`, t = Math.PI / 30;
  return C(60, 60, 46, c) + C(60, 60, 35, face, 3.5) + [0, 15, 30, 45].map((x) => S(`M${p(x * t, 28)}L${p(x * t, 30)}`, O, 4.5)).join("") +
    S(`M60 60L${p((h * 5 + m / 12) * t, 16)}`, O, 7) + S(`M60 60L${p(m * t, 25)}`, "#E0244F", 5) + E(60, 60, 4.5, 4.5, O, 0);
};
export const cal = (c, ...s) => R(16, 22, 88, 84, 12, "whi") + P("M16 48V34q0-12 12-12h64q12 0 12 12v14z", c) + M(["M38 16v12", "M82 16v12"], "sil", 5, 7) + s.join("");
export const arrow = (rot, c) => tile(c, X(`rotate(${rot} 60 60)`, S("M34 60h50M64 38l22 22-22 22", O, 18), S("M34 60h50M64 38l22 22-22 22", "#fff", 10)));

// Caritas: e = ojos, m = boca
export const face = (e, m, ex = "", c = "yel*") => {
  const at = (fn) => fn(42) + fn(78);
  const eyes = { o: () => at((x) => eye(x, 54, 6)), "^": () => at((x) => S(`M${x - 8} 57q8-12 16 0`, O, 5)), u: () => at((x) => S(`M${x - 8} 53q8 9 16 0`, O, 5)), "-": () => at((x) => S(`M${x - 7} 55h14`, O, 5)),
    ">": () => S("M34 46l14 8-14 8M86 46l-14 8 14 8", O, 5), h: () => at((x) => heart(x, 53, 0.55, "#F0315F", 3)), b: () => at((x) => E(x, 55, 11, 13, O, 0) + E(x + 4, 49, 4.5, 4.5, "#fff", 0) + E(x - 4, 60, 2.5, 2.5, "#fff", 0)),
    s: () => P("M22 42h76q2 24-16 24-14 0-18-16h-8q-4 16-18 16-18 0-16-24z", "blk") + H("M32 50l8 8M74 50l8 8", 4, 0.5), t: () => at((x) => star(x, 53, 12, "#FF6A3D", 3)), w: () => at((x) => C(x, 53, 11, "#fff", 3.5) + E(x, 53, 4, 5, O, 0)), wink: () => eye(42, 54, 6) + S("M70 56q8-9 16 0", O, 5), up: () => at((x) => C(x, 53, 9.5, "#fff", 3) + E(x + 2, 49, 4.5, 4.500, O, 0)), n: () => "" }[e]();
  const mouth = { s: () => S("M44 74q16 15 32 0", O, 5), S: () => P("M38 70h44q-2 25-22 25T38 70z", "#8E1B3A", 4) + N("M48 88q12-9 24 0-5 6-12 6t-12-6z", "#FF7F92") + N("M42 72h36l-1 6H43z", "#fff"), f: () => S("M45 84q15-14 30 0", O, 5), "-": () => S("M48 78h24", O, 5), o: () => E(60, 80, 7, 9, "#8E1B3A", 4), w: () => S("M42 80q6-8 12 0t12 0 12 0", O, 5), O: () => E(60, 80, 12, 13, "#8E1B3A", 4) + N("M51 86q9-6 18 0-3 6-9 6t-9-6z", "#FF7F92"), t: () => S("M42 72q18 14 36 0", O, 5) + P("M60 79h15q3 16-7 16t-8-16z", "#FF7F92", 3.5), g: () => R(38, 70, 44, 17, 8, "#fff", 4) + S("M49 71v15M60 71v15M71 71v15M39 78.500h42", O, 2.5), n: () => "" }[m]();
  return C(60, 60, 47, c) + H("M24 46q5-14 18-20", 6, 0.6) + blush(28, 70) + blush(92, 70) + eyes + mouth + ex;
};

// Personas (de hombros arriba). sk = piel, h = color de pelo, hs = peinado, top = ropa, ex = algo encima, bk = detrás
export const who = ({ sk = "skin", h = "bro", hs = "short", top = "blue", ex = "", bk = "", m = "" } = {}) => {
  const cap = P("M33 52q-6-34 27-34t27 34q-5-13-15-17-14 5-26 1-10 4-13 16z", h);
  const back = { long: P("M31 50q-2-34 29-34t29 34v32q-6 8-16 6H47q-10 2-16-6z", h), bun: C(60, 14, 11, h), pony: P("M84 34q22-2 20 26-1 14-10 16-2-22-14-28z", h), curly: [[36, 40], [84, 40], [42, 26], [60, 19], [78, 26], [33, 56], [87, 56]].map(([x, y]) => C(x, y, 12, h)).join(""), tails: C(26, 52, 11, h) + C(94, 52, 11, h), afro: C(60, 40, 35, h) }[hs] || "";
  const front = hs === "bald" ? H("M44 34q5-6 12-7", 4, 0.6) : hs === "few" ? S("M52 27q2-9 9-10M61 26q1-7 7-8", O, 4) : hs === "side" ? P("M33 54q-3-10 2-16 3 6 3 14zM87 54q3-10-2-16-3 6-3 14z", h) : hs === "curly" || hs === "afro" ? P("M36 46q-2-22 24-22t24 22q-8-9-14-9-10 5-20 0-8 1-14 9z", h) : cap;
  return bk + back + P("M14 113q0-34 46-34t46 34z", top) + M(["M60 76v8"], sk, 14, 7) + E(33, 54, 5, 7, sk, 4) + E(87, 54, 5, 7, sk, 4) + E(60, 52, 26, 27, sk + "*") + front + eye(50, 55, 3.8) + eye(70, 55, 3.8) + (m || smile(60, 64, 6)) + blush(42, 64) + blush(78, 64) + ex;
};
export const kid = (o) => X("translate(-3 -1) scale(1.05)", who(o));
export const duo = (a, b, s = 0.62) => X("translate(-6 6) scale(.78)", who(a)) + X(`translate(${116 - 120 * s} ${112 - 113 * s}) scale(${s})`, who(b));
export const trio = (a, b, c) => X("translate(-9 0) scale(.65)", who(a)) + X("translate(51 0) scale(.65)", who(b)) + X("translate(28 47) scale(.54)", who(c));

// Cuerpo completo: líneas para brazos y piernas. t = tronco, hd = [x, y] cabeza
export const fig = ({ hd = [60, 22], t = "M60 48v22", legs = [], arms = [], top = "jade", pants = "navy", sk = "skin", h = "bro", ex = "", bk = "", tw = 24 }) => {
  const [x, y] = hd;
  return bk + M(legs, pants, 11, 8) + M([[t, tw]], top, tw, 8) + M(arms, sk, 8, 8) + C(x, y, 15, sk + "*", 4) + P(`M${x - 16} ${y}q-1-18 16-18t16 18q-6-8-12-9-12 5-20 9z`, h, 3.5) + eye(x - 5, y + 3, 2.4) + eye(x + 5, y + 3, 2.4) + ex;
};
// Mano: dedos (trazos) + palma [d, grosor], con un solo contorno
export const hand = (ds, ex = "", c = "skin", w = 12) => M(ds, c, w, 8.5) + ex;

export const OPEN = ["M39 72V40", "M52 66V24", "M65 66V22", "M78 70V32", "M84 90q12-8 18-22", ["M60 80v8", 40]]; // dedos de la mano abierta

export const draw = (fn) => {
  defs = ""; n = 0;
  const body = fn();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><defs>${defs}</defs>${body}</svg>`;
};
