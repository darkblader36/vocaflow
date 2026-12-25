import React from "react";
import { LANGS, lang, setLang } from "../lib/i18n";

// Idioma del usuario y, con él, el curso. Cada idioma se muestra en su propio nombre.
export default function LangPicker({ className = "" }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {Object.entries(LANGS).map(([code, l]) => (
        <button key={code} onClick={() => setLang(code)} aria-pressed={code === lang} lang={code}
          className={`rounded-xl px-3.5 py-2 text-sm font-bold border ${code === lang ? "bg-[#3FD0A8] text-[#0B1C29] border-[#3FD0A8]" : "border-white/15 text-[#C9D6E0]"}`}>
          {l.flag} {l.name}
          <span className="block text-[11px] font-semibold opacity-75">{l.course}</span>
        </button>
      ))}
    </div>
  );
}
