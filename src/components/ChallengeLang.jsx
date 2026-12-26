import React from "react";
import { LANGS, $t, lang, languageName } from "../lib/i18n";
import { FLAG } from "../lib/challenge";
import { langTag, myCourses, friendPlan } from "../lib/course";

const nameOf = (l) => languageName(LANGS[l].teaches);
const WARN = "text-[13px] text-[#FFC37A] font-bold mt-2 leading-snug";
const INFO = "text-[13px] text-[#BFF3E3] font-bold mt-2 leading-snug";

// "🇯🇵 Reto en japonés"
export const LangPill = ({ l }) => (
  <span data-testid="lang-pill" className="inline-block mt-2.5 rounded-full px-3.5 py-1.5 text-[14px] font-extrabold text-white bg-[#6CC4FF]/15 border border-[#6CC4FF]/45">
    {FLAG[LANGS[l].teaches]} {$t("Reto en {0}", nameOf(l))}
  </span>
);

// Antes de aceptar: en qué idioma es y qué significa para mí.
export function JoinLang({ l, plan, name }) {
  if (!LANGS[l]) return null; // enlaces viejos sin idioma
  return (
    <>
      {plan.kind === "own"
        ? <span data-testid="lang-pill" className="inline-block mt-2.5 rounded-full px-3.5 py-1.5 text-[14px] font-extrabold text-white bg-[#6CC4FF]/15 border border-[#6CC4FF]/45">🌎 {$t("Cada quien en su idioma")}</span>
        : <LangPill l={l} />}
      {plan.kind === "mine" && <p className={INFO}>{$t("También lo estás aprendiendo: juegas sin cambiar de curso.")}</p>}
      {plan.kind === "new" && <p className={WARN}>{$t("No estás aprendiendo este idioma, así que será más difícil. Tú decides si aceptas.")}</p>}
      {plan.kind === "own" && <p className={WARN}>{$t("{0} juega en {1} y tú en {2}: son las mismas palabras, cada quien en el idioma que aprende.", name, langTag(l), langTag(lang))}</p>}
    </>
  );
}

// Aviso para quien reta (null si no hay nada que avisar o no se sabe qué aprende su amigo).
export function friendNote(friend, l) {
  const plan = friendPlan(friend, l);
  if (plan === "new") return $t("{0} no está aprendiendo este idioma: le será más difícil.", friend.name);
  if (plan === "own") return $t("{0} no tiene curso de este idioma: cada quien jugará en el suyo.", friend.name);
  return null;
}

// Al crear un reto: el idioma (el del curso abierto; si aprende varios, se puede cambiar) y si su amigo también lo aprende.
export function PickLang({ value, onChange, friend }) {
  const mine = myCourses();
  const list = mine.some((l) => LANGS[l].teaches === LANGS[value].teaches) ? mine : [value, ...mine];
  const note = friend && friendNote(friend, value);
  const common = note ? list.find((l) => friendPlan(friend, l) === "ok") : null;
  const isOn = (l) => LANGS[l].teaches === LANGS[value].teaches;
  return (
    <div className="w-full mt-1 text-center">
      {list.length === 1 ? <LangPill l={value} /> : (
        <>
          <p className="text-[12.5px] font-bold text-[#9FB3C2] mt-2.5">{$t("Idioma del reto:")}</p>
          <div className="flex flex-wrap justify-center gap-1.5 mt-1.5">
            {list.map((l) => (
              <button key={l} onClick={() => onChange(l)} aria-pressed={isOn(l)} className="h-9 rounded-full px-3 text-[13.5px] font-extrabold border"
                style={isOn(l) ? { background: "rgba(108,196,255,.2)", borderColor: "#6CC4FF", color: "#fff" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.14)", color: "#C9D6E0" }}>
                {langTag(l)}
              </button>
            ))}
          </div>
        </>
      )}
      {note && <p className={WARN}>{note}</p>}
      {common && <p className={INFO}>{$t("Los dos aprenden {0}: elígelo para jugar parejo.", langTag(common))}</p>}
      {friend && !note && friendPlan(friend, value) === "ok" && <p className={INFO}>{$t("{0} también lo está aprendiendo.", friend.name)}</p>}
    </div>
  );
}
