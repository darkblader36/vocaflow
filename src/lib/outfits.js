// Ropa y disfraces de Axo (cuerpo completo). Cada prenda aporta capas que axo.js coloca en la parte
// del cuerpo correspondiente, así se mueven con las animaciones (brazos, patas, cola, cabeza):
//   back   detrás del tronco (alas, púas)        torso  sobre el tronco y la panza
//   armL / armR  sobre cada brazo (mangas)         legL / legR  sobre cada pata (botas, patas de disfraz)
//   tail   sobre la cola                           head   delante de la cabeza (capucha, orejas)
//   mini   versión para el Axo pequeño (solo cabeza y tronco simple: iconos y tarjetas compartibles)

const TORSO = "M68 126 C60 146 50 160 50 188 C50 216 72 232 100 232 C128 232 150 216 150 188 C150 160 140 146 132 126 Z";
const TAIL = "M128 200 C160 204 196 206 224 176 C236 164 244 172 236 186 C218 222 170 236 124 228 Z";
const SHIRT = "M66 130 C58 148 50 162 50 186 L50 196 Q100 210 150 196 L150 186 C150 162 142 148 134 130 Z";
const PANTS = "M50 196 Q100 210 150 196 C150 216 128 232 100 232 C72 232 50 216 50 196 Z";
const HOOD = "M33 84 C33 40 66 36 100 36 C134 36 167 40 167 84 C152 70 128 63 100 63 C72 63 48 70 33 84 Z";

const sleeves = (c, line = "") => ({
  armL: `<ellipse cx="55" cy="176" rx="12" ry="10.5" transform="rotate(24 55 176)" fill="${c}"/>${line && `<path d="M47 183 Q55 187 63 180" stroke="${line}" stroke-width="2.5" fill="none"/>`}`,
  armR: `<ellipse cx="145" cy="176" rx="12" ry="10.5" transform="rotate(-24 145 176)" fill="${c}"/>${line && `<path d="M153 183 Q145 187 137 180" stroke="${line}" stroke-width="2.5" fill="none"/>`}`,
});
const miniTorso = (c, extra = "") => `<path d="M58 152 Q100 136 142 152 Q146 166 136 176 Q100 184 64 176 Q54 166 58 152 Z" fill="${c}"/>${extra}`;

// Disfraz: recolorea todo el cuerpo (tronco, brazos, patas, cola) y pone capucha con orejas.
function costume({ color, belly, line, pattern = {}, head = "", back = "", torsoExtra = "", tailExtra = "" }) {
  const paw = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${color}"/>`).join("");
  return {
    back,
    torso: `<path d="${TORSO}" fill="${color}"/>${belly ? `<ellipse cx="100" cy="194" rx="31" ry="31" fill="${belly}"/>` : ""}${pattern.torso || ""}${torsoExtra}`,
    armL: `<ellipse cx="50" cy="186" rx="10" ry="19.5" transform="rotate(24 50 186)" fill="${color}" stroke="${line}" stroke-width="3"/>${paw([[39, 200], [45, 205], [52, 205]])}`,
    armR: `<ellipse cx="150" cy="186" rx="10" ry="19.5" transform="rotate(-24 150 186)" fill="${color}" stroke="${line}" stroke-width="3"/>${paw([[161, 200], [155, 205], [148, 205]])}`,
    legL: `<ellipse cx="72" cy="232" rx="18.5" ry="10.5" fill="${color}" stroke="${line}" stroke-width="2.5"/>${paw([[56, 236], [62, 241], [70, 242]])}`,
    legR: `<ellipse cx="128" cy="232" rx="18.5" ry="10.5" fill="${color}" stroke="${line}" stroke-width="2.5"/>${paw([[144, 236], [138, 241], [130, 242]])}`,
    tail: `<path d="${TAIL}" fill="${color}"/>${pattern.tail || ""}${tailExtra}`,
    head: `<path d="${HOOD}" fill="${color}" stroke="${line}" stroke-width="2"/>${pattern.hood || ""}${head}`,
    mini: miniTorso(color, belly ? `<ellipse cx="100" cy="165" rx="28" ry="13" fill="${belly}"/>` : "") ,
  };
}

