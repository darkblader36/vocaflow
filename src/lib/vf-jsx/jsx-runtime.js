// JSX de la app: igual que el de React, pero cambia los emojis de los textos por los iconos propios (lib/icons).
// Así ningún componente tiene que saber de iconos: se sigue escribiendo "🔥 Racha".
import { jsx as rjsx, jsxs as rjsxs, Fragment } from "react/jsx-runtime";
import { splitIcons } from "../icons";

const SKIP = { option: 1, title: 1, textarea: 1, style: 1, text: 1, tspan: 1 };
const isText = (c) => typeof c === "string" || typeof c === "number";
const pic = ({ icon, alt }) => rjsx("img", { src: icon, alt, className: "vf-i", draggable: false });

// Un tramo de texto seguido (["🔥 ", 3]) va en un solo <span>, como si siguiera siendo un texto.
function run(texts) {
  const parts = splitIcons(texts.join(""));
  if (!parts) return texts;
  const els = parts.map((p) => (p.icon ? pic(p) : p));
  return [els.length === 1 ? els[0] : rjsxs("span", { children: els })];
}
function withIcons(type, props) {
  const c = props.children;
  if (typeof type !== "string" || c == null || SKIP[type]) return props;
  if (isText(c)) {
    if (typeof c === "number") return props;
    const r = run([c]);
    return r[0] === c ? props : { ...props, children: r[0] };
  }
  if (!Array.isArray(c) || !c.some((x) => typeof x === "string")) return props;
  const out = [];
  let texts = [];
  const flush = () => { if (texts.length) out.push(...run(texts)); texts = []; };
  for (const x of c) { if (isText(x)) texts.push(x); else { if (x != null && x !== false && x !== true) flush(); out.push(x); } }
  flush();
  return { ...props, children: out };
}
export { Fragment };
export const jsx = (type, props, key) => { const p = withIcons(type, props); return Array.isArray(p.children) && p !== props ? rjsxs(type, p, key) : rjsx(type, p, key); };
export const jsxs = (type, props, key) => rjsxs(type, withIcons(type, props), key);
