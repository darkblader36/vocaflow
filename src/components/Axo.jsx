import React, { useMemo } from "react";
import { axo } from "../lib/axo";

// Dibuja a Axo. El SVG se genera en lib/axo.js (contenido fijo, sin datos del usuario).
// full: cuerpo completo con patas y cola. live: respira, mueve la cola y parpadea.
// trick: animación de un truco (ver lib/tricks.js); cambia la clave para repetirla.
export default function Axo({ morph = "leucistico", acc = [], expr = "happy", size = 120, full = false, live = false, trick = null, className = "" }) {
  const svg = useMemo(() => axo({ morph, acc, expr, size, full }), [morph, acc.join(","), expr, size, full]);
  const cls = [live && "axo-live", trick && `axo-t-${trick}`, className].filter(Boolean).join(" ");
  return <span className={`inline-block leading-none ${cls}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
