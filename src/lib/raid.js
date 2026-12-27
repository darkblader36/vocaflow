// Jefe en equipo (en vivo, 2 a 4 jugadores contra el jefe de un capítulo). Aquí solo las reglas, sin pantalla.
// Cada quien contesta sus propias palabras: un acierto = una burbuja al jefe. Entre todos cargan la burbuja gigante.
// El jefe avisa sus golpes y hay que defenderse contestando a tiempo; si no, quita un corazón. Sin corazones quedas atrapado
// en una burbuja sin poder atacar y los que siguen en pie te liberan con aciertos. El jefe gana si atrapa a todos o si se acaba el tiempo.
// Cada jefe es más fuerte que el anterior (rise): el 1 es la base y el 15 la prueba final.
//
// Un solo celular lleva la pelea (la primera persona presente) y manda el estado completo; los demás mandan lo suyo acumulado
// ({ r: golpes, f: fallos, b: último ataque bloqueado, w: último ataque que no alcanzó a bloquear }), así un mensaje perdido no cambia nada. Si ese celular se va, sigue otro.
export const MIN = 2, MAX = 4;
export const HEARTS = 3, HIT = 10;
// Qué tan arriba va el jefe: 0 = el primero, 1 = el último.
const rise = (c) => (c - 1) / 14;
export const timeOf = (c) => Math.round((180 + 120 * rise(c)) / 5) * 5000; // la pelea completa: de 3 a 5 minutos
const TIME_MAX = timeOf(15);
// Lo que crece: más vida, menos descanso, avisos más cortos, se cura más, golpes seguidos (combo) y ataques a dos a la vez.
const tough = (c) => { const k = rise(c); return { hp: 1 + 0.7 * k, gap: 1 - 0.08 * k, charge: 1 - 0.04 * k, heal: 1 + 0.3 * k, combo: 0.15 * k, duo: c >= 5 ? 0.3 * k : 0, pace: 2600 - 1300 * k, quick: 1.3 * k }; };
// Si alguien se defendió a tiempo lo decide SU celular (con lo que ve en su pantalla) y avisa: b = lo bloqueé, w = no alcancé.
// El golpe espera ese aviso hasta GRACE ms, para que una conexión lenta no le quite corazones a quien sí contestó a tiempo.
export const LATE = 250; // margen para contestar tras llenarse la barra
const PAUSE = 600; // el golpe nunca cae antes de esto tras llenarse la barra (de esto depende el ritmo del jefe)
export const GRACE = 2500;
// Aciertos del equipo para liberar a alguien: cada caída cuesta más que la anterior.
const BACK = 2; // corazones al volver
const RESCUE_MAX = 60, rescueNeed = (t) => Math.ceil((1 + 0.15 * t.ko) * Math.max(1, standing(t).length));
// hp por jugador · gap (entre ataques) y charge (aviso antes del golpe): en veces lo que el equipo tarda en contestar,
// así el jefe es igual de peligroso para principiantes que para avanzados · heal: cuánto se cura
export const LEVELS = {
  easy: { hp: 150, gap: 1.05, charge: 1.05, heal: 0.08 },
  normal: { hp: 170, gap: 0.68, charge: 0.76, heal: 0.1 },
  hard: { hp: 185, gap: 0.52, charge: 0.68, heal: 0.12 },
};
const SPEED = [1, 0.8, 0.6]; // por fase: tranquilo, enojado (≤60 %), furioso (≤30 %)
// Con más gente el jefe aguanta y ataca más; con dos, menos.
const CROWD = { 1: [0.8, 1.5], 2: [0.85, 1.3], 3: [1, 1], 4: [1.12, 0.8] }; // vida · descanso
// Lo que tarda en contestar el equipo (ms): promedio de los dos más rápidos, medido durante la pelea (empieza suponiendo 4.5 s).
// Así alguien que no contesta no vuelve lento al jefe.
const paceOf = (t) => {
  const l = t.pl.filter((p) => !p.x).map((p) => (13500 + timeOf(t.c) - t.tl - p.z) / (3 + p.r + p.f + p.bl)).sort((a, b) => a - b).slice(0, 2);
  const p = l.reduce((s, x) => s + x, 0) / (l.length || 1), X = tough(t.c);
  return Math.min(7000, Math.max(X.pace, p * Math.min(1, p / 4300) ** X.quick)); // los jefes altos aprietan más a los equipos rápidos
};
const gapOf = (t) => paceOf(t) * LEVELS[t.lv].gap * tough(t.c).gap * SPEED[phaseOf(t)] * CROWD[present(t) || 1][1];
export const phaseOf = (t) => (t.hp > t.max * 0.6 ? 0 : t.hp > t.max * 0.3 ? 1 : 2);
export const giantNeed = (n) => 6 * n;
export const giantHit = (n) => 25 * n;
export const isOver = (t) => !!t.end;
// Más nuevo = otra partida, otro celular que tomó la pelea (e) o un paso más (k).
export const newer = (a, b) => !b || a.g > b.g || (a.g === b.g && (a.e > b.e || (a.e === b.e && a.k > b.k)));

