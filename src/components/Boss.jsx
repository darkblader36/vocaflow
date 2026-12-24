import React, { useMemo } from "react";
import { bossSvg } from "../lib/bosses";

// Dibuja al jefe de un capítulo (lib/bosses.js). face: angry | laugh | hit | dizzy | defeated.
// live: respira, mueve la capa y la cola, la gema brilla. silhouette: sombra negra (jefe aún no alcanzado).
export default function Boss({ chapter, size = 160, face = "angry", live = false, head = false, silhouette = false, className = "", style }) {
  const svg = useMemo(() => bossSvg(chapter, { size, head }), [chapter, size, head]);
  const cls = ["boss-rig", `boss-c${chapter}`, live && "boss-live", className].filter(Boolean).join(" ");
  return (
    <span className={`inline-block leading-none ${cls}`} data-bface={face}
      style={{ ...(silhouette ? { filter: "brightness(0) drop-shadow(0 0 6px rgba(255,143,171,.35))", opacity: 0.85 } : null), ...style }}
      dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
