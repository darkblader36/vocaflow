import React, { useEffect, useState } from "react";
import { ChevronLeft, RotateCcw } from "lucide-react";
import { cloudStatsReport } from "../lib/cloud";
import { statsId, muteThisDevice } from "../lib/track";
import { LANGS } from "../lib/i18n";
import { regionForCat } from "../data/regions";

// Datos de la app: solo la ve el dueño (el servidor no entrega el reporte a nadie más). Por eso va solo en español.
const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0);
// "en-fr" → "Inglés → francés"
const inSpanish = new Intl.DisplayNames(["es"], { type: "language" });
const courseName = (k) => { const s = inSpanish.of(k.split("-")[0]); return LANGS[k] ? `${s[0].toUpperCase()}${s.slice(1)} → ${inSpanish.of(LANGS[k].teaches)}` : k; };
const DUEL = { bot: "Entrenar con Burbu", friend: "1 vs 1 con un amigo", daily: "Reto del día", team: "2 vs 2", trio: "Batalla de 3", group: "Batalla de 5", live: "Duelo de burbujas en vivo", live_bot: "Duelo de burbujas con Burbu", goal: "Penales en vivo", goal_bot: "Penales con Burbu", hockey: "Hockey de burbuja en vivo", hockey_bot: "Hockey de burbuja con Burbu", hot: "Burbuja caliente", hot_bot: "Burbuja caliente con bots", lily: "Último nenúfar", lily_bot: "Último nenúfar con bots", race: "Carrera en el lago", race_bot: "Carrera en el lago con bots", rope: "Jalón de cuerda", rope_bot: "Jalón de cuerda con bots", raid: "Jefe en equipo", raid_bot: "Jefe en equipo con bots" };
const FROM = { lake: "El mapa", profile: "Perfil", retos: "Retos de grupo" };
const PLAN = { yearly: "Plan anual", monthly: "Plan mensual" };
const GOAL = { viajar: "Para viajar", trabajo: "Para el trabajo", escuela: "Para la escuela", conversar: "Para hablar con otros", gusto: "Por gusto" };
const lessonName = (x) => {
  const [cat, i] = x.split(":");
  return `${regionForCat(cat)?.name || cat} · lección ${Number(i) + 1}`;
};

const Card = ({ title, hint, children }) => (
  <section className="mt-4 rounded-[20px] bg-white/[.05] border border-white/10 p-4">
    <p className="text-[16px] font-extrabold">{title}</p>
    {hint && <p className="text-[12px] text-[#9FB3C2] mt-0.5">{hint}</p>}
    <div className="mt-3 flex flex-col gap-2.5">{children}</div>
  </section>
);
function Row({ label, n, of, note }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-[13.5px] font-semibold">
        <span>{label}</span>
        <span className="flex-none font-extrabold">{n}{of !== undefined && <span className="text-[#9FB3C2] font-semibold"> · {pct(n, of)}%</span>}</span>
      </div>
      {of !== undefined && <div className="h-[6px] rounded-full bg-white/10 mt-1 overflow-hidden"><div className="h-full rounded-full bg-[#3FD0A8]" style={{ width: `${Math.min(100, pct(n, of))}%` }} /></div>}
      {note && <p className="text-[11.5px] text-[#9FB3C2] mt-0.5">{note}</p>}
    </div>
  );
}
const Empty = ({ children = "Todavía no hay datos." }) => <p className="text-[13px] text-[#9FB3C2]">{children}</p>;

