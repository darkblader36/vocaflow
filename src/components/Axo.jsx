import React, { useMemo } from "react";
import { axo } from "../lib/axo";

// Dibuja a Axo. El SVG se genera en lib/axo.js (contenido fijo, sin datos del usuario).
// full: cuerpo completo con patas y cola. live: respira, mueve la cola y parpadea.
// trick: animación de un truco (ver lib/tricks.js); cambia la clave para repetirla.
// En modo full la cara se elige con data-face, así cambia sin reiniciar la animación del truco.
export default function Axo({ morph = "leucistico", acc = [], expr = "happy", size = 120, full = false, live = false, trick = null, mirror = false, className = "" }) {
  const svg = useMemo(() => axo({ morph, acc, expr: full ? "happy" : expr, size, full, mirror, sparkles: expr === "celebrate" && !trick }),
    [morph, acc.join(","), full ? "" : expr, size, full, mirror, expr === "celebrate" && !trick]);
  const cls = [full && "axo-full", live && "axo-live", trick && `axo-t-${trick}`, className].filter(Boolean).join(" ");
  return (
    <span className={`inline-block leading-none ${cls}`} data-face={full ? expr : undefined}
      data-pose={full && expr === "celebrate" && !trick ? "up" : undefined} dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
