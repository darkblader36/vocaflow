// Jefes de capítulo dibujados como personajes propios (no emojis), con el mismo estilo de "rig" que Axo:
// cada parte tiene su clase (bs-head, bs-arm-l, bs-cape…) y se anima desde index.css.
// La cara se elige con data-bface en el contenedor (angry, laugh, hit, dizzy, defeated), así cambia
// a mitad de una animación sin reiniciarla. Todos miran a la IZQUIERDA (hacia Axo).
// Contenido fijo (sin datos del usuario).

// Para agregar un jefe: su función de dibujo en BOSS_ART con la clave del número de capítulo.
// Siluetas en el mapa para los jefes que aún no alcanzas: se encienden cuando todos estén diseñados.
export const SHOW_BOSS_SILHOUETTES = false;

const FACES = ["angry", "laugh", "hit", "dizzy", "defeated"];

// ——— Capítulo 1: Guardián del Lago ———
// Tortuga caimán anciana y guerrera: caparazón con púas y musgo, capa rasgada, corona de hierro,
// ojos ámbar que brillan, cicatriz y tridente de madera de naufragio con una gema verde.
function guardian(uid) {
  const g = (id) => `${uid}${id}`;
  const skin = "#5C7A4E", skinD = "#3E5636", line = "#1A2416";
  const claw = (x, y) => `<path d="M${x} ${y} l-7 2 l6 -6 Z" fill="#E8E0C8" stroke="${line}" stroke-width="1"/>`;
  const spike = (x1, y1, x2, y2, tx, ty) =>
    `<path d="M${x1} ${y1} L${tx} ${ty} L${x2} ${y2} Z" fill="#1C2614" stroke="${line}" stroke-width="1.5"/><path d="M${(x1 + tx) / 2} ${(y1 + ty) / 2} L${tx} ${ty}" stroke="#5F7A48" stroke-width="1.2"/>`;

  const faces = {
    angry: `
      <path d="M48 64 Q58 78 70 77 Q82 75 86 66 Q66 72 48 64Z" fill="${skinD}" stroke="${line}" stroke-width="2"/>
      <path d="M52 65 l2 7 l3 -6Z M64 68 l2 7 l3 -7Z" fill="#F4EEDC"/>
      <circle cx="59" cy="45" r="9" fill="#FFB627" opacity=".25"/><circle cx="83" cy="43" r="10" fill="#FFB627" opacity=".25"/>
      <ellipse cx="59" cy="45" rx="6" ry="4.6" fill="#FFC23A" stroke="${line}" stroke-width="1.5"/><rect x="58" y="41" width="2.2" height="8" rx="1" fill="#2A0A00"/>
      <ellipse cx="83" cy="43" rx="7" ry="5.2" fill="#FFC23A" stroke="${line}" stroke-width="1.5"/><rect x="81.8" y="38.6" width="2.4" height="9" rx="1" fill="#2A0A00"/>
      <path d="M49 36 L67 42" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M95 33 L75 39" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`,
    laugh: `
      <path d="M46 64 Q50 86 68 88 Q84 86 88 66 Q66 72 46 64Z" fill="#5A0F1E" stroke="${line}" stroke-width="2"/>
      <path d="M54 80 Q66 74 78 80 Q70 86 60 85Z" fill="#C2415A"/>
      <path d="M52 65 l2 7 l3 -6Z M64 68 l2 7 l3 -7Z M76 68 l2 6 l2 -6Z" fill="#F4EEDC"/>
      <path d="M52 47 Q59 40 66 46" stroke="#FFC23A" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M76 45 Q83 37 91 44" stroke="#FFC23A" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M49 37 L66 40" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M95 32 L76 36" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`,
    hit: `
      <path d="M48 64 Q60 76 72 74 Q82 72 86 66 Q66 72 48 64Z" fill="${skinD}" stroke="${line}" stroke-width="2"/>
      <path d="M52 66 h30" stroke="#F4EEDC" stroke-width="3"/>
      <path d="M53 41 L64 45 L53 49" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M90 38 L78 43 L90 48" stroke="${line}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M50 34 L66 39" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M95 31 L77 37" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`,
    dizzy: `
      <path d="M48 64 Q58 80 70 79 Q82 76 86 66 Q66 72 48 64Z" fill="${skinD}" stroke="${line}" stroke-width="2"/>
      <path d="M62 72 Q60 86 66 88 Q72 86 70 74Z" fill="#E86A86" stroke="${line}" stroke-width="1.5"/>
      <path d="M59 45 m-5 0 a5 5 0 1 1 5 5 a3.4 3.4 0 1 1 -3.4 -3.4 a1.8 1.8 0 1 1 1.8 1.8" stroke="#FFC23A" stroke-width="2" fill="none"/>
      <path d="M83 43 m-6 0 a6 6 0 1 1 6 6 a4 4 0 1 1 -4 -4 a2 2 0 1 1 2 2" stroke="#FFC23A" stroke-width="2.2" fill="none"/>
      <path d="M50 34 Q58 30 66 35" stroke="${line}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M94 30 Q85 27 76 33" stroke="${line}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    defeated: `
      <path d="M48 66 Q56 72 62 68 Q68 74 74 69 Q80 74 86 67 Q66 80 48 66Z" fill="${skinD}" stroke="${line}" stroke-width="2"/>
      <path d="M53 47 Q59 50 65 47" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M77 45 Q83 49 89 45" stroke="${line}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M51 41 L65 37" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/><path d="M93 38 L78 34" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M100 30 q4 7 0 10 q-4 -3 0 -10Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1"/>`,
  };

  return `
  <defs>
    <radialGradient id="${g("orb")}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E6FFF2"/><stop offset=".45" stop-color="#7CFFB2"/><stop offset="1" stop-color="#7CFFB2" stop-opacity="0"/></radialGradient>
    <linearGradient id="${g("shell")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46583A"/><stop offset="1" stop-color="#232E1C"/></linearGradient>
    <linearGradient id="${g("cape")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A2460"/><stop offset="1" stop-color="#2A0F30"/></linearGradient>
    <linearGradient id="${g("belly")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDB27A"/><stop offset="1" stop-color="#9A7E4C"/></linearGradient>
  </defs>
  <ellipse cx="108" cy="192" rx="64" ry="7" fill="rgba(0,0,0,.35)"/>
  <g class="bs-tail"><path d="M146 164 Q178 166 190 186 Q168 186 142 176Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/>
    <path d="M158 170 l4 -6 l3 7 M170 175 l4 -6 l3 8" stroke="${line}" stroke-width="2" fill="#1C2614"/></g>
  <g class="bs-leg-r"><path d="M114 148 Q110 176 114 188 L142 188 Q144 168 138 148Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/>${claw(115, 188)}${claw(123, 189)}</g>
  <g class="bs-upper">
    <g class="bs-cape"><path d="M84 70 Q140 58 170 92 Q184 132 180 180 L170 170 L162 186 L152 172 L142 188 L132 174 L122 186 Q104 138 84 70Z" fill="url(#${g("cape")})" stroke="#16061A" stroke-width="2.5"/>
      <path d="M150 100 Q160 140 156 168 M132 96 Q140 140 138 172" stroke="#2A0F30" stroke-width="2.5" fill="none" opacity=".7"/></g>
    <g class="bs-arm-r"><path d="M112 92 Q132 104 136 126 Q130 134 124 128 Q118 112 104 104Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/>${claw(126, 132)}${claw(132, 130)}</g>
    <g class="bs-shell">
      <path d="M94 64 Q158 50 172 108 Q178 156 134 166 Q104 172 96 150Z" fill="url(#${g("shell")})" stroke="${line}" stroke-width="3"/>
      <path d="M112 74 L134 70 L146 88 L134 104 L112 102 L104 86Z M134 104 L146 88 L164 104 L160 126 L142 128Z M112 102 L134 104 L142 128 L128 146 L108 136Z M142 128 L160 126 L162 148 L144 156 L128 146Z" fill="none" stroke="#5F7A48" stroke-width="2" opacity=".75"/>
      ${spike(124, 58, 138, 58, 132, 42)}${spike(146, 66, 158, 76, 160, 56)}${spike(164, 88, 170, 102, 182, 88)}${spike(172, 116, 172, 132, 188, 124)}${spike(168, 144, 160, 156, 180, 160)}
      <path d="M118 80 q6 -6 12 0 q-2 6 -12 0Z M150 132 q6 -5 11 1 q-4 5 -11 -1Z M120 140 q5 -4 9 1 q-4 4 -9 -1Z" fill="#6FA048" opacity=".85"/>
    </g>
    <g class="bs-body">
      <path d="M66 84 Q58 120 70 154 Q90 168 112 156 Q122 120 112 82 Q88 72 66 84Z" fill="url(#${g("belly")})" stroke="#5E4A28" stroke-width="2.5"/>
      <path d="M66 102 Q90 108 114 100 M64 120 Q90 126 116 118 M66 138 Q90 144 114 136" stroke="#7A6236" stroke-width="2" fill="none"/>
      <path d="M90 104 l4 9 l-5 7 l4 9" stroke="#5E4A28" stroke-width="1.6" fill="none"/>
      <path d="M66 86 Q88 100 112 86" stroke="#2A1A10" stroke-width="2.2" fill="none"/>
      <path d="M72 90 l2 8 l3 -7Z M80 94 l2 9 l3 -8Z M96 94 l2 9 l3 -9Z M104 90 l2 8 l3 -8Z" fill="#F4EEDC" stroke="#2A1A10" stroke-width=".8"/>
      <path d="M86 95 l3 10 l3 -10Z" fill="#7CFFB2" stroke="#1F5E3E" stroke-width="1"/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 34 L56 192" stroke="#3E2814" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M44 34 L56 192" stroke="#6E4A28" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M47 70 l4 -2 M50 120 l4 -1 M53 160 l4 -2" stroke="#3E2814" stroke-width="2"/>
        <path d="M28 30 Q44 38 62 26 L60 32 Q44 44 30 36Z" fill="#8B6A3A" stroke="#3E2814" stroke-width="1.8"/>
        <path d="M30 34 L24 10 L32 22Z M45 36 L43 4 L50 26Z M60 30 L64 8 L56 24Z" fill="#A9A08A" stroke="#3E2814" stroke-width="1.6"/>
        <circle class="bs-orb" cx="45" cy="30" r="13" fill="url(#${g("orb")})"/>
        <circle cx="45" cy="31" r="4" fill="#B8FFD6" stroke="#1F5E3E" stroke-width="1.2"/>
      </g>
      <path d="M82 86 Q64 94 52 108 Q46 120 54 124 Q70 114 92 100Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      <ellipse cx="52" cy="116" rx="9" ry="8" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      ${claw(46, 112)}${claw(46, 120)}
      <path d="M70 80 Q86 72 100 84 Q94 96 80 98 Q68 94 70 80Z" fill="url(#${g("shell")})" stroke="${line}" stroke-width="2.5"/>
      ${spike(74, 80, 82, 76, 72, 66)}${spike(86, 76, 94, 78, 92, 62)}
    </g>
    <g class="bs-head">
      <path d="M76 70 Q80 86 98 88 Q106 76 98 62Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/>
      <path d="M44 52 Q46 30 72 26 Q98 24 104 44 Q106 62 92 72 Q76 80 58 76 Q44 70 44 52Z" fill="${skin}" stroke="${line}" stroke-width="3"/>
      <path d="M50 40 Q72 26 102 38 L100 46 Q74 36 52 48Z" fill="${skinD}"/>
      <path d="M88 58 q4 2 8 0 M92 64 q3 1 6 -1 M84 66 q3 2 6 0" stroke="${skinD}" stroke-width="1.6" fill="none"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <path d="M42 52 Q32 57 33 71 Q38 65 46 65 L70 63 Q66 55 56 54Z" fill="#33332A" stroke="${line}" stroke-width="2.2"/>
      <path d="M40 54 Q38 58 38 63" stroke="#6A6A58" stroke-width="1.6" fill="none"/>
      <path d="M77 30 L91 54 M80 38 l6 -2 M84 45 l6 -2" stroke="#D08F8F" stroke-width="2" stroke-linecap="round"/>
      <g class="bs-crown">
        <path d="M54 32 Q76 22 100 31 L98 38 Q76 29 56 39Z" fill="#5A4A2E" stroke="#241A0C" stroke-width="2"/>
        <path d="M58 34 L56 16 L64 30Z M68 30 L68 10 L75 28Z M80 28 L84 8 L87 28Z M92 30 L98 14 L98 33Z" fill="#3A3028" stroke="#241A0C" stroke-width="1.6"/>
        <circle cx="77" cy="32" r="3.4" fill="#7CFFB2" stroke="#1F5E3E" stroke-width="1.2"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l"><path d="M72 150 Q68 178 72 190 L102 190 Q104 168 98 150Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>${claw(73, 190)}${claw(81, 191)}${claw(89, 191)}</g>`;
}

const BOSS_ART = { 1: guardian };
export const hasBossArt = (chapterId) => !!BOSS_ART[chapterId];

let seq = 0;
// SVG del jefe. head: solo la cabeza (para la barra de vida y el mapa).
export function bossSvg(chapterId, { size = 160, head = false } = {}) {
  const art = BOSS_ART[chapterId];
  if (!art) return "";
  const uid = `bs${chapterId}_${++seq}_`;
  const vb = head ? "26 2 84 84" : "0 0 200 200";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" style="overflow:${head ? "hidden" : "visible"}">${art(uid)}</svg>`;
}
