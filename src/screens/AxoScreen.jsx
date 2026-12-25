import React, { useState } from "react";
import { Shell, Pencil, Check, Lock, Gift } from "lucide-react";
import Axo from "../components/Axo";
import AxoPlayground from "../components/AxoPlayground";
import { MORPHS } from "../lib/axo";
import { ITEMS, SLOTS, MORPH_UNLOCKS, isOwned, itemById, equip } from "../data/items";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";
import { playerId, myTag } from "../lib/player";
import Tag from "../components/Tag";

const TABS = [["tricks", $t("Trucos")], ["style", $t("Estilo")]];
const FILTERS = [["all", $t("Todo")], ...Object.entries(SLOTS)];

// Pestaña Axo: juega con Axo (trucos = verbos en inglés), nombre, color y accesorios. Tocar un accesorio lo prueba en Axo antes de decidir.
export default function AxoScreen({ store }) {
  const { axo, level, axoLevel, shells, owned } = store; // axoLevel: el más alto de sus cursos (abre colores, accesorios y trucos)
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("tricks");
  const [selected, setSelected] = useState(null); // accesorio que se está probando
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(axo.name);

  const sel = selected && itemById(selected);
  const selOwned = sel && isOwned(sel, { owned, level: axoLevel });
  // Vista previa: lo que lleva puesto + el accesorio seleccionado (reemplaza el de su misma zona).
  const preview = sel && !axo.acc.includes(sel.id)
    ? equip(axo.acc, sel.id)
    : axo.acc;

  const saveName = () => { store.setAxoName(name); setEditing(false); };

  let action = null;
  if (sel) {
    if (selOwned) {
      const on = axo.acc.includes(sel.id);
      action = { label: on ? $t("Quitárselo") : $t("Ponérselo"), style: on ? "line" : "jade", onClick: () => { store.toggleItem(sel.id); sfx(on ? "tap" : "collect"); setSelected(null); } };
    } else if (sel.unlock.type === "shop") {
      const can = shells >= sel.unlock.price;
      action = can
        ? { label: <>{$t("Comprar por")} <Shell size={16} strokeWidth={2.6} className="inline -mt-0.5" /> {sel.unlock.price}</>, style: "gold", onClick: () => { store.buyItem(sel.id); store.toggleItem(sel.id); sfx("claim"); setSelected(null); } }
        : { label: $t("Te faltan {0} conchas", sel.unlock.price - shells), style: "off" };
    } else if (sel.unlock.type === "level") {
      action = { label: $t("Se desbloquea en el nivel {0}", sel.unlock.level), style: "off" };
    } else if (sel.unlock.type === "boss") {
      action = { label: $t("Se gana al vencer el examen final del capítulo {0}", sel.unlock.chapter), style: "off" };
    } else {
      action = { label: $t("Se gana en el cofre semanal de Misiones"), style: "off" };
    }
  }
  const btnStyle = {
    jade: "bg-[#3FD0A8] text-[#08322A]",
    gold: "text-[#3A2600] bg-gradient-to-b from-[#FFCB5C] to-[#F5B83D]",
    line: "border-[1.5px] border-white/30 text-white",
    off: "bg-white/[.06] text-[#9FB3C2] text-[15px]",
  };

  return (
    <div className="text-[#EAF2F7] px-4 pt-4 pb-28">
      <div className="flex justify-between items-center">
        <p className="text-[30px] font-extrabold">{$t("Tu Axo")}</p>
        <div className="flex items-center gap-1.5 bg-white/[.07] border border-white/10 px-2.5 py-1.5 rounded-xl text-sm font-bold">
          <Shell size={16} color="#F5B83D" strokeWidth={2.2} />{shells}
        </div>
      </div>

      {/* Escenario: tocar a Axo hace un truco */}
      <div className="relative">
        <div className="absolute left-1/2 -translate-x-1/2 top-6 w-[280px] h-[230px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(245,184,61,.28), transparent 65%)" }} />
        <AxoPlayground axo={{ ...axo, acc: preview }} level={axoLevel} size={180} showList={tab === "tricks"}
          header={
            <div className="flex flex-col items-center w-full">
              {editing ? (
                <div className="relative flex gap-2 mt-1">
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} autoFocus
                    onKeyDown={(e) => e.key === "Enter" && saveName()}
                    className="w-40 h-10 rounded-xl bg-black/25 border border-white/25 text-center font-bold outline-none" />
                  <button onClick={saveName} className="h-10 px-3 rounded-xl bg-[#3FD0A8] text-[#08322A] font-extrabold">OK</button>
                </div>
              ) : (
                <button onClick={() => { setName(axo.name); setEditing(true); }} className="relative flex items-center gap-1.5 text-2xl font-extrabold mt-1">
                  <span>{axo.name}<Tag u={playerId()} /></span> <Pencil size={15} color="#9FB3C2" strokeWidth={2.4} />
                </button>
              )}
              {editing && <p className="relative text-[12.5px] text-[#C9D6E0] text-center mt-2 px-2">{$t("Puedes cambiar tu nombre cuando quieras. Tu número {0} es solo tuyo y no cambia: así tus amigos conservan su historial contigo.", myTag())}</p>}
              <p className="relative text-[13px] text-[#9FB3C2] font-semibold">{$t("Nivel {0}", level.level)}</p>
              <div className="flex w-full mt-3 p-1 rounded-2xl bg-white/[.06] border border-white/10">
                {TABS.map(([k, l]) => (
                  <button key={k} onClick={() => setTab(k)}
                    className={`flex-1 h-9 rounded-xl text-sm font-extrabold ${tab === k ? "bg-[#EAF2F7] text-[#0D2131]" : "text-[#9FB3C2]"}`}>{l}</button>
                ))}
              </div>
              {tab === "tricks" && <p className="mt-3 text-[12.5px] text-[#9FB3C2] text-center">{$t("Cada truco es un verbo en inglés. Al subir de nivel aprende trucos nuevos.")}</p>}
            </div>
          } />
      </div>

      {tab === "style" && <>
      {action && (
        <div className="mt-3 rounded-2xl p-3 bg-white/[.06] border border-white/10">
          <p className="text-center text-sm font-bold mb-2">{sel.name} <span className="text-[#9FB3C2] font-semibold">· {SLOTS[sel.slot]}</span></p>
          <div className="flex gap-2">
            <button onClick={() => setSelected(null)} className="h-12 px-4 rounded-2xl border-[1.5px] border-white/20 text-[#C9D6E0] font-bold">{$t("Cancelar")}</button>
            <button data-nosfx onClick={action.onClick} disabled={!action.onClick}
              className={`flex-1 h-12 rounded-2xl font-extrabold ${btnStyle[action.style]}`}>{action.label}</button>
          </div>
        </div>
      )}

      {/* Colores */}
      <div className="flex justify-between items-baseline mt-5 mb-2">
        <p className="text-[17px] font-bold">{$t("Color")}</p>
        <span className="text-xs text-[#9FB3C2] font-semibold">{$t("Colores reales de ajolotes")}</span>
      </div>
      <div className="flex justify-between">
        {MORPH_UNLOCKS.map(({ id, level: need }) => {
          const m = MORPHS[id];
          const locked = axoLevel < need;
          const on = axo.morph === id;
          return (
            <button key={id} data-nosfx onClick={() => { if (!locked) { store.setMorph(id); sfx("reveal"); } else sfx("wrong"); }} className="flex flex-col items-center gap-1 w-14">
              <span className="relative w-[42px] h-[42px] rounded-full block"
                style={{ background: m.body, boxShadow: `inset 0 -6px 0 ${m.gill}`, opacity: locked ? 0.35 : 1, outline: on ? "2.5px solid #F5B83D" : "none", outlineOffset: 2 }}>
                {locked && <Lock size={14} color="#fff" strokeWidth={2.6} className="absolute inset-0 m-auto" />}
              </span>
              <span className="text-[10.5px] font-semibold" style={{ color: on ? "#fff" : "#9FB3C2" }}>{locked ? $t("Nv {0}", need) : m.name}</span>
            </button>
          );
        })}
      </div>

      {/* Accesorios */}
      <div className="flex gap-2 mt-5 mb-2.5 overflow-x-auto -mx-4 px-4 [scrollbar-width:none]">
        {FILTERS.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`shrink-0 text-[13px] font-bold px-3.5 py-1.5 rounded-full ${filter === k ? "bg-[#EAF2F7] text-[#0D2131]" : "bg-white/[.06] text-[#9FB3C2]"}`}>{l}</button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {ITEMS.filter((i) => filter === "all" || i.slot === filter).map((item) => {
          const have = isOwned(item, { owned, level: axoLevel });
          const on = axo.acc.includes(item.id);
          const isSel = selected === item.id;
          let tag;
          if (on) tag = <span className="bg-[#3FD0A8] text-[#08322A]"><Check size={11} strokeWidth={3.5} className="inline -mt-0.5" /> {$t("Puesto")}</span>;
          else if (have) tag = <span className="bg-white/10 text-[#EAF2F7]">{$t("Tuyo")}</span>;
          else if (item.unlock.type === "shop") tag = <span className="bg-[#F5B83D] text-[#5A3E00]"><Shell size={11} strokeWidth={2.6} className="inline -mt-0.5" /> {item.unlock.price}</span>;
          else if (item.unlock.type === "level") tag = <span className="bg-white/[.08] text-[#C9D6E0]"><Lock size={10} strokeWidth={2.6} className="inline -mt-0.5" /> {$t("Nv {0}", item.unlock.level)}</span>;
          else if (item.unlock.type === "boss") tag = <span className="bg-[#A88BFF]/20 text-[#CDBBFF]">{$t("⚔️ Cap. {0}", item.unlock.chapter)}</span>;
          else tag = <span className="bg-[#FF8FAB]/15 text-[#FF8FAB]"><Gift size={11} strokeWidth={2.6} className="inline -mt-0.5" /> {$t("Cofre")}</span>;
          return (
            <button key={item.id} onClick={() => setSelected(isSel ? null : item.id)}
              className="rounded-[18px] pt-2 pb-2.5 px-1.5 flex flex-col items-center border-[1.5px]"
              style={{
                background: on ? "rgba(63,208,168,.1)" : "rgba(255,255,255,.06)",
                borderColor: isSel ? "#F5B83D" : on ? "#3FD0A8" : "rgba(255,255,255,.08)",
              }}>
              <span style={{ opacity: have ? 1 : 0.45, filter: have ? "none" : "grayscale(.5)" }}>
                {["head", "face", "neck"].includes(item.slot)
                  ? <Axo morph="leucistico" acc={[item.id]} size={64} />
                  : <Axo morph="leucistico" acc={[item.id]} size={70} full />}
              </span>
              <span className="text-[11.5px] font-bold mt-0.5 text-center leading-tight">{item.name}</span>
              <span className="mt-1.5 [&>span]:text-[10.5px] [&>span]:font-extrabold [&>span]:px-2 [&>span]:py-0.5 [&>span]:rounded-full">{tag}</span>
            </button>
          );
        })}
      </div>
      </>}
    </div>
  );
}