const hpOf = (lv, n, c) => Math.round((LEVELS[lv].hp * tough(c).hp * n * CROWD[n][0]) / HIT) * HIT;
export const startRaid = (g, n, chapter, lv) => ({
  g, e: 0, k: 0, c: chapter, lv, hp: hpOf(lv, n, chapter), max: hpOf(lv, n, chapter), tl: timeOf(chapter), gi: 0, gn: 0,
  gap: 5000, mv: null, mi: 0, last: null, end: null, ko: 0,
  // h: corazones · dn: aciertos que faltan para liberarlo · x: se fue · r/f: lo ya contado · bl: defensas · z: ms atrapado
  pl: Array.from({ length: n }, () => ({ h: HEARTS, dn: 0, x: 0, r: 0, f: 0, bl: 0, z: 0 })),
});
const standing = (t) => t.pl.map((p, i) => i).filter((i) => !t.pl[i].x && t.pl[i].h > 0);
const present = (t) => t.pl.filter((p) => !p.x).length;
const pick = (l, rnd) => l[Math.floor(rnd() * l.length)];

// Avanza la pelea dt ms con lo que lleva hecho cada quien. acts[i] = { r, f, b } o null. gone(i) = ya no está.
// Devuelve true si pasó algo que los demás deban saber ya.
export function step(t, dt, acts, gone, rnd = Math.random) {
  if (t.end) return false;
  const L = LEVELS[t.lv], X = tough(t.c);
  let news = false;
  t.tl = Math.max(0, t.tl - dt);
  // Quien se va: el jefe pierde la vida que le tocaba.
  t.pl.forEach((p, i) => {
    if (!!p.x === !!gone(i)) return;
    const n = present(t);
    news = true;
    if (p.x) { p.x = 0; if (n) { t.max = Math.round((t.max * (n + 1)) / n); t.hp = Math.min(t.max, Math.round((t.hp * (n + 1)) / n / HIT) * HIT); } return; } // volvió: el jefe recupera su parte
    p.x = 1;
    if (n > 1) { t.hp = Math.max(HIT, Math.round((t.hp * (n - 1)) / n / HIT) * HIT); t.max = Math.round((t.max * (n - 1)) / n); }
  });
  // Aciertos y fallos.
  let hits = 0;
  t.pl.forEach((p, i) => {
    const a = acts[i];
    if (!a || p.x) return;
    if (!p.h) { p.z += dt; p.r = Math.max(p.r, a.r); p.f = Math.max(p.f, a.f); return; } // atrapado: no ataca (lo que venía en camino no cuenta)
    if (a.f > p.f) { t.gap = Math.max(600, t.gap - 1200 * (a.f - p.f)); p.f = a.f; news = true; }
    if (a.r > p.r) { hits += a.r - p.r; p.r = a.r; }
    if (t.mv && a.b === t.mv.i && t.mv.to.includes(i) && !t.mv.b.includes(i)) { t.mv.b = [...t.mv.b, i]; p.bl += 1; news = true; }
  });
  if (hits) {
    news = true;
    t.hp -= hits * HIT; t.gi += hits;
    if (t.mv?.t === "heal") t.mv.need = Math.max(0, t.mv.need - hits);
    t.pl.forEach((p) => {
      if (!p.dn || p.x) return;
      p.dn = Math.max(0, p.dn - hits);
      if (!p.dn) p.h = BACK;
    });
    const n = present(t);
    if (t.gi >= giantNeed(n)) { t.gi -= giantNeed(n); t.gn += 1; t.hp -= giantHit(n); t.mv = null; t.gap = gapOf(t); } // la gigante también corta el ataque
  }
  if (t.hp <= 0) { t.hp = 0; t.mv = null; t.end = "win"; return true; }
  // El jefe.
  const ph = phaseOf(t), up = standing(t);
  if (t.mv) {
    const m = t.mv;
    m.u += dt;
    const stopped = m.t === "heal" ? m.need <= 0 : m.to.every((i) => m.b.includes(i) || t.pl[i].x);
    const known = m.t === "heal" ? m.u >= m.d + PAUSE : m.u >= m.d + PAUSE && m.to.every((i) => m.b.includes(i) || t.pl[i].x || acts[i]?.w >= m.i);
    if (stopped || known || m.u >= m.d + GRACE) {
      const hurt = m.t === "heal" ? [] : m.to.filter((i) => !m.b.includes(i) && !t.pl[i].x && t.pl[i].h > 0);
      hurt.forEach((i) => {
        t.pl[i].h = Math.max(0, t.pl[i].h - (m.w || 1));
        if (!t.pl[i].h) { t.pl[i].dn = Math.min(RESCUE_MAX, rescueNeed(t)); t.ko += 1; }
      });
      const heal = m.t === "heal" && !stopped ? Math.min(t.max - t.hp, Math.round((t.max * L.heal * X.heal) / HIT) * HIT) : 0;
      t.hp += heal;
      t.last = { i: m.i, t: m.t, w: m.w, h: hurt, b: m.b, heal };
      t.mv = null; t.gap = (m.t !== "heal" && rnd() < X.combo ? 300 : gapOf(t)) + 900; // 900: lo que tarda en verse el golpe · combo: ataca otra vez enseguida
      news = true;
    }
  } else {
    t.gap = Math.max(0, t.gap - dt); // nunca negativo: cleanRaid lo rechaza y los invitados no verían el aviso
    if (t.gap <= 0 && up.length) {
      const x = rnd(), hurtBoss = t.hp <= t.max * 0.85;
      const kind = ph === 0 ? (x < 0.65 ? "one" : "all") : ph === 1 ? (x < 0.4 ? "one" : x < 0.75 || !hurtBoss ? "all" : "heal") : x < 0.3 ? "one" : x < 0.82 ? "all" : "heal";
      t.mi += 1;
      const d = Math.round(Math.max(2400 - 700 * rise(t.c), paceOf(t) * L.charge * X.charge));
      const one = pick(up, rnd), rest = up.filter((i) => i !== one);
      const aim = kind === "all" ? up : kind === "heal" ? [] : rest.length > 1 && rnd() < X.duo ? [one, pick(rest, rnd)] : [one];
      t.mv = { i: t.mi, t: kind, to: aim, b: [], w: ph === 2 && kind === "one" ? 2 : 1, d: kind === "heal" ? d + 1500 : d, u: 0, need: kind === "heal" ? up.length + 1 : 0 };
      news = true;
    }
  }
  if (!standing(t).length) { t.mv = null; t.end = "ko"; return true; }
  if (t.tl <= 0) { t.mv = null; t.end = "time"; return true; }
  return news;
}

