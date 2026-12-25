import React from "react";
import { tagOf } from "../lib/player";

// Número del jugador junto a su nombre: Axozer#4358.
export default function Tag({ u }) {
  return u ? <span className="text-[.72em] font-semibold text-[#9FB3C2]">{tagOf(u)}</span> : null;
}
