import React from "react";
import Axo from "./Axo";
import { $t } from "../lib/i18n";

// Aviso antes de salir a medias (✕) de una lección, repaso o prueba. Tocar fuera = seguir.
export default function ConfirmExit({ axo, title, text, onStay, onLeave }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onStay} role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full rounded-t-[26px] px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] text-center text-[#EAF2F7] vf-rise"
        style={{ background: "linear-gradient(180deg,#1C4A63,#0F2636)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-center"><Axo morph={axo.morph} acc={axo.acc} expr="surprised" size={104} full live /></div>
        <p className="text-xl font-extrabold mt-1">{title}</p>
        <p className="text-[14.5px] text-[#C9D6E0] mt-1.5 leading-snug">{text}</p>
        <button onClick={onStay} className="mt-5 w-full h-14 rounded-[18px] bg-[#3FD0A8] text-[#08322A] text-[17px] font-extrabold">{$t("Seguir aquí")}</button>
        <button onClick={onLeave} className="mt-2 w-full h-12 rounded-[18px] text-[15px] font-bold text-[#FF8FAB]">{$t("Salir")}</button>
      </div>
    </div>
  );
}