// ----- Bots: cada cuánto contestan (ms) y qué tanto fallan -----
export const BOT_RAID = { easy: [4200, 8200, 0.28], normal: [3200, 6200, 0.16], hard: [2300, 4300, 0.08] };
export const newBot = () => ({ r: 0, f: 0, b: 0, w: 0, at: 1500 });
export function botStep(a, t, seat, level, dt, rnd = Math.random) {
  if (!t.pl[seat].h) return; // atrapado
  if (t.mv && t.mv.u >= t.mv.d) a.w = t.mv.i;
  const [lo, hi, bad] = BOT_RAID[level];
  a.at -= dt;
  if (a.at > 0) return;
  a.at = lo + rnd() * (hi - lo);
  if (rnd() < bad) { a.f += 1; a.at += 900; } else if (t.mv && t.mv.to.includes(seat) && a.b !== t.mv.i && t.mv.u < t.mv.d) a.b = t.mv.i; else a.r += 1;
}

// ----- Lo que llega de otros celulares se revisa -----
const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const num = (v, max) => typeof v === "number" && v >= 0 && v <= max;
const list = (l, n) => Array.isArray(l) && l.length <= n && l.every((i) => int(i, n - 1));
export const cleanAct = (a) => (a && int(a.g, 1e6) && int(a.r, 999) && int(a.f, 999) && int(a.b, 999) ? { g: a.g, r: a.r, f: a.f, b: a.b, w: int(a.w, 999) ? a.w : 0 } : null);
export function cleanRaid(t) {
  if (!t || !Array.isArray(t.pl) || t.pl.length < MIN || t.pl.length > MAX || !LEVELS[t.lv]) return null;
  const n = t.pl.length, kind = (x) => ["one", "all", "heal"].includes(x);
  if (!int(t.g, 1e6) || !int(t.e, 1e6) || !int(t.k, 1e7) || !int(t.c, 15) || !t.c || !int(t.hp, 9999) || !int(t.max, 9999) || !t.max || !num(t.tl, TIME_MAX) || !int(t.gi, 999) || !int(t.gn, 999) || !num(t.gap, 60000) || !int(t.mi, 999) || !int(t.ko, 999)) return null;
  const pl = t.pl.map((p) => (p && int(p.h, HEARTS) && int(p.dn, RESCUE_MAX) && int(p.r, 999) && int(p.f, 999) && int(p.bl, 999) && num(p.z, 1e6) ? { h: p.h, dn: p.dn, x: p.x ? 1 : 0, r: p.r, f: p.f, bl: p.bl, z: p.z } : null));
  if (!pl.every(Boolean)) return null;
  const m = t.mv, l = t.last;
  if (m && !(int(m.i, 999) && kind(m.t) && list(m.to, n) && list(m.b, n) && num(m.d, 30000) && num(m.u, 60000) && int(m.need, 9) && int(m.w, 2))) return null;
  if (l && !(int(l.i, 999) && kind(l.t) && list(l.h, n) && list(l.b, n) && int(l.heal, 9999) && int(l.w, 2))) return null;
  return {
    g: t.g, e: t.e, k: t.k, c: t.c, lv: t.lv, hp: t.hp, max: t.max, tl: t.tl, gi: t.gi, gn: t.gn, gap: t.gap, mi: t.mi, ko: t.ko, pl,
    mv: m ? { i: m.i, t: m.t, to: m.to, b: m.b, d: m.d, u: m.u, w: m.w, need: m.need } : null,
    last: l ? { i: l.i, t: l.t, w: l.w, h: l.h, b: l.b, heal: l.heal } : null,
    end: ["win", "ko", "time"].includes(t.end) ? t.end : null,
  };
}
