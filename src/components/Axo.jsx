import React, { useMemo } from "react";
import { axo } from "../lib/axo";

// Dibuja a Axo. El SVG se genera en lib/axo.js (contenido fijo, sin datos del usuario).
export default function Axo({ morph = "leucistico", acc = [], expr = "happy", size = 120, className = "" }) {
  const svg = useMemo(() => axo({ morph, acc, expr, size }), [morph, acc.join(","), expr, size]);
  return <span className={`inline-block leading-none ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
