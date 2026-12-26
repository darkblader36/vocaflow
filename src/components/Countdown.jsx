import React, { useEffect, useState } from "react";
import { sfx } from "../lib/sound";
import { $t } from "../lib/i18n";

// 3, 2, 1, ¡Ya! encima de la pantalla; al terminar avisa una vez.
export default function Countdown({ onDone }) {
  const [count, setCount] = useState(4);
  useEffect(() => {
    if (count <= 0) { onDone(); return undefined; }
    sfx(count === 1 ? "reveal" : "tap");
    const t = setTimeout(() => setCount((c) => c - 1), count === 1 ? 650 : 600);
    return () => clearTimeout(t);
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
  if (count <= 0) return null;
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0A1A27]/70 backdrop-blur-[2px]" data-testid="countdown">
      <p className="text-[13px] font-extrabold tracking-[.2em] text-[#9FB3C2]">{$t("¿LISTO?")}</p>
      <p key={count} className="bb-banner text-[120px] font-black leading-none text-white">{count === 1 ? $t("¡Ya!") : count - 1}</p>
    </div>
  );
}