const star = (x, y, s, c) => `<path transform="translate(${x},${y}) scale(${s})" d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill="${c}"/>`;

export const OUTFITS = {
  // ----- Pecho -----
  tshirt: { ...sleeves("#3FD0A8", "#2FB592"),
    torso: `<path d="${SHIRT}" fill="#3FD0A8"/><path d="M88 142 L100 156 L112 142" stroke="#2FB592" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    mini: miniTorso("#3FD0A8") },
  stripes: { ...sleeves("#F7F8FC", "#2B4C9A"),
    torso: `<path d="${SHIRT}" fill="#F7F8FC"/>${[156, 170, 184, 198].map((y) => `<path d="M52 ${y} Q100 ${y + 10} 148 ${y}" stroke="#2B4C9A" stroke-width="5" fill="none"/>`).join("")}`,
    mini: miniTorso("#F7F8FC", `<path d="M60 158 Q100 166 140 158 M58 170 Q100 178 142 170" stroke="#2B4C9A" stroke-width="4" fill="none"/>`) },
  sport: { ...sleeves("#F5B83D", "#E0A42E"),
    torso: `<path d="${SHIRT}" fill="#F5B83D"/><path d="M58 160 L142 160" stroke="#E4573D" stroke-width="5"/><text x="100" y="192" text-anchor="middle" font-size="26" font-weight="900" font-family="system-ui,sans-serif" fill="#7A2E00">10</text>`,
    mini: miniTorso("#F5B83D", `<text x="100" y="172" text-anchor="middle" font-size="18" font-weight="900" font-family="system-ui,sans-serif" fill="#7A2E00">10</text>`) },
  hoodie: { armL: `<ellipse cx="51" cy="184" rx="11.5" ry="19" transform="rotate(24 51 184)" fill="#FF8FAB"/><path d="M40 196 Q46 203 54 199" stroke="#E86F8F" stroke-width="4" fill="none"/>`,
    armR: `<ellipse cx="149" cy="184" rx="11.5" ry="19" transform="rotate(-24 149 184)" fill="#FF8FAB"/><path d="M160 196 Q154 203 146 199" stroke="#E86F8F" stroke-width="4" fill="none"/>`,
    torso: `<path d="M66 130 C58 148 50 162 50 186 L50 204 Q100 218 150 204 L150 186 C150 162 142 148 134 130 Z" fill="#FF8FAB"/>
      <path d="M74 186 Q100 180 126 186 L122 204 Q100 208 78 204 Z" fill="#E86F8F"/><path d="M92 146 L90 166 M108 146 L110 166" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>`,
    mini: miniTorso("#FF8FAB") },
  vest: { torso: `<path d="M66 130 C58 148 50 162 50 186 L50 198 Q70 204 86 204 L86 150 Q86 140 80 134 Z" fill="#B89B62"/><path d="M134 130 C142 148 150 162 150 186 L150 198 Q130 204 114 204 L114 150 Q114 140 120 134 Z" fill="#B89B62"/>
      <rect x="58" y="170" width="18" height="14" rx="3" fill="#9C8250"/><rect x="124" y="170" width="18" height="14" rx="3" fill="#9C8250"/><circle cx="122" cy="156" r="5" fill="#F5B83D"/>`,
    mini: `<path d="M58 152 Q74 146 84 148 L84 178 Q70 178 64 176 Q54 166 58 152 Z M142 152 Q126 146 116 148 L116 178 Q130 178 136 176 Q146 166 142 152 Z" fill="#B89B62"/>` },
  // ----- Abajo -----
  shorts: { torso: `<path d="${PANTS}" fill="#4A78C8"/><path d="M100 206 L100 230" stroke="#3A62A8" stroke-width="3"/><path d="M52 198 Q100 212 148 198" stroke="#3A62A8" stroke-width="4" fill="none"/>`,
    mini: `<path d="M56 168 Q100 180 144 168 Q140 182 100 186 Q60 182 56 168 Z" fill="#4A78C8"/>` },
  skirt: { torso: `<path d="M52 196 Q100 208 148 196 L160 238 Q100 250 40 238 Z" fill="#FF6B81"/>${[[64, 220], [86, 232], [110, 226], [134, 232], [146, 216], [96, 212]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#FFF4D6"/><circle cx="${x}" cy="${y}" r="1.6" fill="#F5B83D"/>`).join("")}`,
    mini: `<path d="M56 168 Q100 180 144 168 L150 186 Q100 194 50 186 Z" fill="#FF6B81"/>` },
  boots: { legL: `<ellipse cx="72" cy="233" rx="20" ry="11.5" fill="#F5D33D"/><rect x="58" y="218" width="28" height="12" rx="5" fill="#F5D33D"/><path d="M58 222 L86 222" stroke="#E0B82A" stroke-width="3"/>`,
    legR: `<ellipse cx="128" cy="233" rx="20" ry="11.5" fill="#F5D33D"/><rect x="114" y="218" width="28" height="12" rx="5" fill="#F5D33D"/><path d="M114 222 L142 222" stroke="#E0B82A" stroke-width="3"/>`,
    mini: "" },
  // ----- Cola -----
  tailbow: { tail: `<g transform="translate(166 214) rotate(-10)"><path d="M0 0 L-16 -11 L-16 11 Z M0 0 L16 -11 L16 11 Z" fill="#E4573D"/><circle r="5" fill="#B8402B"/></g>`, mini: "" },
  tailrings: { tail: `<path d="M158 203 L156 231" stroke="#6CC4FF" stroke-width="7" stroke-linecap="round"/><path d="M186 206 L186 226" stroke="#F5B83D" stroke-width="7" stroke-linecap="round"/><path d="M211 192 L214 212" stroke="#A88BFF" stroke-width="7" stroke-linecap="round"/>`, mini: "" },
  tailstars: { tail: star(164, 216, 0.9, "#F5B83D") + star(192, 214, 0.75, "#FFF1B8") + star(216, 198, 0.65, "#F5B83D") + star(232, 178, 0.5, "#FFF1B8"), mini: "" },
  // ----- Disfraces -----
  cat: costume({ color: "#A7AEBD", belly: "#EEF0F5", line: "rgba(30,33,64,.18)",
    pattern: {
      torso: `<path d="M54 160 L68 164 M52 176 L64 178 M146 160 L132 164 M148 176 L136 178" stroke="#7C8396" stroke-width="4" stroke-linecap="round"/>`,
      tail: [158, 184, 208].map((x) => `<path d="M${x} ${x > 200 ? 192 : 204} L${x - 3} ${x > 200 ? 212 : 228}" stroke="#7C8396" stroke-width="6" stroke-linecap="round"/>`).join(""),
      hood: `<path d="M92 40 L96 52 M100 38 L100 52 M108 40 L104 52" stroke="#7C8396" stroke-width="4" stroke-linecap="round"/>`,
    },
    head: `<path d="M46 56 L52 14 L82 40 Z" fill="#A7AEBD"/><path d="M53 48 L56 26 L72 40 Z" fill="#FFB8C8"/><path d="M154 56 L148 14 L118 40 Z" fill="#A7AEBD"/><path d="M147 48 L144 26 L128 40 Z" fill="#FFB8C8"/>
      <path d="M46 112 L22 106 M46 118 L22 120 M154 112 L178 106 M154 118 L178 120" stroke="#5A6070" stroke-width="2.5" stroke-linecap="round"/><path d="M96 102 L104 102 L100 107 Z" fill="#FF8FAB"/>` }),
  cow: costume({ color: "#FAFAF7", belly: "#FFD1DC", line: "rgba(30,33,64,.18)",
    pattern: {
      torso: `<path d="M56 150 Q66 140 76 152 Q72 166 58 162 Z M128 168 Q142 160 146 176 Q138 186 128 180 Z" fill="#2B2B2B"/>`,
      tail: `<path d="M170 206 Q182 200 190 210 Q182 222 170 216 Z M212 186 Q222 182 224 192 Q216 198 212 192 Z" fill="#2B2B2B"/>`,
      hood: `<path d="M118 42 Q134 40 140 54 Q128 62 118 54 Z" fill="#2B2B2B"/>`,
    },
    head: `<path d="M74 40 Q70 22 80 16 Q80 28 86 36 Z M126 40 Q130 22 120 16 Q120 28 114 36 Z" fill="#F1E3C4"/>
      <ellipse cx="34" cy="64" rx="17" ry="8" transform="rotate(-25 34 64)" fill="#FAFAF7" stroke="rgba(30,33,64,.18)" stroke-width="2"/><ellipse cx="34" cy="64" rx="10" ry="4" transform="rotate(-25 34 64)" fill="#FFB8C8"/>
      <ellipse cx="166" cy="64" rx="17" ry="8" transform="rotate(25 166 64)" fill="#FAFAF7" stroke="rgba(30,33,64,.18)" stroke-width="2"/><ellipse cx="166" cy="64" rx="10" ry="4" transform="rotate(25 166 64)" fill="#FFB8C8"/>`,
    torsoExtra: `<path d="M90 148 Q100 154 110 148 L114 166 Q100 172 86 166 Z" fill="#F5B83D" stroke="#C98B1E" stroke-width="2"/><circle cx="100" cy="168" r="3.5" fill="#8A5A12"/>` }),
  bee: costume({ color: "#FFCE3A", belly: null, line: "rgba(30,33,64,.2)",
    back: `<ellipse cx="54" cy="150" rx="26" ry="15" transform="rotate(-30 54 150)" fill="rgba(235,248,255,.85)" stroke="#BFE3F5" stroke-width="2.5"/><ellipse cx="146" cy="150" rx="26" ry="15" transform="rotate(30 146 150)" fill="rgba(235,248,255,.85)" stroke="#BFE3F5" stroke-width="2.5"/>`,
    pattern: {
      torso: [[170, 52, 148], [194, 51, 149], [216, 62, 138]].map(([y, a, b]) => `<path d="M${a} ${y} Q100 ${y + 10} ${b} ${y}" stroke="#2B2433" stroke-width="10" fill="none"/>`).join(""),
      tail: `<path d="M162 203 L160 231 M192 204 L193 224" stroke="#2B2433" stroke-width="9"/><path d="M226 172 C236 164 244 172 236 186 L228 182 Z" fill="#2B2433"/>`,
    },
    head: `<path d="M84 40 Q78 22 70 10 M116 40 Q122 22 130 10" stroke="#2B2433" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="70" cy="10" r="6" fill="#2B2433"/><circle cx="130" cy="10" r="6" fill="#2B2433"/>
      <path d="M60 50 Q100 40 140 50" stroke="#2B2433" stroke-width="8" fill="none"/>` }),
  dino: costume({ color: "#5CC46A", belly: "#C9EFA8", line: "rgba(30,33,64,.18)",
    pattern: {
      tail: [[150, 202], [172, 204], [194, 203], [214, 192], [230, 174]].map(([x, y]) => `<path d="M${x - 7} ${y + 2} L${x} ${y - 12} L${x + 7} ${y + 1} Z" fill="#F5B83D"/>`).join(""),
      torso: `<circle cx="62" cy="168" r="4" fill="#3E9A4E"/><circle cx="140" cy="172" r="5" fill="#3E9A4E"/><circle cx="134" cy="152" r="3" fill="#3E9A4E"/>`,
    },
    head: [[56, 44], [76, 32], [100, 28], [124, 32], [144, 44]].map(([x, y]) => `<path d="M${x - 9} ${y + 6} L${x} ${y - 14} L${x + 9} ${y + 6} Z" fill="#F5B83D"/>`).join("") }),
};

// Prendas en orden de dibujo (lo de abajo primero): disfraz, pantalones/falda, playera.
export const OUTFIT_ORDER = ["cat", "cow", "bee", "dino", "boots", "shorts", "skirt", "tshirt", "stripes", "sport", "hoodie", "vest", "tailbow", "tailrings", "tailstars"];
export function outfitLayers(acc) {
  const out = { back: "", torso: "", armL: "", armR: "", legL: "", legR: "", tail: "", head: "", mini: "" };
  for (const id of OUTFIT_ORDER) {
    if (!acc.includes(id)) continue;
    const o = OUTFITS[id];
    for (const k of Object.keys(out)) if (o[k]) out[k] += o[k];
  }
  return out;
}
