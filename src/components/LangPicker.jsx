import React, { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { $t, LANGS, lang, setLang } from "../lib/i18n";

const FLAG = { en: "🇺🇸", es: "🇲🇽", fr: "🇫🇷", de: "🇩🇪", ja: "🇯🇵", it: "🇮🇹", ko: "🇰🇷" }; // bandera del idioma que se aprende

const Side = ({ label, flag, name, strong }) => (
  <span className="flex-1 min-w-0 flex items-center gap-2">
    <span className="text-2xl leading-none">{flag}</span>
    <span className="min-w-0 text-left leading-tight">
      <span className="block text-[11px] font-semibold text-[#9FB3C2]">{label}</span>
      <span className={`block text-[14px] font-bold ${strong ? "text-[#3FD0A8]" : "text-white"}`}>{name}</span>
    </span>
  </span>
);

const Course = ({ l }) => (
  <>
    <Side label={l.speak} flag={l.flag} name={l.name} />
    <ArrowRight size={18} color="#9FB3C2" className="shrink-0" />
    <Side label={l.learn} flag={FLAG[l.teaches]} name={l.course} strong />
  </>
);

// Curso actual ("Hablo Español → Aprendo Inglés") y, al tocar Cambiar, todos los cursos, cada uno en su propio idioma.
export default function LangPicker({ className = "" }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={className}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full rounded-2xl border border-[#3FD0A8] bg-[#3FD0A8]/10 px-3 pt-2.5 pb-2">
        <span className="flex items-center gap-2"><Course l={LANGS[lang]} /></span>
        <span className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-center gap-1 text-[12px] font-bold text-[#C9D6E0]">
          🌐 {$t("Cambiar")} <ChevronDown size={14} className={open ? "rotate-180" : ""} />
        </span>
      </button>
      {open && (
        <div className="mt-2 space-y-1.5">
          {Object.entries(LANGS).filter(([code]) => code !== lang).map(([code, l]) => (
            <button key={code} lang={l.locale} onClick={() => setLang(code)} className="w-full flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2">
              <Course l={l} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
