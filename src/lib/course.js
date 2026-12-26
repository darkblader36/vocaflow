// Idioma de un reto: se juega en el que aprende quien reta, sin cambiar de curso (solo se cargan esas palabras).
import { useEffect, useState } from "react";
import { WORDS, buildWords } from "../data/words";
import { LANGS, lang, languageName } from "./i18n";
import { otherCourses } from "./storage";
import { FLAG } from "./challenge";

const teachesOf = (l) => LANGS[l].teaches;
// "🇯🇵 japonés"
export const langTag = (l) => `${FLAG[teachesOf(l)]}\u00a0${languageName(teachesOf(l))}`;

// Mis cursos con avance (el abierto primero), uno por idioma que se aprende.
export function myCourses() {
  const used = Object.entries(otherCourses()).filter(([, p]) => p.xp > 0 || Object.values(p.cards).some((c) => c.stage && c.stage !== "new")).map(([l]) => l);
  used.sort((a, b) => (LANGS[b].name === LANGS[lang].name) - (LANGS[a].name === LANGS[lang].name));
  return [lang, ...used].filter((l, i, a) => a.findIndex((x) => teachesOf(x) === teachesOf(l)) === i);
}

// Cómo se juega un reto hecho en el curso l: { course: curso en el que juego, kind }.
// "same" = el que tengo abierto · "mine" = otro que también estudio · "new" = no lo estudio (será más difícil)
// "own" = no hay curso de ese idioma para mí: cada quien en su idioma.
export function joinPlan(l) {
  if (!LANGS[l] || teachesOf(l) === teachesOf(lang)) return { course: lang, kind: "same" };
  const mine = myCourses().find((c) => teachesOf(c) === teachesOf(l));
  if (mine) return { course: mine, kind: "mine" };
  const other = Object.keys(LANGS).find((c) => LANGS[c].name === LANGS[lang].name && teachesOf(c) === teachesOf(l));
  return other ? { course: other, kind: "new" } : { course: lang, kind: "own" };
}

// Lo mismo visto por quien reta, con los cursos que su amigo comparte en su perfil (null: no se sabe).
export function friendPlan(friend, l) {
  const theirs = (friend?.s?.c || []).map(([c]) => c);
  if (!theirs.length) return null;
  if (theirs.some((c) => teachesOf(c) === teachesOf(l))) return "ok";
  const speaks = new Set(theirs.map((c) => LANGS[c].name));
  return Object.values(LANGS).some((c) => speaks.has(c.name) && c.teaches === teachesOf(l)) ? "new" : "own";
}

// Palabras de un curso (el abierto ya está cargado).
const lists = { [lang]: Promise.resolve(WORDS) };
export function courseWords(l) {
  if (!lists[l]) {
    lists[l] = (LANGS[l].load ? LANGS[l].load().then((m) => m.default.words) : Promise.resolve(null)).then((pack) => buildWords(pack, teachesOf(l)));
    lists[l].catch(() => { delete lists[l]; }); // sin internet: se intenta otra vez
  }
  return lists[l];
}
// { list: palabras o null mientras cargan, failed, retry }
export function useCourseWords(l) {
  const [got, setGot] = useState({ l: lang, list: WORDS });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let on = true;
    courseWords(l).then((list) => on && setGot({ l, list }), () => on && setGot({ l, list: null, failed: true }));
    return () => { on = false; };
  }, [l, tries]);
  const here = got.l === l;
  return { list: here ? got.list : null, failed: here && !!got.failed, retry: () => { setGot({ l: null }); setTries((n) => n + 1); } };
}
