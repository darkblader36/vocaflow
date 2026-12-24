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

// ——— Capítulo 2: Águila de la Montaña ———
// Águila de la tormenta (propuesta B3 elegida por el dueño): plumas azul noche en capas con puntas
// eléctricas, ala trasera abierta, cresta de tres rayos (sale volando con el golpe), ojos azules que
// brillan, pico dorado, rayo como jabalina y nube de tormenta bajo las patas.
function eagle(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0A0C16", CY = "#7FFBFF", CY2 = "#2FD6F0", mid = "#232B4A", lite = "#3A4572", dark = "#151A30";
  const glow = `filter="url(#${g("glow")})"`;
  const feather = (x1, y1, x2, y2, w, fill, tip = true) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    const mx = x1 + dx * 0.45, my = y1 + dy * 0.45, tx = x1 + dx * 0.78, ty = y1 + dy * 0.78;
    return `<path d="M${x1} ${y1} Q${mx + nx * w} ${my + ny * w} ${x2} ${y2} Q${mx - nx * w} ${my - ny * w} ${x1} ${y1}Z" fill="${fill}" stroke="${L}" stroke-width="1.8"/>
      <path d="M${x1 + dx * 0.1} ${y1 + dy * 0.1} L${x2 - dx * 0.08} ${y2 - dy * 0.08}" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>
      ${tip ? `<path d="M${tx + nx * w * 0.5} ${ty + ny * w * 0.5} Q${x2 + nx} ${y2 + ny} ${x2} ${y2}" stroke="${CY}" stroke-width="2" fill="none" opacity=".9"/>` : ""}`;
  };
  const bolt = (x, y, s = 1, w = 2.4) => `<path d="M${x} ${y} l${-6 * s} ${10 * s} l${6 * s} ${-1 * s} l${-5 * s} ${11 * s}" stroke="${CY}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${glow}/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 12} ${y + (flip ? -3 : 3)} Q${x} ${y - 10} ${x + 12} ${y + (flip ? 3 : -3)} Q${x + 3} ${y + 10} ${x - 12} ${y + (flip ? -3 : 3)}Z" fill="${CY}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 8} ${y + (flip ? 0 : 3)} Q${x} ${y + 7} ${x + 8} ${y + (flip ? 3 : 0)}" stroke="#E8FFFF" stroke-width="2.4" fill="none"/>
    <ellipse cx="${x + (flip ? -1 : 1)}" cy="${y + 1}" rx="2.6" ry="6" fill="#06202A"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.8" fill="#FFF"/>`;
  const brows = (dy = 0, k = 1) => `<path d="M52 ${48 + dy} Q68 ${44 + dy - 4 * (k - 1)} 86 ${58 + dy - 10 * (k - 1)}" stroke="#05060A" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M126 ${42 + dy} Q108 ${44 + dy - 4 * (k - 1)} 94 ${56 + dy - 10 * (k - 1)}" stroke="#05060A" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  const beakClosed = `<path d="M60 64 Q34 58 24 76 Q20 92 32 100 Q34 88 44 84 Q58 88 70 80Z" fill="url(#${g("gold")})" stroke="${L}" stroke-width="2.6"/>
    <path d="M58 66 Q62 74 70 80" stroke="#8A6410" stroke-width="3" fill="none"/><path d="M28 80 Q32 72 40 70" stroke="#FFF3B0" stroke-width="2" fill="none" opacity=".8"/>
    <path d="M42 86 Q50 96 66 88 L68 82 Q56 88 42 86Z" fill="#B88A10" stroke="${L}" stroke-width="2"/><ellipse cx="46" cy="70" rx="3" ry="2" fill="#5A4008"/>`;
  const beakOpen = (tongue = false) => `<path d="M28 74 Q44 70 70 72 L70 88 Q50 94 32 90Z" fill="#5A0F22" stroke="${L}" stroke-width="2"/>
    ${tongue ? `<path d="M40 86 Q40 104 50 104 Q58 100 54 86Z" fill="#E86A86" stroke="${L}" stroke-width="1.8"/>` : `<path d="M40 84 Q52 80 64 84" stroke="#D9506E" stroke-width="4" fill="none" stroke-linecap="round"/>`}
    <path d="M62 60 Q34 48 18 62 Q12 72 20 80 Q22 72 30 70 Q48 68 70 72Z" fill="url(#${g("gold")})" stroke="${L}" stroke-width="2.6"/>
    <path d="M24 68 Q32 60 44 60" stroke="#FFF3B0" stroke-width="2" fill="none" opacity=".8"/><ellipse cx="44" cy="64" rx="3" ry="2" fill="#5A4008"/>
    <path d="M30 90 Q42 104 66 96 L70 86 Q50 92 30 90Z" fill="#E0A82A" stroke="${L}" stroke-width="2.4"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${CY}" stroke-width="2.8" fill="none" ${glow}/>`;
  const faces = {
    angry: `${brows()}${eye(72, 64, false)}${eye(104, 62, true)}
      <path d="M64 76 l-4 7 l4 -1 l-3 6 M112 74 l4 7 l-4 -1 l3 6" stroke="${CY}" stroke-width="1.8" fill="none" ${glow}/>${beakClosed}`,
    laugh: `${brows(-4)}<path d="M62 64 Q72 55 82 64" stroke="${CY}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M94 62 Q104 53 114 62" stroke="${CY}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>
      ${beakOpen()}<path d="M10 64 l-8 -4 M8 74 h-10 M10 84 l-8 4" stroke="${CY}" stroke-width="2.4" stroke-linecap="round" ${glow}/>`,
    hit: `<path d="M52 50 Q68 50 86 56" stroke="#05060A" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M126 46 Q108 48 94 54" stroke="#05060A" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M64 58 L80 64 L64 70" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 56 L96 62 L112 68" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${beakOpen()}`,
    dizzy: `<path d="M52 46 Q68 40 86 50" stroke="#05060A" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M126 40 Q108 38 94 48" stroke="#05060A" stroke-width="8" stroke-linecap="round" fill="none"/>
      ${spiral(72, 64)}${spiral(104, 62)}${beakOpen(true)}`,
    defeated: `<path d="M56 58 L84 50" stroke="#05060A" stroke-width="7" stroke-linecap="round"/><path d="M124 54 L96 48" stroke="#05060A" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 66 Q72 71 80 66" stroke="${CY}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M96 64 Q104 69 112 64" stroke="${CY}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      ${beakClosed}<path d="M128 40 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const legs = (x) => `<path d="M${x} 146 L${x - 2} 176 L${x + 18} 176 L${x + 16} 146Z" fill="url(#${g("gold")})" stroke="${L}" stroke-width="2.2"/>
    ${[154, 162, 170].map((y) => `<path d="M${x} ${y} h16" stroke="#8A6410" stroke-width="1.6"/>`).join("")}
    <path d="M${x - 2} 174 L${x - 12} 186 L${x - 3} 184 L${x + 1} 190 L${x + 7} 182 L${x + 15} 188 L${x + 18} 174Z" fill="url(#${g("gold")})" stroke="${L}" stroke-width="2"/>
    <path d="M${x - 12} 186 l-5 6 M${x + 1} 190 l-2 6 M${x + 15} 188 l2 6" stroke="#05060A" stroke-width="3.6" stroke-linecap="round"/>`;
  const javelin = "M52 -12 L30 58 L48 56 L26 132 L68 42 L49 44 L66 -12Z";
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("body")}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#3A4572"/><stop offset="1" stop-color="#121628"/></radialGradient>
    <radialGradient id="${g("head")}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#4C5888"/><stop offset="1" stop-color="#1E2442"/></radialGradient>
    <linearGradient id="${g("belly")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E4A78"/><stop offset="1" stop-color="#232A4C"/></linearGradient>
    <linearGradient id="${g("gold")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#D99A18"/></linearGradient>
    <radialGradient id="${g("aura")}"><stop offset="0" stop-color="${CY}" stop-opacity=".2"/><stop offset="1" stop-color="${CY}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="104" ry="96" fill="url(#${g("aura")})"/>
  <g class="bs-arm-r">
    <path d="M120 100 Q150 40 200 10 Q206 40 196 60 Q212 70 204 90 Q214 104 200 116 Q196 130 176 132 Q150 136 126 128Z" fill="${dark}" stroke="${L}" stroke-width="2.6"/>
    ${[[132, 96, 200, 12], [136, 102, 206, 44], [140, 108, 210, 72], [144, 114, 208, 100], [146, 120, 198, 124], [140, 124, 178, 136]].map(([a, b, c, d]) => feather(a, b, c, d, 7, mid)).join("")}
    ${[[130, 100, 172, 50], [132, 106, 180, 74], [134, 112, 182, 98], [134, 118, 170, 118]].map(([a, b, c, d]) => feather(a, b, c, d, 6, lite, false)).join("")}
    ${bolt(186, 30, 0.9)}${bolt(200, 80, 0.8)}
  </g>
  <g class="bs-tail">${[[126, 160, 186, 148], [126, 164, 192, 164], [126, 168, 188, 180], [124, 170, 176, 192], [122, 172, 160, 198]].map(([a, b, c, d]) => feather(a, b, c, d, 6, mid)).join("")}</g>
  <g class="bs-cloud">
    <path d="M6 184 Q8 164 30 166 Q38 148 62 154 Q76 136 100 146 Q124 134 140 152 Q164 146 172 164 Q196 162 198 184 Q200 200 176 200 L28 200 Q4 200 6 184Z" fill="#2A3048" stroke="${L}" stroke-width="2.4"/>
    <path d="M24 178 Q30 166 44 170 M70 162 Q82 150 96 158 M130 158 Q146 152 156 164" stroke="#4A5478" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${bolt(40, 184, 0.7, 2.2)}${bolt(152, 182, 0.7, 2.2)}
  </g>
  <g class="bs-leg-r">${legs(112)}</g><g class="bs-leg-l">${legs(76)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M62 100 Q46 146 72 174 Q100 188 130 174 Q152 146 136 98 Q100 84 62 100Z" fill="url(#${g("body")})" stroke="${L}" stroke-width="3"/>
      <path d="M134 104 Q148 146 128 172" stroke="${CY2}" stroke-width="2.4" fill="none" opacity=".7"/>
      <path d="M74 110 Q66 146 82 168 Q100 178 120 168 Q134 146 126 110 Q100 100 74 110Z" fill="url(#${g("belly")})" stroke="#0E1220" stroke-width="2"/>
      ${[[86, 120], [100, 118], [114, 120], [80, 134], [94, 132], [108, 132], [122, 134], [86, 148], [100, 146], [114, 148], [94, 160], [108, 160]]
        .map(([a, b], i) => `<path d="M${a - 7} ${b} q7 8 14 0" fill="none" stroke="${i % 3 === 0 ? CY2 : "#5A6898"}" stroke-width="${i % 3 === 0 ? 2.2 : 1.8}"/>`).join("")}
      <path d="M104 112 L94 128 L101 127 L95 142 L108 124 L101 125 L107 112Z" fill="none" stroke="${CY}" stroke-width="2.2" stroke-linejoin="round" ${glow}/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="${javelin}" fill="#E8FFFF" stroke="${CY2}" stroke-width="2.4" stroke-linejoin="round" ${glow}/>
        <path d="${javelin}" fill="none" stroke="${CY}" stroke-width="10" opacity=".18" stroke-linejoin="round"/>
        ${bolt(18, 80, 0.8)}${bolt(70, 20, 0.7)}
      </g>
      <path d="M80 98 Q56 102 44 118 L36 132 L46 127 L43 139 L52 132 L54 142 Q66 126 88 112Z" fill="url(#${g("body")})" stroke="${L}" stroke-width="2.6"/>
      ${[[74, 108, 36, 132], [76, 112, 43, 139], [80, 114, 54, 142]].map(([a, b, c, d]) => feather(a, b, c, d, 5, mid)).join("")}
    </g>
    <g class="bs-head">
      <path d="M84 92 Q100 110 122 96 L118 82 L88 82Z" fill="url(#${g("head")})" stroke="${L}" stroke-width="2.4"/>
      <path d="M82 94 l6 10 l5 -7 l6 10 l5 -8 l6 10 l5 -8 l6 7" fill="none" stroke="${CY2}" stroke-width="2" opacity=".8"/>
      <path d="M56 70 Q50 30 94 26 Q138 24 140 62 Q142 96 108 100 Q84 104 66 96 Q50 88 56 70Z" fill="url(#${g("head")})" stroke="${L}" stroke-width="3"/>
      <path d="M136 44 l16 0 l-9 7 l14 5 l-13 5 l9 9 l-15 -3 l4 10 l-10 -4" fill="#1E2442" stroke="${L}" stroke-width="2"/>
      <path d="M110 34 Q122 36 130 46 M118 70 Q128 74 132 84" stroke="#5A6898" stroke-width="2" fill="none"/>
      <path d="M138 56 Q144 88 112 98" stroke="${CY2}" stroke-width="3" fill="none" opacity=".75"/>
      <g class="bs-crown" ${glow}>
        <path d="M94 30 L86 4 L96 14 L98 -6 L104 18 L108 28Z" fill="#E8FFFF" stroke="${CY2}" stroke-width="1.8"/>
        <path d="M110 32 L114 6 L118 20 L128 6 L124 30Z" fill="#B8F4FF" stroke="${CY2}" stroke-width="1.8"/>
        <path d="M78 34 L68 14 L80 22 L80 8 L88 30Z" fill="#B8F4FF" stroke="${CY2}" stroke-width="1.8"/>
      </g>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
    </g>
  </g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${legs(112)}</g><g class="bs-leg-l">${legs(76)}</g></g>
  ${[[16, 20], [180, 40], [10, 140], [194, 150], [60, 6], [150, 10]].map(([a, b], i) => `<circle class="bs-spark" cx="${a}" cy="${b}" r="${1.6 + (i % 3)}" fill="${CY}" opacity=".85" ${glow}/>`).join("")}`;
}

// Puntos de cada jefe para la escena final (fracción de su caja): cara y arma.
export const BOSS_POINTS = {
  1: { head: [0.42, 0.32], weapon: [0.2, 0.17], feet: [0.3, 0.95] },
  2: { head: [0.42, 0.3], weapon: [0.24, 0.2], feet: [0.35, 0.9] },
};
// Ataque del jefe cuando gana: ola (wave) o rayo (bolt).
export const BOSS_ATTACK = { 1: "wave", 2: "bolt" };
const FULL_VB = { 2: "-10 -14 220 220" };
const HEAD_VB = { 1: "40 0 104 104", 2: "14 -10 136 136" };
export const bossPoint = (chapterId, name) => (BOSS_POINTS[chapterId] || BOSS_POINTS[1])[name];

const BOSS_ART = { 1: guardian, 2: eagle };
export const hasBossArt = (chapterId) => !!BOSS_ART[chapterId];

let seq = 0;
// SVG del jefe. head: solo la cabeza (para la barra de vida y el mapa).
export function bossSvg(chapterId, { size = 160, head = false } = {}) {
  const art = BOSS_ART[chapterId];
  if (!art) return "";
  const uid = `bs${chapterId}_${++seq}_`;
  const vb = head ? HEAD_VB[chapterId] || "40 0 104 104" : FULL_VB[chapterId] || "0 0 200 200";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" style="overflow:${head ? "hidden" : "visible"}">${art(uid)}</svg>`;
}
