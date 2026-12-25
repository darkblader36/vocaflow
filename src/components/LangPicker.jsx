import React from "react";
import { LANGS, lang, setLang } from "../lib/i18n";

// Idioma del usuario y, con él, el curso. Cada idioma se muestra en su propio nombre; abajo, el curso del elegido.
export default function LangPicker({ className = "" }) {
  return (
    <div className={className}>
      <div className="grid grid-cols-4 gap-1.5">
        {Object.entries(LANGS).map(([code, l]) => (
          <button key={code} onClick={() => setLang(code)} aria-pressed={code === lang} aria-label={`${l.name}: ${l.course}`} lang={code}
            className={`rounded-xl px-1 py-1.5 text-[12px] leading-tight font-bold border ${code === lang ? "bg-[#3FD0A8] text-[#0B1C29] border-[#3FD0A8]" : "border-white/15 text-[#C9D6E0]"}`}>
            <span className="block text-lg leading-none mb-0.5">{l.flag}</span>
            {l.name}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[12px] font-semibold text-[#3FD0A8]">{LANGS[lang].course}</p>
    </div>
  );
}
