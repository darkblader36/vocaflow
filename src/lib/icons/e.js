// Dibujos hechos a partir de la PALABRA (no del emoji que tenía): cada uno debe entenderse solo.
// Acciones: siempre alguien haciéndola. Parentescos y comparaciones: lo que se nombra va a color y lo demás apagado.
// Sin letras en inglés (la app enseña varios idiomas).
import { O, P, N, S, C, E, R, M, X, H, eye, blush, smile, cute, heart, star, spark, drop, txt, tile, clock, cal, face, who, fig, hand, OPEN } from "./kit";
import { EMOJI as A } from "./a";
import { EMOJI as B, WORD as WB } from "./b";
import { EMOJI as Cc } from "./c";
import { EMOJI as D } from "./d";

const at = (x, y, s, art, rot = 0) => X(`translate(${x} ${y}) scale(${s})${rot ? ` rotate(${rot} 60 60)` : ""}`, art); // dibujo completo, más chico
const dim = (...s) => `<g opacity=".34">${s.join("")}</g>`; // lo que acompaña, apagado
const line = (d, c = "#FFD75E", w = 6) => S(d, O, w + 8) + S(d, c, w); // flechas y rayitas
const badge = (ok, x = 92, y = 90, s = 1) => X(`translate(${x} ${y}) scale(${s})`, C(0, 0, 21, ok ? "gre" : "red") + (ok ? S("M-9 1l6 7L10-7", "#fff", 7) : S("M-7-7L7 7M7-7-7 7", "#fff", 7)));
const ask = (x, y, s = 1, c = "#FFD75E") => txt("?", x, y, s, c, 9 * s, 8);
const bulb = (x, y, s) => at(x, y, s, B["💡"]());
const cloudTalk = (...s) => P("M52 60q-16 0-16-15 0-13 13-15 4-18 26-18 14 0 20 11 18-1 18 17 0 20-20 20z", "whi") + s.join("");
const door = (open) => R(20, 6, 80, 104, 5, "wood") + (open ? R(30, 15, 60, 95, 2, "yel", 4) + P("M30 15 62 26v88L30 110z", "jade") + C(54, 70, 4, "gold", 3) : R(30, 15, 60, 95, 2, "jade", 4) + R(40, 26, 40, 28, 3, "none", 3.5) + R(40, 66, 40, 32, 3, "none", 3.5) + C(81, 62, 4.5, "gold", 3));
const chair = () => M(["M24 32v72", "M26 70h38", "M62 72v32"], "wood", 8);
const tag = (s, c, k) => X("rotate(-14 60 60)", P("M6 60 34 24h70q10 0 10 10v52q0 10-10 10H34z", c), C(30, 60, 7, "#2B1838", 3), txt(s, 74, 60, k, "#fff", 8 * k, 6));
const baby = () => who({ hs: "few", top: "sky", m: C(60, 67, 8, "pink", 3.5) + C(60, 67, 3, "#fff", 0) });
const him = { h: "dark", top: "blue" }, her = { hs: "long", h: "ora", top: "pink" }, boy = { h: "bro", top: "gre" }, girl = { hs: "tails", h: "ora", top: "red" };
const pair = (back, front, s = 0.72) => at(-8, 4, 0.72, dim(who(back))) + at(112 - 116 * s + 4, 112 - 113 * s, s, who(front));
const grow = (n, c) => [0, 1, 2].map((i) => [...Array(n[i])].map((_, k) => E(24 + i * 26, 100 - k * 11, 13, 7, c, 4)).join("")).join("");
const apple = (x, y, s, off) => { const a = at(x, y, s, A["🍎"]()); return off ? dim(a) : a; };

const boyFace = () => who({ h: "ora", top: "yel", ex: P("M32 40q0-26 28-26t28 26z", "blue") + P("M32 40h60q12 0 14 8-30-6-74 0z", "blue", 4) + C(60, 14, 4, "red", 3) + S("M48 62h.1M44 60h.1M72 62h.1M76 60h.1", "#C9762E", 2.5) });
const girlFace = () => who({ hs: "tails", h: "dark", top: "pink", ex: X("translate(0 -2)", P("M60 22 44 12v20zM60 22l16-10v20z", "red", 3.500) + C(60, 22, 4.500, "yel", 3)) });