export default function StatsScreen({ onClose }) {
  const [r, setR] = useState(undefined);
  const load = () => { setR(undefined); cloudStatsReport(statsId()).then((x) => { if (x) muteThisDevice(); setR(x); }); };
  useEffect(load, []);
  const f = r?.funnel, g = r?.gone, list = (k) => r?.groups?.[k] || [];
  const top = Math.max(1, ...(r?.days || []).map((d) => d.a));
  return (
    <div className="fixed inset-0 z-40 max-w-sm mx-auto overflow-y-auto text-[#EAF2F7] px-4 pt-[max(16px,env(safe-area-inset-top))] pb-10" style={{ background: "#0D2131" }}>
      <div className="flex items-center gap-2">
        <button onClick={onClose} aria-label="Atrás" className="w-10 h-10 -ml-2 grid place-items-center"><ChevronLeft size={24} /></button>
        <p className="flex-1 text-[22px] font-extrabold">Datos de la app</p>
        <button onClick={load} aria-label="Actualizar" className="w-10 h-10 grid place-items-center"><RotateCcw size={18} color="#9FB3C2" /></button>
      </div>
      {r === undefined && <p className="mt-10 text-center text-[#9FB3C2]">Cargando…</p>}
      {r === null && <p className="mt-10 text-center text-[#9FB3C2]">No se pudo cargar. Revisa tu internet e intenta otra vez.</p>}
      {r && (
        <>
          <p className="text-[12px] text-[#9FB3C2]">Datos anónimos, solo tú los ves. Este celular no cuenta.</p>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {[["Hoy", r.today], ["7 días", r.week], ["30 días", r.month]].map(([l, n]) => (
              <div key={l} className="rounded-2xl bg-white/[.05] border border-white/10 py-3 text-center">
                <p className="text-[24px] font-extrabold">{n}</p><p className="text-[11px] font-semibold text-[#9FB3C2]">{l}</p>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-[#C9D6E0] mt-2">{r.total} personas en total ({r.new} nuevas desde que se mide) · {r.minutes ?? 0} min al día en promedio.</p>

          <Card title="Personas por día" hint="Verde: abrieron la app. Dorado: de ellas, las nuevas.">
            <div className="flex items-end gap-1 h-[90px]">
              {r.days.map((d) => (
                <div key={d.d} className="flex-1 h-full flex flex-col justify-end items-center">
                  <span className="text-[10px] font-bold">{d.a || ""}</span>
                  <div className="w-full rounded-t bg-[#3FD0A8] relative overflow-hidden" style={{ height: `${(d.a / top) * 60}px` }}>
                    <div className="absolute bottom-0 inset-x-0 bg-[#F5B83D]" style={{ height: `${d.a ? (d.n / d.a) * 100 : 0}%` }} />
                  </div>
                  <span className="text-[9.5px] text-[#9FB3C2] mt-1">{Number(d.d.slice(8))}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="¿Regresan?" hint="Personas nuevas que volvieron a abrir la app ese día o después.">
            {r.back.map((b) => (b.of
              ? <Row key={b.day} label={b.day === 1 ? "Al día siguiente" : `A los ${b.day} días`} n={b.n} of={b.of} note={`de ${b.of} ${b.of === 1 ? "persona" : "personas"}`} />
              : <div key={b.day} className="flex justify-between text-[13.5px] font-semibold"><span>{b.day === 1 ? "Al día siguiente" : `A los ${b.day} días`}</span><span className="text-[#9FB3C2]">aún es pronto</span></div>))}
          </Card>

          <Card title="Hasta dónde llegan" hint="De las personas nuevas.">
            {r.new ? [["Terminaron la bienvenida", f.onboard], ["Empezaron una lección", f.started], ["Terminaron 1 lección", f.one], ["Terminaron 3 lecciones", f.three], ["Pasaron una prueba", f.exam],
              ["Vencieron a un jefe", f.boss], ["Jugaron un reto", f.duel], ["Vieron Premium", f.paywall], ["Tocaron «Prueba gratis»", f.premium]].map(([l, n]) => <Row key={l} label={l} n={n} of={r.new} />) : <Empty />}
          </Card>

          <Card title="Dónde se van" hint="Personas nuevas con más de 3 días sin abrir la app.">
            {g.total ? [["En la bienvenida", g.welcome], ["Sin empezar una lección", g.nolesson], ["A media primera lección", g.half], ["Tras 1 lección", g.one], ["Tras 2 a 5 lecciones", g.few], ["Tras más de 5", g.many]]
              .map(([l, n]) => <Row key={l} label={l} n={n} of={g.total} />) : <Empty>Nadie se ha ido todavía.</Empty>}
          </Card>

          <Card title="Lecciones sin terminar" hint="Personas que la empezaron y nunca la terminaron.">
            {r.lessons.length ? r.lessons.map((l) => <Row key={l.x} label={lessonName(l.x)} n={l.s - l.f} note={`${l.s} la empezaron`} />) : <Empty>Ninguna por ahora.</Empty>}
          </Card>

          {[["Desde dónde llegan a Premium", "paywall", FROM], ["Plan que tocaron", "premium_tap", PLAN], ["Retos", "duel", DUEL], ["Cursos", "open", null], ["Para qué aprenden", "onboard", GOAL]].map(([title, k, names]) => (
            <Card key={k} title={title} hint="Personas">
              {list(k).length ? list(k).map((x) => <Row key={x.x} label={k === "open" ? courseName(x.x) : names[x.x] || x.x || "Sin elegir"} n={x.p} />) : <Empty />}
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
