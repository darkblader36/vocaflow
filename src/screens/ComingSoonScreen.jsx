import React from "react";
import Axo from "../components/Axo";

export default function ComingSoonScreen({ title, text, axo }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-8 text-center text-[#EAF2F7] pb-24">
      <Axo morph={axo.morph} acc={axo.acc} size={140} />
      <p className="text-2xl font-extrabold">{title}</p>
      <p className="text-sm text-[#9FB3C2]">{text}</p>
      <span className="mt-2 text-xs font-bold tracking-[.14em] text-[#F5B83D]">PRÓXIMAMENTE</span>
    </div>
  );
}
