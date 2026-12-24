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
// Tortuga guerrera estilo chibi, panzona y desafiante (diseño elegido por el dueño): casco de caparazón
// con púas (sale volando con el golpe), ojos ámbar que brillan, colmillos, brazaletes de algas con
// conchitas y un mazo de erizo de mar con gema. Contorno con brillo morado.
function guardian(uid) {
  const g = (id) => `${uid}${id}`;
  const skin = "#4E8C46", skinD = "#3A6E36", line = "#141018", rim = "#B45ACB", bone = "#E6DCE0";
  const claw = (x, y) => `<path d="M${x - 4} ${y - 6} l-6 6 l11 0 Z" fill="${bone}" stroke="${line}" stroke-width="1.6"/>`;
  const spike = (x1, y1, x2, y2, tx, ty, c = bone) =>
    `<path d="M${x1} ${y1} L${tx} ${ty} L${x2} ${y2} Z" fill="${c}" stroke="${line}" stroke-width="2"/>`;
  const wrap = (cx, cy, rot) => `<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${cx - 13}" y="${cy - 6}" width="26" height="12" rx="5" fill="#2E5E4A" stroke="${line}" stroke-width="2"/>
    <path d="M${cx - 10} ${cy - 4} l4 8 M${cx - 3} ${cy - 5} l4 9 M${cx + 4} ${cy - 5} l4 9" stroke="#1E4234" stroke-width="2"/>
    <path d="M${cx - 2} ${cy + 5} q4 6 8 0 q-4 -3 -8 0Z" fill="#F2C9B0" stroke="${line}" stroke-width="1.2"/></g>`;
  const eye = (x, y, flip) => `<path d="M${x - 12} ${y + (flip ? -3 : 3)} Q${x} ${y - 9} ${x + 12} ${y + (flip ? 3 : -3)} Q${x + 3} ${y + 10} ${x - 12} ${y + (flip ? -3 : 3)}Z" fill="#FFB020" stroke="${line}" stroke-width="2.4"/>
    <path d="M${x - 8} ${y + (flip ? 0 : 3)} Q${x} ${y + 7} ${x + 8} ${y + (flip ? 3 : 0)}" stroke="#FF7A00" stroke-width="3" fill="none" opacity=".7"/>
    <ellipse cx="${x + (flip ? -1 : 1)}" cy="${y + 1}" rx="3" ry="6" fill="#3A1400"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 2}" r="1.8" fill="#FFF6D8"/>`;
  const fangs = (y) => `<path d="M66 ${y} l3 9 l4 -9Z M92 ${y - 1} l3 9 l4 -9Z" fill="#FFFFFF" stroke="${line}" stroke-width="1.4"/>`;
  const browsAngry = `<path d="M56 50 Q68 52 80 60" stroke="${line}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M116 47 Q102 50 90 59" stroke="${line}" stroke-width="7" stroke-linecap="round" fill="none"/>`;

  const faces = {
    angry: `${browsAngry}
      
      ${eye(68, 66, false)}${eye(102, 64, true)}
      <path d="M60 84 Q80 92 106 82" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>${fangs(86)}`,
    laugh: `<path d="M58 48 Q68 46 78 52" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M112 46 Q100 44 90 51" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M61 64 Q69 57 77 64" stroke="#FFB020" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 62 Q100 55 108 62" stroke="#FFB020" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M58 80 Q80 88 108 78 Q104 104 82 104 Q62 102 58 80Z" fill="#5A0F22" stroke="${line}" stroke-width="2.5"/>
      <path d="M68 96 Q82 90 96 96 Q88 103 76 102Z" fill="#D9506E"/>${fangs(82)}`,
    hit: `<path d="M58 52 Q68 50 78 54" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M112 50 Q100 48 90 53" stroke="${line}" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M62 59 L76 64 L62 69" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M107 57 L93 62 L107 67" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 84 Q72 80 82 85 Q92 80 104 83 Q96 94 82 92 Q68 94 62 84Z" fill="#5A0F22" stroke="${line}" stroke-width="2.5"/><path d="M66 85 h34" stroke="#FFF" stroke-width="3"/>`,
    dizzy: `<path d="M58 48 Q68 44 78 49" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M112 46 Q100 42 90 48" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M69 64 m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FFB020" stroke-width="2.6" fill="none"/>
      <path d="M100 62 m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FFB020" stroke-width="2.6" fill="none"/>
      <path d="M62 86 Q72 82 80 87 Q90 82 104 86" stroke="${line}" stroke-width="3" fill="none"/>
      <path d="M78 87 Q76 102 84 104 Q90 100 88 88Z" fill="#E86A86" stroke="${line}" stroke-width="1.8"/>`,
    defeated: `<path d="M60 58 L76 52" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M108 56 L92 50" stroke="${line}" stroke-width="5" stroke-linecap="round"/>
      <path d="M62 66 Q69 70 76 66" stroke="${line}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M93 64 Q100 68 107 64" stroke="${line}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M64 90 Q72 84 80 89 Q88 84 98 89" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M120 44 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };

  return `
  <defs>
    <radialGradient id="${g("gem")}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFE6FF"/><stop offset=".45" stop-color="#FF7AD9"/><stop offset="1" stop-color="#FF7AD9" stop-opacity="0"/></radialGradient>
    <radialGradient id="${g("shell")}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#3E7A3E"/><stop offset="1" stop-color="#1C3A22"/></radialGradient>
    <radialGradient id="${g("head")}" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#62A458"/><stop offset="1" stop-color="${skin}"/></radialGradient>
    <radialGradient id="${g("ball")}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#5A3A6E"/><stop offset="1" stop-color="#1E1028"/></radialGradient>
  </defs>
  <ellipse cx="102" cy="192" rx="72" ry="7" fill="rgba(0,0,0,.38)"/>
  <g class="bs-tail"><path d="M148 170 Q172 170 180 186 Q162 188 144 180Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/></g>
  <g class="bs-leg-r"><path d="M114 150 Q110 172 114 182 L146 182 Q150 164 142 150Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
    <path d="M110 176 Q110 192 128 192 L150 192 Q156 178 146 174Z" fill="#221A2A" stroke="${line}" stroke-width="2.5"/>${claw(116, 194)}${claw(128, 195)}${claw(140, 195)}</g>
  <g class="bs-upper">
    <g class="bs-shell">
      <path d="M100 66 Q164 54 176 116 Q182 168 132 174 Q104 176 100 150Z" fill="url(#${g("shell")})" stroke="${line}" stroke-width="3"/>
      <path d="M176 116 Q182 168 132 174" stroke="${rim}" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M124 82 L148 78 L160 98 L148 118 L124 116 L114 98Z M148 118 L160 98 L174 116 L168 142 L152 140Z M124 116 L148 118 L152 140 L138 160 L118 150Z" fill="none" stroke="#5FA85A" stroke-width="2.4" opacity=".8"/>
      ${spike(132, 62, 146, 62, 144, 40)}${spike(158, 72, 168, 86, 182, 64)}${spike(174, 104, 176, 120, 198, 110)}${spike(176, 138, 170, 152, 194, 156)}${spike(160, 164, 148, 172, 168, 190)}
    </g>
    <g class="bs-arm-r"><path d="M128 104 Q146 112 148 134 Q140 140 132 134 Q130 120 120 114Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      ${wrap(140, 132, 70)}<circle cx="142" cy="146" r="11" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      <path d="M134 144 h14 M135 150 h12" stroke="${skinD}" stroke-width="2"/></g>
    <g class="bs-body">
      <path d="M64 96 Q50 140 70 174 Q100 188 132 174 Q148 140 134 94 Q100 82 64 96Z" fill="${skin}" stroke="${line}" stroke-width="3"/>
      <path d="M72 104 Q64 140 78 168 Q100 180 124 168 Q136 140 128 104 Q100 94 72 104Z" fill="#DDB27C" stroke="#9A6E40" stroke-width="2.5"/>
      <path d="M68 124 Q100 132 132 124 M70 146 Q100 154 130 146" stroke="#A97A46" stroke-width="2.4" fill="none"/><path d="M100 100 L100 176" stroke="#A97A46" stroke-width="2.4"/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M42 46 L58 186" stroke="#3A2010" stroke-width="9" stroke-linecap="round"/>
        <path d="M42 46 L58 186" stroke="#7A4A2A" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M45 80 l4 -1 M50 130 l4 -1 M54 166 l4 -1" stroke="#3A2010" stroke-width="2"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r), cx = 40, cy = 34;
          return spike(cx + c * 16 - sn * 5, cy + sn * 16 + c * 5, cx + c * 16 + sn * 5, cy + sn * 16 - c * 5, cx + c * 31, cy + sn * 31); }).join("")}
        <circle cx="40" cy="34" r="19" fill="url(#${g("ball")})" stroke="${line}" stroke-width="2.5"/>
        <path d="M30 26 q6 -6 14 -4" stroke="#8E6AA8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <circle class="bs-orb" cx="40" cy="36" r="12" fill="url(#${g("gem")})"/>
        <circle cx="40" cy="36" r="4.2" fill="#FFC2F0" stroke="#7A1E66" stroke-width="1.4"/>
      </g>
      <path d="M74 100 Q58 104 52 116 Q54 126 62 124 Q68 114 82 112Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      ${wrap(58, 120, -30)}
      <circle cx="50" cy="108" r="12" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      <path d="M42 104 q8 -2 14 2 M42 110 q8 -1 14 2" stroke="${skinD}" stroke-width="2" fill="none"/>
    </g>
    <g class="bs-head">
      <path d="M86 92 Q100 104 118 94 L114 84 L90 84Z" fill="${skinD}" stroke="${line}" stroke-width="2.5"/>
      <path d="M56 70 Q50 30 94 26 Q138 24 140 62 Q142 96 108 100 Q86 104 68 98 Q46 96 42 82 Q40 70 56 70Z" fill="url(#${g("head")})" stroke="${line}" stroke-width="3"/>
      <path d="M138 56 Q144 88 112 98" stroke="${rim}" stroke-width="3" fill="none" opacity=".75"/>
      <circle cx="118" cy="48" r="5" fill="${skinD}"/><circle cx="126" cy="60" r="3.4" fill="${skinD}"/><circle cx="112" cy="40" r="3" fill="${skinD}"/>
      <circle cx="48" cy="78" r="2" fill="${line}"/><circle cx="55" cy="79" r="2" fill="${line}"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M60 42 Q70 14 100 12 Q132 12 138 42 Q120 32 100 32 Q76 32 60 42Z" fill="#2A2232" stroke="${line}" stroke-width="2.5"/>
        <path d="M68 34 Q86 20 104 20" stroke="#5E4A72" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${spike(72, 28, 84, 20, 70, 0, "#2A2232")}${spike(94, 16, 106, 16, 102, -12, "#2A2232")}${spike(116, 18, 128, 26, 136, 0, "#2A2232")}
        <path d="M70 0 L78 24 M102 -12 L100 16 M136 0 L122 22" stroke="${rim}" stroke-width="1.6" opacity=".8"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l"><path d="M64 150 Q60 172 64 182 L96 182 Q100 164 92 150Z" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
    <path d="M58 176 Q58 192 76 192 L98 192 Q104 178 94 174Z" fill="#221A2A" stroke="${line}" stroke-width="2.5"/>${claw(62, 194)}${claw(74, 195)}${claw(86, 195)}</g>`;
}

// Puntos de cada jefe para la escena final (fracción de su caja): cara y arma.
export const BOSS_POINTS = { 1: { head: [0.42, 0.32], weapon: [0.2, 0.17], feet: [0.3, 0.95] } };
export const bossPoint = (chapterId, name) => (BOSS_POINTS[chapterId] || BOSS_POINTS[1])[name];

const BOSS_ART = { 1: guardian };
export const hasBossArt = (chapterId) => !!BOSS_ART[chapterId];

let seq = 0;
// SVG del jefe. head: solo la cabeza (para la barra de vida y el mapa).
export function bossSvg(chapterId, { size = 160, head = false } = {}) {
  const art = BOSS_ART[chapterId];
  if (!art) return "";
  const uid = `bs${chapterId}_${++seq}_`;
  const vb = head ? "40 0 104 104" : "0 0 200 200";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" style="overflow:${head ? "hidden" : "visible"}">${art(uid)}</svg>`;
}
