// Persistencia local del progreso (localStorage). La clave lleva versión para poder migrar.
// Cada curso (idioma que se sabe → idioma que se aprende) guarda lo que se aprende en él y empieza de cero;
// el usuario (lib/profile.js) es uno solo para todos los cursos.
// Español → inglés e inglés → español conservan las claves que ya usaban.
import { LANGS, lang, pickedLang } from "./i18n";
import { pickShared, dropShared, mergeProfiles } from "./profile";
const keyFor = (l) => ({ es: "vocaflow.progress.v1", en: "vocaflow.progress.es.v1" })[l] || `vocaflow.progress.${l}.v1`;
const KEY = keyFor(lang);

// Antes todos los cursos de inglés compartían la clave de español → inglés. Si la app siguió siempre el idioma del
// teléfono (nunca se cambió a mano), ese progreso es de este curso: se pasa a su clave una sola vez.
try {
  const OLD = keyFor("es");
  if (lang !== "es" && LANGS[lang].teaches === "en" && !pickedLang && !localStorage.getItem(KEY) && localStorage.getItem(OLD)) {
    localStorage.setItem(KEY, localStorage.getItem(OLD));
    localStorage.removeItem(OLD);
  }
} catch (e) { /* sin almacenamiento */ }

const PROFILE_KEY = "vocaflow.profile.v1";
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("No se pudo guardar", e); } };

// Progreso de este curso con los datos del usuario encima (o null si es alguien nuevo en la app).
export function loadProgress() {
  let profile = read(PROFILE_KEY);
  if (!profile) { // antes cada curso tenía su usuario: se juntan una sola vez
    profile = mergeProfiles(Object.keys(LANGS).map((l) => read(keyFor(l))));
    if (profile) write(PROFILE_KEY, profile);
  }
  const course = read(KEY);
  if (!course && !profile) return null;
  // Curso nuevo de alguien que ya usa la app: empieza de cero, pero con su mismo usuario.
  return { ...(course || { onboarded: false }), ...(profile || {}) };
}

export function saveProgress(data) {
  write(KEY, data);
  write(PROFILE_KEY, pickShared(data));
}

// Los demás cursos de este celular: { clave: progreso } (para el resumen que ven los amigos).
export const otherCourses = () => Object.fromEntries(Object.keys(LANGS).filter((l) => l !== lang).map((l) => [l, read(keyFor(l))]).filter(([, p]) => p?.cards));

// La copia en la cuenta lleva todos los cursos: el actual arriba (course = su clave, con los datos del usuario;
// shared: 1) y los demás en "others". Las copias viejas solo tenían dos: course "en"/"es" era el idioma que se
// aprende y el otro curso iba en "other". Las de antes de "shared" traían un usuario por curso.
const studied = (cards) => Object.fromEntries(Object.entries(cards || {}).filter(([, c]) => c.stage && c.stage !== "new"));
export function packSnapshot(data) {
  const others = {};
  for (const l of Object.keys(LANGS)) {
    const p = l === lang ? null : read(keyFor(l));
    if (p?.cards) others[l] = dropShared({ ...p, cards: studied(p.cards) });
  }
  return { ...data, ...pickShared(data), v: 2, shared: 1, course: lang, others };
}
// Al revés: { courses: { clave: progreso }, profile, last: último curso usado }.
export function unpackSnapshot(data) {
  if (!data?.cards) return null;
  const { other, others, course, ...main } = data;
  const all = data.v === 2
    ? { ...others, [course]: main }
    : course === "es" ? { en: main, es: other } : { es: main, en: other };
  const courses = Object.fromEntries(Object.entries(all).filter(([l, p]) => LANGS[l] && p?.cards));
  return { courses, profile: data.shared ? pickShared(main) : mergeProfiles(Object.values(courses)), last: LANGS[course] && data.v === 2 ? course : lang };
}
// Guarda en este celular los cursos de la cuenta. replace: la cuenta manda; si no, solo los que aquí no existen.
export function storeCourses({ courses }, replace) {
  for (const [l, p] of Object.entries(courses)) {
    if (l !== lang && (replace || !localStorage.getItem(keyFor(l)))) write(keyFor(l), p);
  }
}
// La cuenta no tiene el curso abierto: se abre el último que usó, ya con su usuario.
export function openCourse({ courses, profile, last }) {
  const l = courses[last] ? last : Object.keys(courses)[0];
  write(PROFILE_KEY, profile);
  localStorage.setItem("vocaflow.lang.v1", l);
  window.location.reload();
}

// Borra solo lo aprendido en este curso.
export function clearProgress() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
}