export const WORD = {
  // Saludos
  yes: () => C(60, 60, 48, "gre*") + S("M36 62l17 17 32-37", O, 21) + S("M36 62l17 17 32-37", "#fff", 12),
  no: () => C(60, 60, 48, "red*") + S("M42 42l36 36M78 42 42 78", O, 21) + S("M42 42l36 36M78 42 42 78", "#fff", 12),
  goodbye: () => at(-6, 8, 0.92, who({ h: "ora", hs: "long", top: "jade", bk: M(["M98 104 106 48"], "skin", 13) })) + at(66, -2, 0.5, hand(OPEN), 16) + S("M66 18q2-9 9-14M116 58q4-4 4-10", "#6CC4FF", 4.5),
  bye: () => at(-4, 14, 0.86, face("wink", "s")) + at(62, 44, 0.6, hand(OPEN), 14) + S("M66 56q2-8 8-12M114 100q5-4 6-11", "#6CC4FF", 4.5),
  hi: () => at(-2, 26, 0.76, face("o", "S")) + P("M68 6h36q10 0 10 10v18q0 10-10 10H88L76 56V44h-8q-10 0-10-10V16q0-10 10-10z", "whi", 4) + E(76, 20, 3.500, 4.5, O, 0) + E(96, 20, 3.5, 4.5, O, 0) + S("M77 30q9 7 18 0", O, 3.5),
  welcome: () => at(28, -2, 0.74, door(true)) + at(-4, 34, 0.74, who({ h: "bro", top: "red", bk: M(["M26 104 0 66", "M94 104l26-38"], "skin", 12) })) + R(14, 108, 92, 9, 4, "ora", 3.5),
  sure: () => at(2, 0, 0.92, face("^", "S")) + badge(1), fine: () => at(2, 0, 0.9, face("^", "s")) + at(56, 56, 0.54, A["👍"]()),
  name: () => R(8, 26, 104, 76, 12, "whi") + P("M8 54V38q0-12 12-12h80q12 0 12 12v16z", "red") + S("M34 40h52", "#fff", 7) + S("M26 80q8-18 14-2t14 0 12 0 12-2 16-2", "#2B5FA8", 6) + R(48, 10, 24, 20, 5, "sil", 4),
  how: () => at(-4, 34, 0.7, D["⚙️"]()) + ask(84, 44, 2), what: () => at(-2, 36, 0.68, B["📦"]()) + ask(86, 42, 2, "#8FD8FF"), where: () => at(-10, 20, 0.84, Cc["📍"]()) + ask(92, 44, 1.8),
  who: () => at(-8, 18, 0.88, P("M14 113q0-34 46-34t46 34z", "dark") + C(60, 50, 30, "dark")) + ask(46, 62, 1, "#fff") + ask(98, 36, 1.5), when: () => at(-8, 22, 0.8, clock(3, 0, "jade")) + ask(94, 38, 1.8, "#FF8FB3"),
  why: () => at(-10, 20, 0.86, who({ h: "bro", top: "pur", m: S("M53 66h14", O, 3.5), ex: hand([["M88 108 80 84", 13], "M78 82 72 72"], "", "skin", 9) })) + ask(96, 38, 1.8, "#FF8A3D"),
  here: () => E(60, 98, 46, 14, "none", 4) + `<ellipse cx="60" cy="98" rx="46" ry="14" fill="#6CC4FF" opacity=".35"/>` + E(60, 98, 24, 7, "#6CC4FF", 3.5) + at(10, -4, 0.84, P("M60 118Q20 72 20 46a40 40 0 0 1 80 0q0 26-40 72z", "red*") + C(60, 46, 16, "whi", 4)),
  there: () => at(62, -4, 0.5, P("M60 118Q20 72 20 46a40 40 0 0 1 80 0q0 26-40 72z", "red*") + C(60, 46, 16, "whi", 6)) + at(-4, 48, 0.62, A["👉"](), -28) + S("M70 74h.1M80 66h.1", "#FFD75E", 6),
  help: () => C(60, 60, 34, "none", 38) + S("M60 26a34 34 0 1 0 .1 0", "#F4F7FC", 26) + [0, 90, 180, 270].map((a) => X(`rotate(${a} 60 60)`, S("M52 27a34 34 0 0 1 16 0", "#E8455A", 26).replace('stroke-linecap="round"', 'stroke-linecap="butt"'))).join("") + H("M24 48q4-10 11-15", 4, 0.9),
  also: () => apple(-10, 20, 0.6) + apple(58, 20, 0.6) + S("M60 48v24M48 60h24", O, 16) + S("M60 48v24M48 60h24", "#FFD75E", 8),
  again: () => line("M94 60a36 36 0 1 1-12-27", "#5CC25A", 11) + P("M96 10v34H64z", "gre") + star(56, 62, 14, "yel", 3.5),
  // Familia
  mother: () => who({ hs: "long", h: "bro", top: "pink" }) + at(56, 62, 0.46, baby()), father: () => who({ h: "dark", top: "navy", ex: S("M50 60q5-4 10 0 5-4 10 0", "#35274A", 5) }) + at(56, 62, 0.46, baby()), baby,
  brother: () => pair(girl, boy, 0.82), sister: () => pair(boy, girl, 0.82), nephew: () => pair({ h: "bro", top: "gre" }, { h: "red", top: "blue" }, 0.7), niece: () => pair({ h: "bro", top: "gre" }, { h: "yel", hs: "long", top: "pink" }, 0.7),
  husband: () => pair({ hs: "long", h: "ora", top: "whi" }, { h: "dark", top: "blk", ex: P("M60 90 46 82v16zM60 90l14-8v16z", "red", 3.500) }, 0.82) + at(0, -2, 0.36, Cc["💍"]()),
  wife: () => pair({ h: "dark", top: "blk" }, { hs: "long", h: "ora", top: "whi", ex: [46, 60, 74].map((x) => E(x, 24, 6, 6, "pink", 3)).join("") }, 0.82) + at(0, -2, 0.36, Cc["💍"]()),
  boyfriend: () => pair(her, him, 0.82) + heart(24, 16, 0.5), girlfriend: () => pair(him, her, 0.82) + heart(24, 16, 0.5),
  friend: () => at(-10, 22, 0.76, who({ h: "dark", top: "blue" })) + at(39, 22, 0.76, who({ h: "ora", hs: "curly", top: "jade" })) + M(["M28 104q32-14 64 0"], "skin", 8, 7) + heart(60, 14, 0.5, "yel", 4),
  cousin: () => at(-10, 0, 0.55, dim(who({ h: "bro", top: "blue" }))) + at(62, 0, 0.55, dim(who({ hs: "long", h: "dark", top: "pur" }))) + at(-6, 44, 0.62, who(boy)) + at(50, 44, 0.62, who(girl)) + S("M58 88h8", "#FFD75E", 5),
  neighbor: () => at(50, -4, 0.62, WHouse("blue", "sky")) + at(-6, -4, 0.62, dim(WHouse("red", "cre"))) + at(46, 46, 0.6, who({ h: "yel", top: "jade", bk: M(["M22 104V54"], "skin", 13) })) + [0, 14, 28, 42].map((x) => P(`M${x + 4} 112V82l6-7 6 7v30z`, "wood", 3.5)).join(""),
  people: () => at(26, -6, 0.58, who({ h: "yel", hs: "bun", top: "red" })) + at(-8, 32, 0.68, who({ h: "blk", sk: "tan", top: "ora" })) + at(46, 32, 0.68, who({ h: "bro", hs: "long", top: "jade" })),
  man: () => who({ h: "dark", sk: "tan", top: "ora", ex: S("M50 61q5-3 10 0 5-3 10 0", "#35274A", 4) + P("M46 84l14 12 14-12 4 12-10 6-8-7-8 7-10-6z", "whi", 3.5) }), woman: () => who({ hs: "long", h: "red", top: "jade", m: P("M52 64q8 8 16 0-8-4-16 0z", "red", 2.5), ex: C(33, 64, 3.5, "gold", 2.5) + C(87, 64, 3.5, "gold", 2.5) + S("M44 86q16 14 32 0", "#FFE27A", 4) }),
  boy: () => at(14, 28, 0.78, boyFace()), girl: () => at(14, 28, 0.78, girlFace()), child: () => at(-6, 36, 0.62, boyFace()) + at(52, 36, 0.62, girlFace()) + at(40, 0, 0.34, D["⚽"]()),
  parents: () => at(-10, 2, 0.74, who(him)) + at(42, 2, 0.74, who(her)) + at(32, 54, 0.48, baby()),
  uncle: () => at(-6, -4, 0.62, dim(who({ h: "bro", hs: "long", top: "pink" }))) + at(38, 24, 0.78, who({ h: "bro", top: "gre", ex: S("M50 60q5-4 10 0 5-4 10 0", "#5B3219", 5) })) + dim(at(-4, 68, 0.42, who(boy))), aunt: () => at(-6, -4, 0.62, dim(who({ h: "bro", top: "blue" }))) + at(38, 24, 0.78, who({ h: "yel", hs: "bun", top: "red" })) + dim(at(-4, 68, 0.42, who(boy))),
  // Casa y comida
  kitchen: () => R(6, 10, 108, 98, 10, "cre") + P("M6 90h108v8q0 10-10 10H16q-10 0-10-10z", "wood", 4) + R(14, 28, 30, 66, 4, "sky", 4) + S("M14 52h30M20 38v7M20 60v12", O, 3.5) + R(50, 60, 56, 34, 3, "jade", 4) + R(47, 54, 62, 9, 3, "whi", 4) + S("M78 64v28M72 76h.1M84 76h.1", O, 4) + R(50, 18, 24, 18, 2, "jade", 3.5) + P("M86 18h20l4 16H82z", "sil", 3.5) + P("M84 44h24v6q0 4-4 4H88q-4 0-4-4z", "red", 3.5) + S("M92 40c-3-4 3-5 0-9M101 40c-3-4 3-5 0-9", "#A9B6CC", 3),
  roof: () => dim(P("M22 58h76v50H22z", "cre") + R(50, 76, 20, 32, 2, "bro")) + R(80, 14, 14, 30, 2, "ora") + P("M60 8 6 62h108z", "red") + S("M42 30q6 7 12 0 6 7 12 0 6 7 12 0M28 46q6 7 12 0 6 7 13 0 6 7 13 0 6 7 13 0 6 7 13 0", "#8E1B3A", 3.500),
  afternoon: () => R(8, 8, 104, 104, 20, "sky") + C(76, 46, 19, "yel*", 4) + S("M76 18v-3M96 26l3-3M104 46h3M56 26l-3-3M48 46h-3", "#FFF3B0", 5) + N("M10 84q26-24 52-8 26-16 48 4v14q0 16-16 16H26q-16 0-16-16z", "gre") + S("M10 84q26-24 52-8 26-16 48 4", O, 4) + E(32, 34, 14, 8, "whi", 0) + R(8, 8, 104, 104, 20, "none"),
  room: () => R(6, 12, 108, 96, 10, "sky") + P("M6 82h108v16q0 10-10 10H16q-10 0-10-10z", "wood", 4) + R(16, 24, 32, 30, 3, "whi", 4) + S("M32 24v30M16 39h32", O, 3) + at(48, 44, 0.54, B["🛋️"]()) + at(12, 54, 0.46, B["🪔"]()),
  garden: () => N("M6 86h108v18q0 6-6 6H12q-6 0-6-6z", "gre") + [10, 32, 54, 76, 98].map((x) => P(`M${x - 4} 84V44l8-9 8 9v40z`, "whi", 3.5)).join("") + M(["M4 62h112"], "whi", 5, 6) + S("M6 86h108", O, 4) + at(-2, 46, 0.5, B["🌷"]()) + at(32, 52, 0.48, B["🌷"]()) + at(64, 46, 0.5, B["🌷"]()) + C(98, 16, 11, "yel*", 4),
  food: () => at(-6, 32, 0.74, P("M14 54q0-34 46-34t46 34z", "ora") + S("M36 36l4 3M58 30h4M80 38l4-3", "#FFF6DF", 4) + P("M10 56h100q-4 14-14 6-8 12-18 0-10 14-18 0-10 14-18 0-8 12-18 0-10 8-14-6z", "gre", 4) + R(12, 66, 96, 13, 6, "bro") + P("M12 82h96q0 20-18 20H30q-18 0-18-20z", "ora")) + at(56, 40, 0.58, A["🥤"]()) + at(26, -8, 0.46, A["🍎"]()),
  dinner: () => at(-2, 16, 0.98, E(60, 84, 54, 16, "whi") + P("M18 80q0-44 42-44t42 44z", "sil*") + C(60, 32, 7, "gold", 4) + H("M32 66q4-14 16-19", 6, 0.9)) + at(74, -8, 0.42, B["🌙"]()),
  sugar: () => P("M16 62h88q0 44-44 44T16 62z", "blue") + [[26, 38, -8], [50, 30, 10], [72, 38, -4], [38, 52, 4], [62, 54, -6]].map(([x, y, r]) => X(`rotate(${r} ${x + 10} ${y + 10})`, R(x, y, 22, 22, 4, "whi", 4) + S(`M${x + 7} ${y + 8}h.1M${x + 14} ${y + 13}h.1`, "#A9B6CC", 3))).join("") + P("M12 62h96v8H12z", "sky", 4) + H("M26 80q4 12 12 16", 5, 0.5),
  tea: () => WB.cup() + S("M36 40q-10 12-12 24", "#fff", 3) + R(14, 62, 18, 20, 3, "yel", 3.5) + heart(23, 72, 0.22, "gre", 0.1) + E(54, 40, 32, 7, "#C9762E", 4) + S("M44 28c-6-7 5-10 0-18M64 28c-6-7 5-10 0-18", "#EAF6FF", 5, 0.85),
  vegetables: () => at(-8, 2, 0.64, A["🥦"]()) + at(52, -2, 0.62, A["🥕"]()) + at(38, 14, 0.52, A["🍅"]()) + P("M8 62h104l-12 42q-1 6-8 6H28q-7 0-8-6z", "wood") + S("M12 76h96M16 90h88M36 64l5 44M60 64v44M84 64l-5 44", O, 3, 0.6),
  oil: () => P("M46 8h22v22q20 10 20 32v40q0 8-8 8H34q-8 0-8-8V62q0-22 20-32z", "#E4F4D0") + N("M29 62q14 6 28 0t28 0v40q0 5-5 5H34q-5 0-5-5z", "yel") + R(43, 4, 28, 13, 4, "gre", 4) + at(32, 60, 0.42, A["🫒"]()) + H("M36 50q3-8 9-12", 5, 0.8),
  pepper: () => P("M40 34h40l10 62q1 12-10 12H40q-11 0-10-12z", "blk") + P("M38 36q0-28 22-28t22 28z", "sil") + S("M52 22v.1M60 18v.1M68 22v.1M60 28v.1", O, 4.5) + P("M44 56h32l4 28H40z", "whi", 3.5) + S("M52 66h.1M62 74h.1M70 64h.1M52 77h.1M70 78h.1", O, 7) + S("M12 100h.1M20 108h.1M100 104h.1M108 96h.1M8 88h.1", "#8A7AA0", 6),
  stairs: () => P("M8 108V86h26V64h26V42h26V20h26v88z", "wood") + S("M8 86h26M34 64h26M60 42h26M86 20h26", "#FFE9C4", 5) + line("M20 58 62 16M44 14h20v20", "#6CC4FF", 6),
  sink: () => S("M60 56V30q0-14 14-14t14 14", O, 16) + S("M60 56V30q0-14 14-14t14 14", "#C5D0E0", 8) + M(["M34 50V38M28 38h12"], "red", 5, 6) + drop(88, 48, 0.8) + P("M6 58h108l-8 18q-4 10-16 10H30q-12 0-16-10z", "whi") + P("M46 86h28v24H46z", "whi") + E(60, 62, 40, 5, "sky", 3),
  fork: () => X("rotate(24 60 60)", M(["M60 58v52"], "sil", 10) + P("M38 6v32q0 24 22 24t22-24V6h-6v28h-9V6H53v28h-9V6z", "sil"), H("M57 74v28", 4, 0.9)),
  dark: () => R(8, 8, 104, 104, 22, "#120A1E") + [[38, 50], [74, 50]].map(([x, y]) => E(x, y, 10, 12, "#FFE27A", 0) + E(x + 1, y + 1, 4, 8, "#120A1E", 0)).join("") + `<path d="M8 112h104V92Q84 76 60 90T8 88z" fill="#1F1430"/>` + S("M88 26v.1M22 24v.1", "#5E4E78", 5) + R(8, 8, 104, 104, 22, "none"),
  pink: () => C(60, 60, 47, "pink*") + H("M26 54q3-18 20-25M24 68v.1", 7, 0.7), gray: () => C(60, 60, 47, "gray*") + H("M26 54q3-18 20-25M24 68v.1", 7, 0.8),
  // Números y tiempo
  number: () => at(-6, 18, 0.58, B["1️⃣"]()) + at(56, 18, 0.58, B["3️⃣"]()) + at(25, 42, 0.62, B["2️⃣"]()),
  all: () => [0, 1, 2].map((y) => [0, 1, 2].map((x) => C(26 + x * 34, 26 + y * 34, 13, "gre", 4) + S(`M${20 + x * 34} ${27 + y * 34}l4 5 8-10`, "#fff", 4)).join("")).join(""),
  more: () => grow([1, 3, 6], "gold") + S("M100 14v28M86 28h28", O, 17) + S("M100 14v28M86 28h28", "#5CC25A", 9), less: () => grow([6, 3, 1], "gold") + S("M84 28h28", O, 17) + S("M84 28h28", "#F0455E", 9),
  dot: () => C(60, 60, 26, "red*") + H("M46 54q2-8 9-10"),
  tomorrow: () => cal("jade", line("M40 78h34M62 64l14 14-14 14", "#3FC9A5", 6)), yesterday: () => cal("ora", line("M80 78H46M58 64 44 78l14 14", "#FFB24D", 6)),
  month: () => cal("blue", [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => E(28 + c * 12.8, 58 + r * 12.5, 4, 4, "#3F8FE0", 0)).join("")).join("")),
  year: () => [0, 1, 2].map((y) => [0, 1, 2, 3].map((x) => R(7 + x * 27, 14 + y * 33, 24, 27, 5, "whi", 3.5) + P(`M${7 + x * 27} ${23 + y * 33}v-4q0-5 5-5h14q5 0 5 5v4z`, ["blue", "blue", "gre", "gre", "gre", "yel", "yel", "yel", "ora", "ora", "ora", "blue"][y * 4 + x], 3.5) + S(`M${14 + x * 27} ${32 + y * 33}h10`, "#A9B6CC", 3)).join("")).join(""),
  now: () => at(-6, 12, 0.88, clock(12, 0, "red")) + at(58, 40, 0.62, B["⚡"]()),
  noon: () => [...Array(12)].map((_, i) => X(`rotate(${i * 30} 60 60)`, P("M51 18 60 2l9 16z", "yel", 4))).join("") + at(15, 15, 0.75, clock(12, 0, "yel")),
  late: () => at(-8, 14, 0.7, D["⏰"]()) + at(46, 40, 0.64, face("w", "w", drop(20, 24, 1.1) + drop(102, 24, 1.1))),
  always: () => line("M60 74C48 52 20 52 20 74s28 22 40 0 40-22 40 0-28 22-40 0z", "#9B7BF0", 9) + at(34, -8, 0.44, clock(10, 10, "yel")),
  never: () => at(10, 10, 0.84, clock(9, 0, "gray")) + S("M22 22l76 76M98 22 22 98", O, 20) + S("M22 22l76 76M98 22 22 98", "#F0455E", 11),
  // Cuerpo y salud
  head: () => dim(P("M14 113q0-34 46-34t46 34z", "blue") + M(["M60 76v8"], "skin", 14, 7)) + at(-8, -8, 1.12, E(33, 54, 5, 7, "skin", 4) + E(87, 54, 5, 7, "skin", 4) + E(60, 52, 26, 27, "skin*") + P("M33 52q-6-34 27-34t27 34q-5-13-15-17-14 5-26 1-10 4-13 16z", "bro") + eye(50, 55, 3.800) + eye(70, 55, 3.8) + smile(60, 64, 6)),
  hair: () => dim(P("M14 113q0-34 46-34t46 34z", "blue") + M(["M60 76v8"], "skin", 14, 7) + E(60, 52, 26, 27, "skin*") + eye(50, 57, 3.8) + eye(70, 57, 3.8) + smile(60, 66, 6)) + P("M60 6Q18 6 18 52q0 30-12 48 18 6 32-6-6-28 2-50 16 0 28-16 6 14 16 18 6 24-2 48 14 12 32 6-12-18-12-48Q102 6 60 6z", "ora") + S("M60 8q-6 12-22 22M28 60q0 18-6 32M92 60q0 18 6 32", "#B0521A", 3.5) + H("M30 38q4-14 16-20", 6, 0.6) + spark(18, 20, 10) + spark(106, 24, 12),
  body: () => fig({ tw: 15, t: "M53 48v26M67 48v26", top: "skin", legs: ["M53 86v22", "M67 86v22"], pants: "skin", arms: ["M44 48 26 70", "M76 48l18 22"], ex: P("M42 72h36l2 18H63l-3-6-3 6H40z", "blue", 4) }),
  skin: () => X("rotate(-30 60 70)", M(["M-6 78h132"], "skin", 40)) + at(28, 2, 0.8, M(["M80 80l24 24"], "ora", 12) + C(50, 50, 38, "sil") + C(50, 50, 28, "tan", 3.5) + S("M38 40v8M52 34v8M64 46v8M42 58v8M58 60v8", "#7C4A2C", 3.5) + H("M32 46q2-8 8-12", 4, 0.8)),
  healthy: () => at(-6, 8, 0.92, who({ h: "bro", top: "gre", bk: M(["M22 104 6 74 20 56"], "skin", 13) })) + heart(92, 36, 0.85, "red") + S("M74 38h9l5-9 7 16 5-7h9", "#fff", 4), cough: () => at(-6, 4, 0.9, face(">", "o")) + hand([["M92 112 66 88", 17], "M60 84h8"], "", "yel", 13) + S("M92 60l10-8M96 74h12M92 88l10 6", "#8BE86B", 6),
  pain: () => face(">", "f", at(64, -6, 0.5, D["💢"]()) + P("M20 90l26-14 8 14-26 14z", "cre", 3.500) + S("M34 88h.1M40 92h.1", "#C98A55", 4)),
  finger: () => dim(hand(["M66 66V34", "M79 72V42", "M36 82Q26 74 22 64", ["M58 84v8", 42]])) + M(["M50 74V18"], "skin", 13, 8) + S("M46 40h8", O, 3) + R(45.500, 12, 9, 11, 4, "pink", 2.5),
  // Ropa
  wallet: () => X("rotate(-8 60 30)", R(24, 18, 72, 40, 5, "gre", 4), C(60, 36, 9, "whi", 3)) + R(8, 38, 104, 68, 11, "bro") + S("M16 48h88", "#FFE9C4", 3) + P("M74 60h38v26H74q-12 0-12-13t12-13z", "ora") + C(78, 73, 5, "gold", 3.5),
  earrings: () => at(-2, -10, 0.94, Cc["👂"]()) + C(42, 88, 6, "gold", 3.500) + P("M42 92q16 14 0 24-16-10 0-24z", "red", 4) + spark(98, 92, 11) + spark(22, 100, 8),
  // Verbos
  go: () => at(-16, 10, 0.88, Cc["🚶"]()) + line("M72 60h38M94 42l18 18-18 18", "#5CC25A", 8),
  come: () => at(32, 4, 0.96, fig({ tw: 14, t: "M54 48v26M66 48v26", top: "ora", legs: ["M54 82v28", "M66 82v28"], arms: ["M76 48l10 26", "M44 50 26 40 34 18"] })) + line("M8 72h38M30 56l18 16-18 16", "#FFD75E", 7),
  look: () => who({ h: "bro", top: "blue", ex: M(["M90 108 84 74"], "skin", 13) + R(34, 42, 22, 26, 7, "dark") + R(64, 42, 22, 26, 7, "dark") + R(52, 48, 16, 11, 3, "dark", 3.5) + C(45, 55, 8, "sky", 3) + C(75, 55, 8, "sky", 3) + hand(["M88 70h-6", "M88 78h-8"], "", "skin", 8), m: S("M54 74q6 4 12 0", O, 3) }),
  have: () => who({ h: "ora", hs: "long", top: "blue", ex: at(35, 66, 0.42, Cc["🎁"]()) + M(["M20 110q4-24 20-20", "M100 110q-4-24-20-20"], "skin", 10, 7) }),
  want: () => at(-8, 34, 0.74, face("up", "s")) + at(24, -12, 0.84, cloudTalk()) + at(64, 0, 0.32, Cc["🎁"]()) + C(56, 46, 4.5, "whi", 3.5),
  need: () => at(-4, -4, 1.08, R(12, 12, 96, 96, 12, "blue") + S("M60 12v24M60 84v24M12 60h24M84 60h24", O, 4) + P("M44 36h12q-4-12 6-12t6 12h12v14q14-4 14 8t-14 8v14H66q4-12-6-12t-4 12H40V66q12 4 12-6t-12-6V36z", "#0C1A28", 4)) + txt("!", 60, 57, 0.8, "#FFD75E", 7, 0),
  like: () => at(-4, 18, 0.86, A["👍"]()) + heart(88, 28, 0.85), do: () => B_list() + at(58, 42, 0.62, Cc["✏️"](), 90),
  make: () => R(8, 78, 104, 13, 4, "wood") + M(["M22 92v16", "M98 92v16"], "wood", 8, 7) + at(6, 30, 0.44, B["🏠"]()) + at(52, 6, 0.62, D["🔨"](), -30) + S("M46 26l-4-10M58 24l3-10", "#FFD75E", 5),
  give: () => at(24, -6, 0.62, Cc["🎁"]()) + M([["M4 104 40 84", 22]], "blue", 22) + M(["M40 84 98 74", "M46 90l54-4", "M46 94 92 96", "M44 78q12-8 22-6"], "skin", 11) + line("M100 44h12M106 36l8 8-8 8", "#FFD75E", 4),
  take: () => at(8, 34, 0.76, A["🍎"]()) + M([["M112 2 92 26", 22]], "blue", 22) + M(["M90 28Q60 24 28 50", "M92 34Q100 60 86 76", "M88 34Q70 44 62 60", "M88 32Q50 34 42 60"], "skin", 11),
  open: () => door(true) + S("M72 36l12-6M72 52h14M72 68l12 6", "#fff", 4), close: () => door(false) + at(62, 52, 0.54, Cc["🔒"]()),
  sit: () => at(-4, 0, 1, chair()) + fig({ hd: [48, 24], t: "M46 50v16", tw: 22, top: "pur", legs: ["M48 74h30v32"], arms: ["M50 52 70 64"] }), stand: () => fig({ tw: 14, t: "M54 48v26M66 48v26", top: "blue", legs: ["M54 82v26", "M66 82v26"], arms: ["M44 48l-6 28", "M76 48l6 28"] }) + dim(at(-14, 24, 0.72, chair())) + line("M102 96V40M90 54l12-14 12 14", "#FFD75E", 6),
  buy: () => at(-6, 0, 0.92, D["🛒"]()) + C(92, 28, 22, "gold*") + txt("$", 92, 28, 0.9, O, 6), cook: () => who({ h: "bro", top: "whi", ex: P("M38 30q-18-12 2-22 8-10 20-5 12-5 20 5 20 10 2 22v8H38z", "whi") + S("M39 32h42", O, 3) }) + at(52, 58, 0.54, A["🍳"]()),
  play: () => fig({ hd: [44, 20], t: "M44 44 48 60", tw: 20, top: "red", h: "ora", legs: ["M46 68 36 106", "M52 68 74 82"], arms: ["M36 44 16 34", "M54 44 74 32"] }) + at(74, 66, 0.42, D["⚽"]()) + S("M108 56l8-6M112 68h8", "#6CC4FF", 4.500),
  know: () => at(-6, 18, 0.86, who({ h: "dark", top: "pur", bk: M(["M98 104V62"], "skin", 13) + M(["M98 60V36"], "skin", 8) })) + bulb(26, -14, 0.36) + badge(1, 22, 92, 0.8),
  think: () => at(-10, 26, 0.8, who({ h: "bro", top: "jade", m: S("M54 66h10", O, 3.5), ex: hand([["M88 108 78 84", 13], "M76 82 70 72"], "", "skin", 9) })) + at(26, -10, 0.84, cloudTalk(S("M60 40h.1M75 40h.1M90 40h.1", O, 9))) + C(70, 52, 4.5, "whi", 3.5),
  understand: () => at(-4, 26, 0.8, face("b", "S")) + bulb(56, -12, 0.58),
  say: () => at(-8, 28, 0.78, face("o", "O")) + P("M62 4h42q10 0 10 10v26q0 10-10 10H84L70 62V50h-8q-10 0-10-10V14q0-10 10-10z", "blue", 4) + S("M66 20h34M66 34h22", "#fff", 6),
  tell: () => at(-8, 42, 0.62, who({ h: "ora", hs: "long", top: "red", m: E(66, 66, 6, 7, "#8E1B3A", 3) })) + at(56, 42, 0.62, who({ h: "dark", top: "blue" })) + P("M22 2h76q9 0 9 9v22q0 9-9 9H58L42 52V42H22q-9 0-9-9V11q0-9 9-9z", "whi", 4) + S("M28 16h62M28 28h42", "#3577C8", 5),
  ask: () => at(-10, 26, 0.8, who({ h: "dark", hs: "pony", top: "red", m: E(60, 66, 5, 6, "#8E1B3A", 3) })) + P("M66 2h36q10 0 10 10v34q0 10-10 10H88L74 68V56h-8q-10 0-10-10V12q0-10 10-10z", "yel", 4) + txt("?", 84, 29, 1.15, O, 8),
  answer: () => P("M14 6h40q10 0 10 10v28q0 10-10 10H32L18 66V54h-4Q4 54 4 44V16Q4 6 14 6z", "yel", 4) + txt("?", 34, 30, 1, O, 7) + P("M58 46h46q11 0 11 11v32q0 11-11 11h-4v14L84 100H58q-11 0-11-11V57q0-11 11-11z", "gre", 4) + S("M66 73l11 11 20-23", "#fff", 9),
  wait: () => at(-6, 20, 0.86, who({ h: "bro", top: "ora", m: S("M54 66h12", O, 3.5) })) + at(60, 6, 0.54, B["⏳"]()) , find: () => at(20, -4, 0.7, B["🔑"]()) + at(-4, 28, 0.78, X("translate(120 0) scale(-1 1)", M(["M80 80l24 24"], "ora", 12)) + C(70, 50, 38, "none", 13) + S("M70 12a38 38 0 1 0 .1 0", "#C5D0E0", 6)) + spark(100, 84, 11) + spark(22, 18, 9),
  lose: () => at(-8, 34, 0.74, face("o", "f")) + `<g opacity=".5">${at(56, 0, 0.5, B["🔑"]())}</g>` + S("M64 10q22-16 42 4M112 22q8 22-10 34M88 62q-20 0-26-14", "#C5D0E0", 3.5).replace("/>", ' stroke-dasharray="7 8"/>') + ask(102, 88, 0.9),
  start: () => C(60, 60, 48, "gre*") + P("M48 36 86 60 48 84z", "whi"), finish: () => at(20, 0, 0.96, Cc["🏁"]()) + at(-12, 40, 0.66, fig({ hd: [60, 22], t: "M60 46v16", tw: 22, top: "red", legs: ["M56 72 36 90 18 86", "M64 72l16 14-4 26"], arms: ["M50 44 30 22", "M70 44l20-22"] })),
  live: () => at(2, 0, 0.96, B["🏠"]()) + at(60, 56, 0.46, who({ h: "ora", hs: "long", top: "blue" })) + heart(22, 22, 0.55), feel: () => who({ h: "bro", hs: "long", top: "whi", m: smile(60, 64, 6), ex: heart(60, 94, 0.62) + M(["M108 112 82 96", "M80 94 64 98"], "skin", 9, 7) + spark(100, 26, 9, "#FFB3CB") + spark(18, 30, 9, "#FFB3CB") }),
  try: () => at(24, 2, 0.98, P("M70 6h30v106H52l10-34z", "bro")) + fig({ hd: [32, 34], t: "M36 58 34 74", tw: 20, top: "red", legs: ["M38 82 60 88", "M32 82 30 110"], arms: ["M44 54 70 44", "M30 54 16 30 22 14"], h: "ora" }) + drop(56, 18, 0.7) + S("M4 40l8 4M4 56h8", "#FFD75E", 4.5),
  use: () => at(-4, -4, 0.94, Cc["📱"]()) + X("translate(44 40) scale(.68)", hand(["M42 74V18", "M56 66v12", "M69 70v10", "M28 84q-4-12 0-18", ["M50 88v10", 40]], S("M49 62v14M62 66v14", O, 3))) + S("M60 46l-8-6M72 40V30M84 46l8-6", "#FFD75E", 5),
  wash: () => at(8, -14, 0.7, B["🚰"]()) + at(-2, 48, 0.62, hand(OPEN), -56) + at(48, 48, 0.62, X("translate(120 0) scale(-1 1)", hand(OPEN)), 56) + [[34, 58, 9], [90, 62, 8], [56, 104, 7], [18, 98, 6], [100, 100, 6], [62, 74, 8]].map(([x, y, r]) => C(x, y, r, "#D8F0FF", 3) + H(`M${x - 3} ${y - 2}q1-2 3-3`, 2.5, 1)).join(""),
  clean: () => at(-14, 14, 0.86, who({ h: "ora", hs: "bun", top: "jade" })) + at(38, 6, 0.86, Cc["🧹"](), -20) + spark(16, 18, 8), drive: () => who({ h: "dark", top: "ora", ex: S("M60 74a28 28 0 1 0 .1 0", O, 16) + S("M60 74a28 28 0 1 0 .1 0", "#6B5A80", 8) + S("M36 98h48M60 100v20", O, 14) + S("M36 98h48M60 100v20", "#6B5A80", 7) + C(60, 99, 8, "red", 3.500) + hand(["M30 88v12", "M90 88v12"], "", "skin", 11) }),
  sing: () => who({ h: "pur", hs: "long", top: "red", m: E(60, 67, 8, 9, "#8E1B3A", 3.5), ex: at(60, 58, 0.5, X("rotate(-14 60 60)", P("M50 46h20l-4 66q-6 6-12 0z", "dark", 7), C(60, 30, 25, "sil*", 7), R(40, 44, 40, 11, 5, "gold", 6))) }) + at(-6, -4, 0.38, D["🎵"]()) + at(80, -2, 0.38, D["🎶"]()),
  study: () => at(0, -10, 0.96, who({ h: "bro", top: "blue", ex: C(50, 55, 8.5, "none", 3) + C(70, 55, 8.500, "none", 3) + S("M58.500 55h3", O, 3) })) + at(16, 50, 0.72, Cc["📖"]()), learn: () => at(-8, 14, 0.84, who({ h: "ora", hs: "tails", top: "yel" })) + at(4, 60, 0.6, Cc["📖"]()) + bulb(64, -10, 0.5), read: () => at(0, -8, 0.94, who({ h: "dark", hs: "long", top: "pink" })) + at(14, 48, 0.76, P("M6 30q28-12 54 4 26-16 54-4v66q-28-10-54 6-26-16-54-6z", "red") + S("M60 34v70", O, 4) + star(33, 66, 12, "yel", 4) + star(87, 66, 12, "yel", 4)),
  teach: () => R(22, 4, 94, 62, 7, "gre") + txt("123", 76, 32, 0.8, "#fff", 5) + at(-12, 26, 0.74, who({ h: "dark", hs: "bun", top: "pur" })) + M(["M60 92 82 54"], "wood", 4, 6) + at(66, 66, 0.46, who({ h: "yel", top: "red" })),
  travel: () => at(-4, 34, 0.74, Cc["🧳"]()) + at(46, -6, 0.68, D["✈️"]()) + S("M22 28q14-14 28-4", "#C5D0E0", 4).replace("/>", ' stroke-dasharray="6 8"/>'),
  remember: () => at(-10, 28, 0.78, who({ h: "bro", top: "blue" })) + at(26, -10, 0.84, cloudTalk()) + at(62, -2, 0.38, A["🎂"]()) + C(70, 52, 4.5, "whi", 3.5), forget: () => at(-10, 28, 0.78, who({ h: "bro", top: "blue", m: E(60, 67, 5, 6, "#8E1B3A", 3) })) + `<g opacity=".55">${at(26, -10, 0.84, cloudTalk())}</g>` + txt("?", 84, 24, 0.9, "#F0315F", 8) + C(70, 52, 4.5, "whi", 3.5),
  call: () => at(-4, 6, 0.94, who({ h: "ora", hs: "long", top: "pur", ex: M(["M104 110 92 74"], "skin", 12) + X("rotate(10 90 58)", R(80, 36, 17, 40, 5, "dark")) })) + S("M102 26q8 6 10 14M108 14q8 8 10 18", "#6CC4FF", 5),
  eat: () => at(-6, 10, 0.88, face("^", "S")) + at(56, 38, 0.6, A["🍗"](), -80), drink: () => at(-4, 10, 0.88, face("^", "o")) + M(["M52 78 78 72"], "red", 4, 6) + at(60, 50, 0.52, A["🥤"]().replace(/<path d="M64 34 74 6h14"[^>]*>/g, "")),
  sleep: () => R(4, 78, 112, 30, 8, "whi") + at(6, 26, 0.68, face("u", "s")) + P("M40 72q34-12 76 4v24q0 8-8 8H34z", "blue") + txt("Z", 78, 40, 0.8, "#8FD8FF", 6, 6) + txt("Z", 102, 18, 1, "#8FD8FF", 6, 6),
  // Adjetivos
  good: () => A["👍"]() + star(98, 24, 17, "yel", 4), big: () => apple(18, 0, 0.98) + apple(-8, 72, 0.38, 1), small: () => apple(26, -2, 0.92, 1) + apple(-4, 62, 0.46), new: () => Cc["👟"]() + spark(20, 22, 13) + spark(98, 26, 16) + spark(60, 14, 8),
  tall: () => at(-10, -2, 1.02, fig({ hd: [48, 20], tw: 14, t: "M42 46v24M54 46v24", legs: ["M42 76v34", "M54 76v34"], arms: ["M33 46v26", "M63 46v26"], top: "ora" })) + dim(at(56, 48, 0.58, fig({ tw: 14, t: "M54 48v24M66 48v24", top: "blue", legs: ["M54 78v28", "M66 78v28"], arms: ["M44 48v26", "M76 48v26"] }))) + line("M84 40V8M74 18 84 6l10 12", "#FFD75E", 5),
  short: () => dim(at(-10, -2, 1.02, fig({ hd: [48, 20], tw: 14, t: "M42 46v24M54 46v24", legs: ["M42 76v34", "M54 76v34"], arms: ["M33 46v26", "M63 46v26"], top: "ora" }))) + at(50, 42, 0.64, fig({ tw: 14, t: "M54 48v24M66 48v24", top: "blue", legs: ["M54 78v28", "M66 78v28"], arms: ["M44 48v26", "M76 48v26"] })) + line("M88 6v26M78 22l10 12 10-12", "#FFD75E", 5),
  long: () => R(2, 22, 104, 24, 5, "yel") + P("M104 22v24l14-12z", "cre", 4) + R(2, 22, 16, 24, 5, "pink") + dim(R(2, 76, 36, 24, 5, "yel") + P("M36 76v24l14-12z", "cre", 4) + R(2, 76, 14, 24, 5, "pink")) + line("M8 60h102M18 52l-10 8 10 8M100 52l10 8-10 8", "#6CC4FF", 4),
  easy: () => R(6, 14, 108, 76, 9, "gre") + txt("1", 24, 50, 0.95, "#fff", 7) + S("M42 50h14M49 43v14M80 46h12M80 55h12", "#fff", 5) + txt("1", 68, 50, 0.95, "#fff", 7) + txt("2", 102, 50, 0.7, "#FFE27A", 6) + badge(1, 92, 94), difficult: () => R(30, 4, 86, 58, 7, "dark") + S("M42 20h26M76 20h28M42 34h14M64 34h40M42 48h34M84 48h18", "#B79BFF", 5) + at(-6, 36, 0.72, face("w", "w", drop(102, 34, 1.200) + S("M28 36l16 4M92 36l-16 4", O, 4))),
  expensive: () => tag("$$$", "red", 0.82) + S("M98 16l8-10M110 28l8-4", "#FFD75E", 5), cheap: () => tag("$", "gre", 1.2) + line("M100 82v26M90 98l10 12 10-12", "#8BE86B", 5),
  tired: () => face("-", "O", drop(98, 34, 1) + S("M34 66q8 5 14 0M72 66q8 5 14 0", "#C98A12", 3.5) + S("M32 44l14 4M88 44l-14 4", O, 4)), hungry: () => at(8, 8, 0.86, face("up", "t")) + at(-20, 44, 0.6, WFork()) + at(74, 44, 0.6, Cc_knife()),
  beautiful: () => at(6, 8, 0.9, Cc["🌺"]()) + spark(16, 20, 12) + spark(104, 22, 14) + spark(102, 100, 10) + spark(14, 98, 8), nice: () => who({ h: "ora", hs: "long", top: "yel", ex: M(["M20 110 34 92"], "skin", 12) + at(8, 42, 0.46, B["🌷"]()) }) + heart(98, 28, 0.55),
  busy: () => at(8, 6, 0.86, who({ h: "bro", top: "whi", m: S("M52 68q4-4 8 0t8 0", O, 3.5), ex: drop(92, 34, 1) })) + at(-14, 56, 0.6, Cc["📚"]()) + at(72, 62, 0.52, Cc["📞"]()) + at(-4, -4, 0.4, clock(5, 0, "red")) + S("M88 10l8-6M98 20l10-3", "#FFD75E", 4.5),
  quiet: () => face("u", "n", S("M52 78h16", O, 5) + X("rotate(-26 66 84)", hand(["M64 116V72", ["M76 112h8", 22]], S("M72 106h16M72 114h16", O, 3), "yel", 11))),
};
// Piezas de arriba que se usan dentro de otras
function WHouse(roof, wall) { return P("M22 54h76v52H22z", wall) + P("M60 12 8 58h104z", roof) + R(48, 74, 24, 32, 3, "bro") + R(28, 66, 14, 14, 2, "#FFE27A", 3.5) + R(78, 66, 14, 14, 2, "#FFE27A", 3.5); }
function B_list() { return R(10, 10, 84, 100, 10, "whi") + S("M24 34l6 6 10-12M24 60l6 6 10-12", "#2E9E55", 6) + R(24, 80, 15, 15, 3, "none", 3.5) + S("M52 34h28M52 60h28M52 88h20", "#A9B6CC", 5.5); }
function WFork() { return M(["M60 58v52"], "sil", 10) + P("M42 8v30q0 22 18 22t18-22V8h-6v26h-7V8H55v26h-7V8z", "sil"); }
function Cc_knife() { return M(["M56 66v44"], "bro", 11) + P("M50 6q24 18 20 56H50z", "sil"); }
