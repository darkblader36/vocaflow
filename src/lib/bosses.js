// Jefes de capítulo dibujados como personajes propios (no emojis), con el mismo estilo de "rig" que Axo:
// cada parte tiene su clase (bs-head, bs-arm-l, bs-cape…) y se anima desde index.css.
// La cara se elige con data-bface en el contenedor (angry, laugh, hit, dizzy, defeated), así cambia
// a mitad de una animación sin reiniciarla. Todos miran a la IZQUIERDA (hacia Axo).
// Contenido fijo (sin datos del usuario).

// Para agregar un jefe: su función de dibujo en BOSS_ART con la clave del número de capítulo.
// Siluetas en el mapa para los jefes que aún no alcanzas: se encienden cuando todos estén diseñados.
export const SHOW_BOSS_SILHOUETTES = true;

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

// ——— Capítulo 3: Dragón de las Linternas ———
// Propuesta A elegida por el dueño, con alas y cara más intimidante: dragón chibi rojo y dorado con
// alas de murciélago de huesos dorados, cejas pesadas en V, ojos rojo fuego, colmillos arriba y abajo,
// cicatriz, bigotes dorados, melena de fuego, diadema dorada con jade y farolito (sale volando),
// báculo con farol de papel rojo y cola con púas y llama.
function lanternDragon(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#140A10", skin = "#A81A28", dark = "#6A0C18", gold = "#F5C842", goldD = "#A8701A", fire = "#FF8A1E", fireCore = "#FFE27A";
  const glow = `filter="url(#${g("glow")})"`;
  const flame = (x, y, s, c1 = fire, c2 = fireCore) => `<path d="M${x} ${y} Q${x - 9 * s} ${y - 12 * s} ${x - 2 * s} ${y - 26 * s} Q${x + 1 * s} ${y - 16 * s} ${x + 6 * s} ${y - 20 * s} Q${x + 12 * s} ${y - 8 * s} ${x} ${y}Z" fill="${c1}" stroke="${L}" stroke-width="1.6"/>
    <path d="M${x} ${y - 2 * s} Q${x - 4 * s} ${y - 9 * s} ${x} ${y - 16 * s} Q${x + 5 * s} ${y - 8 * s} ${x} ${y - 2 * s}Z" fill="${c2}"/>`;
  const lantern = (x, y, s, cls = "") => `<g class="${cls}">
    <path d="M${x} ${y - 16 * s} v-10" stroke="${L}" stroke-width="1.6"/>
    <circle class="bs-orb" cx="${x}" cy="${y}" r="${22 * s}" fill="${fire}" opacity=".28" ${glow}/>
    <rect x="${x - 9 * s}" y="${y - 17 * s}" width="${18 * s}" height="${5 * s}" rx="2" fill="#D9A93A" stroke="${L}" stroke-width="1.4"/>
    <ellipse cx="${x}" cy="${y}" rx="${14 * s}" ry="${13 * s}" fill="#E0303A" stroke="${L}" stroke-width="2"/>
    <path d="M${x - 7 * s} ${y - 12 * s} Q${x - 11 * s} ${y} ${x - 7 * s} ${y + 12 * s} M${x} ${y - 13 * s} V${y + 13 * s} M${x + 7 * s} ${y - 12 * s} Q${x + 11 * s} ${y} ${x + 7 * s} ${y + 12 * s}" stroke="#9A1A24" stroke-width="1.4" fill="none"/>
    <ellipse cx="${x - 3 * s}" cy="${y - 3 * s}" rx="${5 * s}" ry="${6 * s}" fill="#FFF6C8" opacity=".6"/>
    <rect x="${x - 7 * s}" y="${y + 12 * s}" width="${14 * s}" height="${4 * s}" rx="2" fill="#D9A93A" stroke="${L}" stroke-width="1.4"/>
    <path d="M${x - 3 * s} ${y + 16 * s} v${9 * s} M${x} ${y + 16 * s} v${12 * s} M${x + 3 * s} ${y + 16 * s} v${9 * s}" stroke="#C21E2E" stroke-width="1.6"/></g>`;
  const claw = (x, y) => `<path d="M${x} ${y} l-5 6 l9 -1Z" fill="#F2E6D0" stroke="${L}" stroke-width="1.2"/>`;
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 34} 184 Q${x + 38} 164 ${x + 30} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 36} 194 Q${x + 42} 182 ${x + 32} 178Z" fill="${dark}" stroke="${L}" stroke-width="2.2"/>${claw(x - 2, 193)}${claw(x + 10, 193)}${claw(x + 22, 193)}`;
  // Cejas: placas óseas en V, muy marcadas.
  const brows = (dy = 0) => `<path d="M48 ${44 + dy} L88 ${58 + dy} L86 ${64 + dy} L50 ${54 + dy}Z" fill="${L}"/><path d="M130 ${38 + dy} L94 ${56 + dy} L96 ${62 + dy} L128 ${48 + dy}Z" fill="${L}"/>
    <path d="M52 ${47 + dy} L84 ${58 + dy}" stroke="${dark}" stroke-width="1.6"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 6} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 7} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="#FF4A1A" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 4} ${x + 6} ${y}" stroke="${fireCore}" stroke-width="2" fill="none"/>
    <ellipse cx="${x}" cy="${y}" rx="1.8" ry="5.6" fill="#1A0300"/>`;
  const jawClosed = `<path d="M24 82 Q44 90 78 92 Q90 98 102 98 Q88 106 70 102 Q44 100 30 92Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M30 80 l3 11 l4 -10Z M48 84 l3 12 l4 -11Z M66 87 l2 8 l3 -8Z" fill="#FFF" stroke="${L}" stroke-width="1.2"/>
    <path d="M38 94 l2 -8 l3 7Z M58 97 l2 -7 l3 6Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const jawOpen = (fireIn = true, tongue = false) => `<path d="M24 82 Q48 90 80 92 Q86 112 68 118 Q40 118 28 100Z" fill="#4A0812" stroke="${L}" stroke-width="2.4"/>
    ${fireIn ? `<ellipse cx="52" cy="104" rx="16" ry="9" fill="${fire}" opacity=".85" ${glow}/><ellipse cx="50" cy="104" rx="8" ry="4.5" fill="${fireCore}"/>` : ""}
    ${tongue ? `<path d="M40 104 Q36 126 46 128 l2 -6 l4 6 Q56 120 52 104Z" fill="#E86A86" stroke="${L}" stroke-width="1.6"/>` : ""}
    <path d="M28 100 Q40 122 70 118 Q84 114 82 96 Q88 108 74 122 Q46 128 26 108Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M30 80 l3 11 l4 -10Z M48 84 l3 12 l4 -11Z M66 87 l2 8 l3 -8Z" fill="#FFF" stroke="${L}" stroke-width="1.2"/>
    <path d="M36 112 l3 -9 l3 8Z M56 117 l3 -9 l3 8Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FFB020" stroke-width="2.8" fill="none"/>`;
  const smoke = (x, y) => `<path d="M${x} ${y} q-8 -6 -6 -14 q4 6 10 4 M${x + 10} ${y - 2} q-4 -8 2 -14 q2 6 6 6" stroke="#9AA0A8" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>`;
  const faces = {
    angry: `${brows()}${eye(70, 64, false)}${eye(106, 60, true)}${jawClosed}
      <path d="M44 70 q6 -4 10 1 M40 76 q6 -3 10 1" stroke="${dark}" stroke-width="2" fill="none"/>${smoke(24, 66)}`,
    laugh: `${brows(-5)}<path d="M60 64 Q70 56 80 63" stroke="#FF4A1A" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M96 60 Q106 52 116 59" stroke="#FF4A1A" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${jawOpen()}`,
    hit: `<path d="M50 50 L86 58" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M128 44 L96 54" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M62 58 L78 64 L62 70" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 54 L98 60 L114 66" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${jawOpen(false)}`,
    dizzy: `<path d="M50 46 Q68 40 86 52" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M128 40 Q110 38 96 50" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${spiral(70, 64)}${spiral(106, 60)}${jawOpen(false, true)}`,
    defeated: `<path d="M54 56 L86 50" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M124 50 L96 46" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M62 64 Q70 69 78 64" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M98 60 Q106 65 114 60" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      ${jawClosed}${smoke(24, 66)}<path d="M132 40 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const wing = (flipY = 0) => `
    <path d="M118 96 Q132 40 176 14 L178 22 Q186 30 200 30 Q192 44 204 54 Q190 60 198 74 Q182 76 186 92 Q168 90 164 108 Q148 98 128 114Z" fill="#7A1020" stroke="${L}" stroke-width="2.6"/>
    <path d="M122 98 Q150 46 178 18 M128 104 Q166 52 200 32 M132 108 Q170 70 204 56 M134 112 Q166 86 198 76 M136 114 Q160 98 186 94" stroke="${gold}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M178 18 l6 -8 M200 32 l8 -3 M204 56 l8 1 M198 76 l7 3" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M150 64 Q160 70 170 64 M160 84 Q168 88 178 84" stroke="#9A1828" stroke-width="2" fill="none"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#E0404A"/><stop offset="1" stop-color="${skin}"/></radialGradient>
    <linearGradient id="${g("b")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD66A"/><stop offset="1" stop-color="#E0A030"/></linearGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${fire}" stop-opacity=".22"/><stop offset="1" stop-color="${fire}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="72" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-wings">${wing()}</g>
  <g class="bs-tail">
    <path d="M128 160 Q176 168 188 140 Q196 118 178 108 Q190 124 176 138 Q162 152 132 146Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
    ${[[150, 158], [166, 152], [180, 138], [186, 122]].map(([a, b]) => `<path d="M${a - 5} ${b} l4 -10 l6 8Z" fill="${gold}" stroke="${L}" stroke-width="1.4"/>`).join("")}
    <g class="bs-tailfire">${flame(180, 110, 0.9)}</g>
  </g>
  <g class="bs-leg-r">${leg(110)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M62 98 Q46 144 70 174 Q100 188 132 174 Q152 144 136 96 Q100 82 62 98Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${[[118, 70], [128, 84], [136, 100], [140, 118]].map(([a, b]) => `<path d="M${a} ${b + 30} q6 -4 10 2" stroke="${dark}" stroke-width="2" fill="none"/>`).join("")}
      <path d="M136 104 Q150 146 130 172" stroke="#FFB347" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M76 106 Q66 142 80 168 Q100 178 120 168 Q132 142 124 106 Q100 96 76 106Z" fill="url(#${g("b")})" stroke="${goldD}" stroke-width="2"/>
      ${[118, 130, 142, 154, 165].map((y) => `<path d="M${76 + Math.abs(y - 136) / 4} ${y} Q100 ${y + 7} ${124 - Math.abs(y - 136) / 4} ${y}" stroke="${goldD}" stroke-width="2" fill="none"/>`).join("")}
      <path d="M84 104 Q100 98 116 104 L112 116 Q100 112 88 116Z" fill="${gold}" stroke="${L}" stroke-width="1.6"/><circle cx="100" cy="110" r="4" fill="#2FA86A" stroke="${L}" stroke-width="1.2"/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 6 L58 190" stroke="#3A1A10" stroke-width="8" stroke-linecap="round"/><path d="M44 6 L58 190" stroke="#8A3A1A" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M44 6 Q30 2 26 12" stroke="#3A1A10" stroke-width="4" fill="none"/>${lantern(24, 38, 1)}
        <circle cx="44" cy="6" r="5" fill="${gold}" stroke="${L}" stroke-width="1.6"/>
      </g>
      <path d="M80 98 Q58 104 50 118 Q52 128 60 126 Q66 116 86 110Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="50" cy="118" r="11" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      ${[[42, 110], [40, 118], [42, 126]].map(([a, b]) => `<path d="M${a} ${b} l-7 1 l6 -5Z" fill="#F2E6D0" stroke="${L}" stroke-width="1.2"/>`).join("")}
    </g>
    <g class="bs-head">
      <path d="M110 30 Q126 4 152 0 Q136 12 132 34Z" fill="${gold}" stroke="${L}" stroke-width="2.2"/>
      <path d="M88 28 Q96 0 120 -8 Q108 8 106 30Z" fill="${gold}" stroke="${L}" stroke-width="2.2"/>
      <path d="M116 22 l6 4 M98 16 l6 4" stroke="${goldD}" stroke-width="2"/>
      ${[[136, 52], [142, 68], [140, 86], [130, 100]].map(([a, b]) => flame(a, b, 0.8)).join("")}
      <path d="M86 92 Q100 108 120 96 L116 84 L90 84Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <path d="M60 64 Q56 28 96 26 Q138 26 140 62 Q142 92 112 98 Q90 100 76 92 Q60 86 40 84 Q22 84 20 76 Q22 64 44 62Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M26 72 Q40 68 58 74" stroke="${dark}" stroke-width="2" fill="none"/>
      <ellipse cx="27" cy="70" rx="2.8" ry="2" fill="${L}"/><ellipse cx="35" cy="68" rx="2.8" ry="2" fill="${L}"/>
      <path d="M100 70 l10 12 M104 68 l-3 6 M108 74 l-3 6" stroke="#E8A0A0" stroke-width="2" stroke-linecap="round"/>
      <path d="M138 58 Q144 88 112 98" stroke="#FFB347" stroke-width="3" fill="none" opacity=".75"/>
      <path d="M30 76 Q6 74 -6 90 Q-12 100 -4 108" stroke="${gold}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M38 80 Q20 88 14 106" stroke="${gold}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M70 36 Q98 22 128 36 L126 44 Q98 32 72 44Z" fill="${gold}" stroke="${L}" stroke-width="2"/>
        <path d="M92 30 L98 18 L104 30Z" fill="${gold}" stroke="${L}" stroke-width="1.8"/><circle cx="98" cy="34" r="4" fill="#2FA86A" stroke="${L}" stroke-width="1.4"/>
        ${lantern(150, 22, 0.55)}<path d="M146 6 Q144 0 140 4" stroke="${L}" stroke-width="1.4" fill="none"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(60)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(110)}</g><g class="bs-leg-l">${leg(60)}</g></g>
  ${[[14, 20], [176, 120], [190, 170], [6, 150], [60, 0]].map(([a, b], i) => `<circle class="bs-spark" cx="${a}" cy="${b}" r="${2 + (i % 2)}" fill="#FFB347" ${glow}/>`).join("")}`;
}

// ——— Capítulo 4: Ballena Guardiana ———
// Orca Capitana (propuesta B elegida por el dueño): blanca y negra, parche en el ojo, ojo rojo,
// gorra de capitán con calavera (sale volando con el golpe), abrigo rojo rasgado con botones dorados,
// aleta dorsal y ancla con cadena. Se para sobre su aleta de cola.
function orcaCaptain(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0A1018", gold = "#F5C842", coat = "#6A1A24", coatD = "#4A0E16";
  const glow = `filter="url(#${g("glow")})"`;
  const brows = (dy = 0) => `<path d="M46 ${50 + dy} L86 ${62 + dy} L84 ${68 + dy} L48 ${60 + dy}Z" fill="#000"/><path d="M130 ${44 + dy} L94 ${60 + dy} L96 ${66 + dy} L128 ${54 + dy}Z" fill="#000"/>`;
  const patch = `<ellipse cx="110" cy="72" rx="14" ry="11" fill="#141414" stroke="${L}" stroke-width="2"/><path d="M96 66 L152 48 M98 76 L58 46" stroke="#1A1A1A" stroke-width="2.6"/>
    <path d="M104 68 q6 -3 12 0" stroke="#3A3A3A" stroke-width="1.6" fill="none"/>`;
  const eye = `<g ${glow}><path d="M55 78 Q70 62 85 72 Q74 87 55 78Z" fill="#FF4A3A" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M62 78 Q70 82 79 76" stroke="#FFC8B0" stroke-width="2.2" fill="none"/><ellipse cx="70" cy="75" rx="2.6" ry="6.4" fill="#120000"/><circle cx="66" cy="71" r="1.8" fill="#FFF"/>`;
  const teeth = (y0, n, x0, x1, up = false) => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return `<path d="M${x - 3} ${y0} l3 ${up ? -7 : 7} l3 ${up ? 7 : -7}Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`; }).join("");
  const mouthClosed = `<path d="M34 98 Q60 112 100 110 Q122 108 132 98" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>${teeth(103, 5, 44, 96)}`;
  const mouthOpen = (tongue = false) => `<path d="M34 98 Q60 112 100 110 Q122 108 132 98 Q120 130 90 132 Q54 130 34 98Z" fill="#4A0A14" stroke="${L}" stroke-width="2.6"/>
    ${tongue ? `<path d="M70 118 Q66 140 78 142 Q88 138 84 118Z" fill="#E86A86" stroke="${L}" stroke-width="1.6"/>` : `<path d="M60 122 Q84 114 108 122 Q92 130 72 128Z" fill="#D9506E"/>`}
    ${teeth(103, 6, 42, 112)}${teeth(127, 5, 56, 108, true)}`;
  const spiral = `<path d="M70 74 m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FF4A3A" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye}${patch}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M60 74 Q70 66 80 73" stroke="#FF4A3A" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${patch}${mouthOpen()}`,
    hit: `<path d="M48 54 L86 62" stroke="#000" stroke-width="7" stroke-linecap="round"/><path d="M128 48 L94 60" stroke="#000" stroke-width="7" stroke-linecap="round"/>
      <path d="M62 68 L78 74 L62 80" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${patch}${mouthOpen()}`,
    dizzy: `<path d="M48 50 Q66 44 86 56" stroke="#000" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M128 42 Q110 40 94 52" stroke="#000" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${spiral}${patch}${mouthOpen(true)}`,
    defeated: `<path d="M52 66 L84 58" stroke="#000" stroke-width="6" stroke-linecap="round"/><path d="M124 56 L96 52" stroke="#000" stroke-width="6" stroke-linecap="round"/>
      <path d="M62 76 Q70 81 78 76" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${patch}
      <path d="M38 102 Q54 110 66 104 Q80 112 94 106 Q112 112 128 102" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M136 52 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const anchor = `<path d="M14 20 L18 56" stroke="#4A4A52" stroke-width="6" stroke-linecap="round"/><path d="M2 46 Q6 62 18 64 Q30 62 34 46" stroke="#4A4A52" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-2 46 l6 -4 l1 8Z M38 46 l-6 -4 l-1 8Z" fill="#4A4A52" stroke="${L}" stroke-width="1.2"/>
    <path d="M8 28 h20" stroke="#4A4A52" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="16" r="5" fill="none" stroke="#4A4A52" stroke-width="4"/>
    <path d="M15 22 L18 54" stroke="#8A8A96" stroke-width="1.6"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#2E3A4E"/><stop offset="1" stop-color="#141A24"/></radialGradient>
    <linearGradient id="${g("b")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C8D4DC"/></linearGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#FF6A5A" stop-opacity=".2"/><stop offset="1" stop-color="#FF6A5A" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="76" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-cape"><path d="M128 70 Q170 80 186 130 Q188 160 170 178 L160 168 L150 182 L142 166 L130 178 Q120 120 128 70Z" fill="${coat}" stroke="${L}" stroke-width="2.4"/>
    <path d="M150 100 Q160 130 156 160" stroke="${coatD}" stroke-width="2.4" fill="none"/></g>
  <g class="bs-fin"><path d="M126 40 Q136 6 150 0 Q148 24 142 44Z" fill="#141A24" stroke="${L}" stroke-width="2.4"/><path d="M134 30 Q140 16 146 8" stroke="#3A4A62" stroke-width="2" fill="none"/></g>
  <g class="bs-leg-l"><path d="M100 176 Q80 170 58 184 Q50 194 66 196 Q86 196 100 186 Q114 196 134 196 Q150 194 142 184 Q120 170 100 176Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
    <path d="M100 178 L100 188 M70 188 Q84 186 96 182 M130 188 Q116 186 104 182" stroke="#0A0E16" stroke-width="2" fill="none"/></g>
  <g class="bs-upper">
    <g class="bs-arm-r"><path d="M132 104 Q170 108 176 140 Q160 144 148 132 Q140 124 130 124Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/></g>
    <g class="bs-body">
      <path d="M54 54 Q60 20 102 18 Q150 20 158 70 Q166 122 150 156 Q132 184 98 182 Q62 180 46 154 Q32 128 36 98 Q40 70 54 54Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3.2"/>
      <path d="M158 74 Q166 124 148 156" stroke="#6AC8FF" stroke-width="3.2" fill="none" opacity=".8"/>
      <path d="M140 60 Q156 70 152 92 Q140 84 136 70Z" fill="#E8EEF2" stroke="${L}" stroke-width="1.6"/>
      <path d="M38 104 Q70 116 128 108 Q150 104 154 120 Q150 156 128 172 Q100 184 70 174 Q46 160 40 130Z" fill="url(#${g("b")})" stroke="#8A98A6" stroke-width="2"/>
      ${[120, 132, 144, 156, 166].map((y, i) => `<path d="M${46 + i * 3} ${y} Q96 ${y + 8} ${146 - i * 5} ${y - 4}" stroke="#8A98A6" stroke-width="2" fill="none"/>`).join("")}
      <path d="M60 112 Q50 130 56 156 L70 150 Q66 128 74 114Z M140 108 Q152 130 146 156 L132 150 Q136 128 128 112Z" fill="${coat}" stroke="${L}" stroke-width="2"/>
      ${[[72, 126], [72, 142], [130, 124], [130, 140]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${gold}" stroke="${L}" stroke-width="1"/>`).join("")}
      <path d="M58 112 Q100 124 142 108" stroke="${gold}" stroke-width="3" fill="none"/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 110 Q30 70 40 40 Q46 20 30 10" stroke="#8A8A92" stroke-width="5" fill="none" stroke-dasharray="7 3" stroke-linecap="round"/>
        <g transform="translate(14 -14) rotate(-20)">${anchor}</g>
        <circle class="bs-orb" cx="28" cy="18" r="1" fill="none"/>
      </g>
      <path d="M60 116 Q36 122 26 140 Q28 150 38 148 Q46 136 66 130Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
      <path d="M30 140 Q36 134 44 134" stroke="#0A0E16" stroke-width="1.8" fill="none"/>
    </g>
    <g class="bs-head">
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M56 46 Q60 14 104 12 Q148 14 154 46 Q130 36 104 36 Q78 36 56 46Z" fill="#1E2A44" stroke="${L}" stroke-width="2.4"/>
        <path d="M48 48 Q104 30 162 48 Q160 56 154 54 Q104 40 54 56 Q46 54 48 48Z" fill="#141A2E" stroke="${L}" stroke-width="2.2"/>
        <path d="M56 46 Q104 32 154 46" stroke="${gold}" stroke-width="2.6" fill="none"/>
        <circle cx="104" cy="26" r="8" fill="#F2F6F8" stroke="${L}" stroke-width="1.6"/><path d="M100 24 h2 M106 24 h2 M100 30 q4 2 8 0" stroke="${L}" stroke-width="1.6"/>
        <path d="M94 32 l20 -10 M94 22 l20 10" stroke="#F2F6F8" stroke-width="2"/>
      </g>
    </g>
  </g>`;
}
// Ancla para lanzar en la escena final (capítulo 4).
export const ANCHOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 6 46 64" width="46" height="64"><path d="M14 20 L18 56" stroke="#4A4A52" stroke-width="6" stroke-linecap="round"/><path d="M2 46 Q6 62 18 64 Q30 62 34 46" stroke="#4A4A52" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M8 28 h20" stroke="#4A4A52" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="16" r="5" fill="none" stroke="#4A4A52" stroke-width="4"/></svg>`;

// ——— Capítulo 5: Pulpo Sabio ———
// Guardián del Tiempo (propuesta C elegida por el dueño; conecta con "Expresiones de tiempo" y
// "Verbos en pasado"): pulpo azul profundo con manchas, capa oscura con engranes, reloj en la frente
// (sale volando con el golpe), monóculo de reloj, reloj de arena gigante y relojes de bolsillo.
function timeOctopus(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#06121E", gold = "#F5C842", goldD = "#C8A040";
  const glow = `filter="url(#${g("glow")})"`;
  const tentacle = (pts, w0) => {
    const n = pts.length, left = [], right = [], sk = [];
    pts.forEach(([x, y], i) => {
      const [px, py] = pts[Math.max(0, i - 1)], [qx, qy] = pts[Math.min(n - 1, i + 1)];
      const dx = qx - px, dy = qy - py, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      const w = w0 * (1 - (i / (n - 1)) * 0.82);
      left.push([x + nx * w, y + ny * w]); right.push([x - nx * w, y - ny * w]);
      if (i > 0 && i < n - 1) sk.push([x - nx * w * 0.45, y - ny * w * 0.45, Math.max(1.4, w * 0.42)]);
    });
    const path = (arr) => arr.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    return `<path d="${path(left)} ${path(right.reverse()).replace("M", "L")} Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/>
      ${sk.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#B8E0FF" stroke="${L}" stroke-width=".9"/>`).join("")}`;
  };
  const curve = (x0, y0, x1, y1, bend, n = 9, hook = 0) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), b = Math.sin(Math.PI * t) * bend, h = t > 0.75 ? Math.sin(((t - 0.75) * 4 * Math.PI) / 2) * hook : 0;
    return [x0 + (x1 - x0) * t + b, y0 + (y1 - y0) * t - h];
  });
  const brows = (dy = 0) => `<path d="M50 ${76 + dy} L90 ${88 + dy} L88 ${95 + dy} L52 ${86 + dy}Z" fill="${L}"/><path d="M150 ${70 + dy} L110 ${86 + dy} L112 ${93 + dy} L148 ${80 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 12} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 12} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 9} ${x - 12} ${y + (flip ? -4 : 2)}Z" fill="${gold}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 7} ${y + 1} Q${x} ${y + 5} ${x + 7} ${y}" stroke="#FFF6C8" stroke-width="2" fill="none"/>
    <rect x="${x - 6}" y="${y - 1.4}" width="12" height="2.8" rx="1.4" fill="#0A0410"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const mouthClosed = `<path d="M84 120 Q98 114 114 120" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M86 120 l2 5 l3 -4Z M108 119 l2 5 l3 -5Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`;
  const mouthOpen = (tongue = false) => `<path d="M82 116 Q98 110 116 116 Q114 134 98 134 Q84 134 82 116Z" fill="#2A0A1E" stroke="${L}" stroke-width="2.4"/>
    ${tongue ? `<path d="M92 126 Q90 142 98 142 Q104 140 102 126Z" fill="#E86A86" stroke="${L}" stroke-width="1.4"/>` : `<path d="M88 128 Q98 122 110 128 Q100 132 92 131Z" fill="#D9506E"/>`}
    <path d="M86 117 l2 6 l3 -5Z M108 116 l2 6 l3 -6Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${gold}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 98, false)}${eye(126, 94, true)}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M60 98 Q72 89 84 97" stroke="${gold}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M114 94 Q126 85 138 93" stroke="${gold}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${mouthOpen()}`,
    hit: `<path d="M52 80 L90 88" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M148 74 L112 86" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 92 L80 98 L64 104" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 88 L118 94 L134 100" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouthOpen()}`,
    dizzy: `<path d="M52 78 Q70 72 90 84" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M148 70 Q130 68 112 80" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 98)}${spiral(126, 94)}${mouthOpen(true)}`,
    defeated: `<path d="M56 92 L88 84" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M144 86 L114 80" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 100 Q72 105 80 100" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M118 96 Q126 101 134 96" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M84 122 Q92 116 100 121 Q108 116 116 122" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M150 60 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const pocketWatch = (a, b) => `<path d="M${a} ${b - 26} V${b - 10}" stroke="${goldD}" stroke-width="1.6"/><circle cx="${a}" cy="${b}" r="10" fill="#F2E6C8" stroke="${goldD}" stroke-width="2.4"/><path d="M${a} ${b} V${b - 6} M${a} ${b} L${a + 5} ${b + 2}" stroke="${L}" stroke-width="1.6"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#3A7AB0"/><stop offset="1" stop-color="#1E4A7A"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${gold}" stop-opacity=".2"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="76" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-cape"><path d="M60 70 Q30 120 40 176 L60 168 L72 184 L88 170 L100 186 L112 170 L128 184 L140 168 L160 176 Q170 120 140 70Z" fill="#3A1E3A" stroke="${L}" stroke-width="2.4"/>
    ${[[56, 150, 9], [146, 140, 8]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="none" stroke="${goldD}" stroke-width="2.4" stroke-dasharray="3 2"/>`).join("")}</g>
  <g class="bs-leg-r">${tentacle(curve(140, 120, 186, 176, -10, 9, 10), 10)}${tentacle(curve(128, 130, 150, 192, -8), 11)}${tentacle(curve(112, 134, 120, 194, 6), 12)}</g>
  <g class="bs-leg-l">${tentacle(curve(86, 134, 74, 194, -6), 12)}${tentacle(curve(66, 128, 34, 186, 8, 9, 10), 11)}</g>
  <g class="bs-upper">
    <g class="bs-arm-r">${tentacle(curve(146, 112, 182, 100, -14, 9, 12), 9)}${pocketWatch(176, 120)}${pocketWatch(188, 60)}</g>
    <g class="bs-head">
      <path d="M46 70 Q44 16 100 10 Q156 16 156 70 Q158 108 138 124 Q120 136 100 136 Q78 136 62 124 Q44 108 46 70Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3.2"/>
      <path d="M152 62 Q160 104 136 124" stroke="${gold}" stroke-width="3.2" fill="none" opacity=".8"/>
      ${[[78, 34, 4], [120, 28, 5], [134, 52, 3.4], [66, 58, 3], [104, 22, 2.6], [142, 84, 3]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#123458"/>`).join("")}
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <circle cx="126" cy="94" r="14" fill="none" stroke="${gold}" stroke-width="2.6"/><path d="M138 102 Q150 120 144 146" stroke="${gold}" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>
      <g class="bs-crown">
        <path d="M64 28 L72 20 M100 12 V2 M136 28 L128 20" stroke="${gold}" stroke-width="2.4"/>
        <circle cx="100" cy="44" r="16" fill="#F2E6C8" stroke="${goldD}" stroke-width="3"/><path d="M100 44 V34 M100 44 L108 48" stroke="${L}" stroke-width="2.2" stroke-linecap="round"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 12).toFixed(1)}" cy="${(44 + Math.sin(a) * 12).toFixed(1)}" r="1" fill="${L}"/>`; }).join("")}
      </g>
    </g>
    <g class="bs-arm-l">
      ${tentacle(curve(58, 118, 30, 86, -12, 9, 4), 10)}
      <g class="bs-staff">
        <rect x="4" y="22" width="44" height="7" rx="2" fill="#8A5A2A" stroke="${L}" stroke-width="1.6"/><rect x="4" y="80" width="44" height="7" rx="2" fill="#8A5A2A" stroke="${L}" stroke-width="1.6"/>
        <path d="M10 29 Q10 46 26 54 Q42 46 42 29Z M10 80 Q10 62 26 54 Q42 62 42 80Z" fill="#C8F0FF" fill-opacity=".45" stroke="${L}" stroke-width="2"/>
        <path d="M14 34 Q26 46 38 34Z M14 80 Q26 66 38 80Z" fill="${gold}"/><path class="bs-sand" d="M26 54 V72" stroke="${gold}" stroke-width="1.6" stroke-dasharray="2 2"/>
        <path d="M8 29 V80 M44 29 V80" stroke="#8A5A2A" stroke-width="3"/>
      </g>
    </g>
  </g>
  ${[[16, 120], [196, 160], [156, 14]].map(([a, b]) => `<circle class="bs-spark" cx="${a}" cy="${b}" r="2.4" fill="${gold}" ${glow}/>`).join("")}`;
}

// ——— Capítulo 6: León de la Gran Ciudad ———
// León Magnate (propuesta A elegida por el dueño): el dueño de la ciudad. Melena café oscuro, traje
// negro a rayas, corbata roja, botones dorados, lentes oscuros (salen volando con el golpe y se le
// ven los ojos rojos), colmillos, bastón de oro con cabeza de león y anillo dorado.
function lionMagnate(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#160C06", gold = "#F5C842", skin = "#D8A040", paw = "#5A3A1A";
  const glow = `filter="url(#${g("glow")})"`;
  const mane = (cx, cy, r1, r2, n) => {
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r1 : r2 * (0.92 + ((i * 37) % 10) / 60); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95]); }
    const d = (arr) => arr.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + "Z";
    return `<path d="${d(pts)}" fill="#6A2E10" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/><path d="${d(pts.map(([x, y]) => [cx + (x - cx) * 0.78, cy + (y - cy) * 0.78]))}" fill="#9A4A1A" opacity=".8"/>`;
  };
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="#FF4A2A" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#FFD0B0" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2" ry="5.6" fill="#120600"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const brows = (dy = 0) => `<path d="M54 ${52 + dy} L88 ${62 + dy} L86 ${68 + dy} L56 ${60 + dy}Z" fill="${L}"/><path d="M142 ${48 + dy} L108 ${60 + dy} L110 ${66 + dy} L140 ${56 + dy}Z" fill="${L}"/>`;
  const muzzle = `<path d="M74 86 Q70 104 88 108 Q98 110 106 108 Q124 104 120 86 Q98 78 74 86Z" fill="#F6E0B0" stroke="#B88A48" stroke-width="1.6"/>
    <path d="M90 82 Q98 78 106 82 Q104 90 98 92 Q92 90 90 82Z" fill="#2A1410" stroke="${L}" stroke-width="1.6"/>
    ${[[78, 92], [80, 98], [118, 90], [116, 96]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.2" fill="${L}"/>`).join("")}`;
  const mouthClosed = `<path d="M98 92 V98 M98 98 Q90 104 84 100 M98 98 Q106 104 112 100" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M86 99 l2 7 l3 -6Z M108 99 l-2 7 l-3 -6Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const mouthOpen = (tongue = false) => `<path d="M98 92 V96" stroke="${L}" stroke-width="2.4"/><path d="M80 98 Q98 94 116 98 Q114 118 98 120 Q82 118 80 98Z" fill="#4A0A14" stroke="${L}" stroke-width="2.4"/>
    ${tongue ? `<path d="M92 110 Q90 126 98 126 Q104 124 102 110Z" fill="#E86A86" stroke="${L}" stroke-width="1.4"/>` : `<path d="M86 112 Q98 106 110 112 Q100 118 90 116Z" fill="#D9506E"/>`}
    <path d="M84 99 l2 7 l3 -6Z M110 99 l-2 7 l-3 -6Z M88 118 l2 -6 l3 5Z M106 118 l-2 -6 l-3 5Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FF4A2A" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(74, 70, false)}${eye(120, 66, true)}${muzzle}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M64 70 Q74 62 84 69" stroke="#FF4A2A" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M110 66 Q120 58 130 65" stroke="#FF4A2A" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${muzzle}${mouthOpen()}`,
    hit: `<path d="M56 56 L88 62" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M140 52 L108 60" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M66 64 L82 70 L66 76" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 60 L112 66 L128 72" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${muzzle}${mouthOpen()}`,
    dizzy: `<path d="M56 52 Q72 46 88 58" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M140 46 Q124 44 108 56" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(74, 70)}${spiral(120, 66)}${muzzle}${mouthOpen(true)}`,
    defeated: `<path d="M60 66 L88 58" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M136 60 L108 54" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M66 72 Q74 77 82 72" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M112 68 Q120 73 128 68" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${muzzle}
      <path d="M86 102 Q92 98 98 102 Q104 98 110 102" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M140 40 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 34} 184 Q${x + 38} 164 ${x + 30} 150Z" fill="#1E2230" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 36} 194 Q${x + 42} 182 ${x + 32} 178Z" fill="${paw}" stroke="${L}" stroke-width="2.2"/><path d="M${x + 4} 186 h22" stroke="#8A6A40" stroke-width="1.6"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#F0C468"/><stop offset="1" stop-color="${skin}"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${gold}" stop-opacity=".2"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="70" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail"><path d="M134 160 Q170 166 180 140 Q186 124 176 116" stroke="${L}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M134 160 Q170 166 180 140 Q186 124 176 116" stroke="${skin}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M168 104 Q186 100 190 116 Q186 128 172 124 Q164 114 168 104Z" fill="#6A2E10" stroke="${L}" stroke-width="2"/></g>
  <g class="bs-leg-r">${leg(110)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M62 98 Q46 144 70 174 Q100 188 132 174 Q152 144 136 96 Q118 90 100 92 Q82 90 62 98Z" fill="#1E2230" stroke="${L}" stroke-width="3"/>
      ${[72, 84, 116, 128].map((a) => `<path d="M${a} 104 L${a + (a < 100 ? -2 : 2)} 172" stroke="#3A4258" stroke-width="1.4"/>`).join("")}
      <path d="M86 112 L100 142 L114 112 Q100 106 86 112Z" fill="#F2F4F6" stroke="${L}" stroke-width="1.8"/>
      <path d="M96 114 L100 146 L104 114 L100 110Z" fill="#C21E2E" stroke="${L}" stroke-width="1.4"/>
      <path d="M84 110 L96 134 L86 140 Z M116 110 L104 134 L114 140Z" fill="#2A3044" stroke="${L}" stroke-width="1.6"/>
      <path d="M120 128 h12" stroke="#F2F4F6" stroke-width="3"/><circle cx="100" cy="156" r="2.4" fill="${gold}"/><circle cx="100" cy="168" r="2.4" fill="${gold}"/>
      <path d="M118 140 Q126 150 122 160" stroke="${gold}" stroke-width="1.6" fill="none"/>
    </g>
    <g class="bs-arm-r">
      <path d="M120 102 Q144 108 152 128 Q150 140 140 138 Q136 124 118 116Z" fill="#1E2230" stroke="${L}" stroke-width="2.4"/>
      ${[132, 140].map((a) => `<path d="M${a} 112 L${a - 4} 132" stroke="#3A4258" stroke-width="1.2"/>`).join("")}
      <path d="M140 134 Q142 128 150 128" stroke="#F2F4F6" stroke-width="3"/>
      <circle cx="148" cy="140" r="11" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <path d="M141 136 q7 -3 13 1 M141 142 q7 -2 13 1" stroke="#B88A48" stroke-width="1.4" fill="none"/>
      <circle cx="154" cy="146" r="3.4" fill="${gold}" stroke="${L}" stroke-width="1.2"/><circle cx="154" cy="146" r="1.4" fill="#C21E2E"/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 40 L58 190" stroke="#1A1A1A" stroke-width="6" stroke-linecap="round"/>
        <circle class="bs-orb" cx="42" cy="30" r="16" fill="${gold}" opacity=".25" ${glow}/>
        <circle cx="42" cy="30" r="12" fill="${gold}" stroke="${L}" stroke-width="2"/><path d="M36 28 q6 -6 12 0 M38 34 q4 2 8 0 M34 22 l3 3 M50 22 l-3 3" stroke="#A8701A" stroke-width="1.8" fill="none"/>
        <rect x="52" y="178" width="10" height="12" rx="2" fill="${gold}" stroke="${L}" stroke-width="1.4"/>
      </g>
      <path d="M80 98 Q58 104 50 118 Q52 128 60 126 Q66 116 86 110Z" fill="#1E2230" stroke="${L}" stroke-width="2.4"/>
      <path d="M56 120 Q58 112 66 110" stroke="#F2F4F6" stroke-width="3"/>
      <circle cx="50" cy="118" r="11" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      ${[[42, 110], [40, 118], [42, 126]].map(([a, b]) => `<path d="M${a} ${b} l-7 1 l6 -5Z" fill="#F2E6D0" stroke="${L}" stroke-width="1.2"/>`).join("")}
      <circle cx="44" cy="124" r="3.6" fill="${gold}" stroke="${L}" stroke-width="1.2"/>
    </g>
    <g class="bs-head">
      ${mane(98, 62, 48, 62, 14)}
      <circle cx="60" cy="28" r="9" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><circle cx="136" cy="26" r="9" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="60" cy="28" r="4" fill="#F6E0B0"/><circle cx="136" cy="26" r="4" fill="#F6E0B0"/>
      <path d="M58 66 Q56 28 98 26 Q140 28 140 66 Q142 98 112 106 Q98 110 84 106 Q56 98 58 66Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M60 62 Q74 56 88 64 L86 76 Q72 82 62 74Z M108 62 Q122 54 136 60 L134 72 Q122 80 110 74Z" fill="#141414" stroke="${L}" stroke-width="1.6" opacity=".82"/>
        <path d="M88 66 Q98 62 108 66" stroke="${gold}" stroke-width="2" fill="none"/><path d="M60 64 L52 60 M136 60 L144 56" stroke="${gold}" stroke-width="2"/>
        <path d="M66 62 l8 -2 M114 60 l8 -2" stroke="#FFF" stroke-width="1.6" opacity=".7"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(60)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(110)}</g><g class="bs-leg-l">${leg(60)}</g></g>`;
}
// Billete para la lluvia de dinero de la escena final (capítulo 6).
export const BILL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 22" width="40" height="22"><rect x="1" y="1" width="38" height="20" rx="3" fill="#5ABA6A" stroke="#1A4A22" stroke-width="2"/><circle cx="20" cy="11" r="6" fill="#8AD89A" stroke="#1A4A22" stroke-width="1.4"/><path d="M20 7 v8 M17.5 9 q2.5 -2 5 0 q0 2 -2.5 2 q-2.5 0 -2.5 2 q2.5 2 5 0" stroke="#1A4A22" stroke-width="1.2" fill="none"/></svg>`;

// ——— Capítulo 7: Robot Guardián ———
// Robot de Hojalata (propuesta C elegida por el dueño): lata oxidada con remaches, ojos amarillos en
// una pantalla (las caras se dibujan ahí), chimenea con humo (sale volando con el golpe), llave de
// cuerda en la espalda que gira, núcleo naranja y tenazas en la mano.
function tinRobot(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0A0C12", eyeC = "#FFD23A";
  const glow = `filter="url(#${g("glow")})"`;
  const rivet = (x, y, r = 2.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D8C0A0" stroke="${L}" stroke-width="1"/>`;
  const rust = (pts) => pts.map(([a, b, r = 3.4]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#8A4A2A" opacity=".65"/>`).join("");
  const scr = (inner) => `<g ${glow}>${inner}</g>`;
  const mouthBar = (w = 32) => `<path d="M${100 - w / 2} 86 h${w}" stroke="${eyeC}" stroke-width="2.4" stroke-dasharray="4 2" ${glow}/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${scr(`<path d="M62 70 L90 78 L88 88 L64 82Z" fill="${eyeC}"/><path d="M138 66 L110 76 L112 86 L138 78Z" fill="${eyeC}"/>`)}<path d="M66 74 L86 79" stroke="#FFF" stroke-width="1.6" opacity=".7"/>${mouthBar()}`,
    laugh: `${scr(`<path d="M64 80 L76 70 L88 80" stroke="${eyeC}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 78 L122 68 L134 78" stroke="${eyeC}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}
      ${scr(`<rect x="86" y="82" width="28" height="8" rx="2" fill="none" stroke="${eyeC}" stroke-width="2"/><path d="M93 82 v8 M100 82 v8 M107 82 v8" stroke="${eyeC}" stroke-width="1.6"/>`)}`,
    hit: `${scr(`<path d="M64 68 L84 76 L64 84" stroke="${eyeC}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 66 L114 74 L134 82" stroke="${eyeC}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}
      ${scr(`<path d="M86 88 l5 -4 l5 4 l5 -4 l5 4 l5 -4" stroke="${eyeC}" stroke-width="2.4" fill="none"/>`)}`,
    dizzy: `${scr(`${spiral(76, 74)}${spiral(122, 72)}`)}${scr(`<path d="M86 87 q7 -6 14 0 q7 6 14 0" stroke="${eyeC}" stroke-width="2.4" fill="none"/>`)}`,
    defeated: `${scr(`<path d="M66 70 l14 12 M80 70 l-14 12 M114 68 l14 12 M128 68 l-14 12" stroke="#FF8A3A" stroke-width="4" stroke-linecap="round"/>`)}
      <rect x="88" y="82" width="22" height="9" rx="2" fill="none" stroke="#FF5A3A" stroke-width="1.6"/><rect x="110" y="84" width="2.6" height="5" fill="#FF5A3A"/><rect x="90" y="84" width="4" height="5" fill="#FF5A3A"/>
      <path d="M142 40 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 h28 v28 h-28Z" fill="url(#${g("d")})" stroke="${L}" stroke-width="2.4"/><path d="M${x - 6} 176 h40 l4 16 h-48Z" fill="#4A2A16" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x + 8} 156 h12 M${x + 8} 164 h12" stroke="#4A2A16" stroke-width="1.6"/>${rivet(x + 4, 184, 1.8)}${rivet(x + 30, 184, 1.8)}`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="${g("m")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0A870"/><stop offset="1" stop-color="#B87A4A"/></linearGradient>
    <linearGradient id="${g("d")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B87A4A"/><stop offset="1" stop-color="#6A3E22"/></linearGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${eyeC}" stop-opacity=".2"/><stop offset="1" stop-color="${eyeC}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="70" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-key"><path d="M146 122 h24" stroke="#6A6A72" stroke-width="6" stroke-linecap="round"/>
    <path d="M170 106 v32 M170 106 q16 -8 16 8 q0 14 -16 6 M170 138 q16 8 16 -8 q0 -14 -16 -6" stroke="#8A8A92" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M170 106 q16 -8 16 8 q0 14 -16 6" stroke="#C8C8D0" stroke-width="2" fill="none"/></g>
  <g class="bs-leg-r">${leg(112)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M66 100 h70 q8 0 8 8 v50 q0 10 -10 14 h-66 q-10 -4 -10 -14 v-50 q0 -8 8 -8Z" fill="url(#${g("m")})" stroke="${L}" stroke-width="3"/>
      <path d="M142 108 v50 q0 8 -8 12" stroke="${eyeC}" stroke-width="2.6" fill="none" opacity=".6"/>
      <rect x="80" y="112" width="42" height="34" rx="5" fill="#2A1A10" stroke="${L}" stroke-width="2"/>
      <circle class="bs-core" cx="101" cy="129" r="9" fill="#FF8A2A" ${glow}/><circle cx="101" cy="129" r="4" fill="#FFF"/>
      ${rivet(72, 108)}${rivet(130, 108)}${rivet(72, 164)}${rivet(130, 164)}${rust([[90, 104], [112, 106], [76, 140], [124, 148], [96, 160, 2.6]])}
      <path d="M84 152 h34" stroke="#4A2A16" stroke-width="3"/>
    </g>
    <g class="bs-arm-r"><path d="M140 108 l18 8 l4 24 l-12 4 l-4 -18 l-10 -4Z" fill="url(#${g("d")})" stroke="${L}" stroke-width="2.2"/>
      <circle cx="156" cy="146" r="9" fill="url(#${g("m")})" stroke="${L}" stroke-width="2.2"/>${rivet(150, 122, 1.8)}</g>
    <g class="bs-arm-l">
      <path d="M70 108 l-22 6 l-6 14 l10 6 l6 -10 l16 -4Z" fill="url(#${g("d")})" stroke="${L}" stroke-width="2.2"/>${rivet(60, 116, 1.8)}
      <circle cx="44" cy="134" r="8" fill="url(#${g("m")})" stroke="${L}" stroke-width="2"/>
      <g class="bs-staff"><path d="M40 138 Q22 136 18 150 Q26 148 34 150Z M42 142 Q34 160 44 168 Q46 158 50 150Z" fill="#8A8A92" stroke="${L}" stroke-width="2"/>
        <circle class="bs-orb" cx="34" cy="150" r="1" fill="none"/></g>
    </g>
    <g class="bs-head">
      <rect x="88" y="90" width="26" height="12" fill="#6A3E22" stroke="${L}" stroke-width="2"/>
      <path d="M50 40 Q50 24 66 24 h68 q16 0 16 16 v44 q0 14 -14 14 h-72 q-14 0 -14 -14Z" fill="url(#${g("m")})" stroke="${L}" stroke-width="3"/>
      <path d="M146 40 v44 q0 10 -10 12" stroke="${eyeC}" stroke-width="2.6" fill="none" opacity=".6"/>
      <rect x="58" y="54" width="84" height="40" rx="8" fill="#06080E" stroke="${L}" stroke-width="2"/>
      <path d="M62 58 h30" stroke="#FFF" stroke-width="1.4" opacity=".15"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      ${rivet(56, 32)}${rivet(144, 32)}${rust([[62, 44, 3], [80, 40, 3], [100, 36, 2.6], [138, 46, 3]])}
      <g class="bs-crown">
        <rect x="114" y="4" width="14" height="22" fill="#6A3E22" stroke="${L}" stroke-width="2"/><rect x="110" y="2" width="22" height="6" fill="#4A2A16" stroke="${L}" stroke-width="1.6"/>
        <g class="bs-smoke">${[[122, -8, 6], [130, -20, 8], [120, -32, 9]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#8A8A92" opacity=".6"/>`).join("")}</g>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(68)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(112)}</g><g class="bs-leg-l">${leg(68)}</g></g>`;
}
// Engrane para el ataque del robot (capítulo 7).
export const GEAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 28 28" width="30" height="30"><g fill="#9A9AA2" stroke="#2A2A30" stroke-width="1.4">${Array.from({ length: 8 }, (_, i) => `<rect x="-2.6" y="-13" width="5.2" height="7" rx="1" transform="rotate(${i * 45})"/>`).join("")}<circle r="8.5"/></g><circle r="3.2" fill="#2A2A30"/></svg>`;

// ——— Capítulo 8: Mamut de las Ruinas ———
// Guerrero de Piedra (propuesta A elegida por el dueño): mamut lanudo café, casco de piedra con
// cuernos y runa verde que brilla (sale volando con el golpe), hombrera de piedra, colmillos con
// anillos de oro y una columna de templo rota como mazo. Con sus dos manos.
function stoneMammoth(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#140E0A", furC = "#6A3E22", lite = "#9A6438", dark = "#3E2412", rune = "#5AF0C8";
  const glow = `filter="url(#${g("glow")})"`;
  const fur = (x0, x1, y, n, len, fill) => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return `<path d="M${x - 6} ${y} Q${x - 2} ${y + len} ${x + 2} ${y + len + 4} Q${x + 4} ${y + len - 4} ${x + 6} ${y}Z" fill="${fill}" stroke="${dark}" stroke-width="1.4"/>`; }).join("");
  const brows = (dy = 0) => `<path d="M52 ${54 + dy} L88 ${66 + dy} L86 ${72 + dy} L54 ${62 + dy}Z" fill="${L}"/><path d="M140 ${50 + dy} L108 ${64 + dy} L110 ${70 + dy} L138 ${58 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 10} ${y + (flip ? -4 : 2)} Q${x} ${y - 8} ${x + 10} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 7} ${x - 10} ${y + (flip ? -4 : 2)}Z" fill="#FFB020" stroke="${L}" stroke-width="2.2"/></g>
    <path d="M${x - 5} ${y + 1} Q${x} ${y + 4} ${x + 5} ${y}" stroke="#FFF0C0" stroke-width="1.8" fill="none"/><ellipse cx="${x}" cy="${y}" rx="1.8" ry="4.6" fill="#120600"/><circle cx="${x + (flip ? 2.6 : -2.6)}" cy="${y - 2.6}" r="1.5" fill="#FFF"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="#FFB020" stroke-width="2.8" fill="none"/>`;
  const mouth = (open, tongue = false) => open
    ? `<path d="M92 100 Q104 98 112 104 Q110 118 100 118 Q92 114 92 100Z" fill="#4A0A14" stroke="${L}" stroke-width="2"/>${tongue ? `<path d="M98 110 Q96 124 102 124 Q106 120 104 110Z" fill="#E86A86" stroke="${L}" stroke-width="1.2"/>` : `<path d="M95 110 Q102 106 108 110 Q102 114 97 113Z" fill="#D9506E"/>`}`
    : `<path d="M94 104 Q102 100 110 104" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 72, false)}${eye(118, 68, true)}${mouth(false)}`,
    laugh: `${brows(-5)}<path d="M62 72 Q72 64 82 71" stroke="#FFB020" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/><path d="M108 68 Q118 60 128 67" stroke="#FFB020" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/>${mouth(true)}`,
    hit: `<path d="M54 58 L88 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M138 54 L108 64" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 66 L80 72 L64 78" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 62 L110 68 L126 74" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouth(true)}`,
    dizzy: `<path d="M54 54 Q70 48 88 60" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M138 48 Q122 46 108 58" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 72)}${spiral(118, 68)}${mouth(true, true)}`,
    defeated: `<path d="M58 66 L88 60" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M134 62 L108 56" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 74 Q72 79 80 74" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M110 70 Q118 75 126 70" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M94 106 Q98 102 102 106 Q106 102 110 106" stroke="${L}" stroke-width="2.4" fill="none"/><path d="M142 44 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 146 Q${x - 4} 174 ${x} 186 L${x + 36} 186 Q${x + 40} 164 ${x + 32} 146Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 2} 182 h40 v10 h-40Z" fill="#3A2A1E" stroke="${L}" stroke-width="2"/>${[8, 20, 32].map((a) => `<path d="M${x + a - 2} 186 v6" stroke="${L}" stroke-width="1.4"/>`).join("")}`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="${lite}"/><stop offset="1" stop-color="${furC}"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#FFB86A" stop-opacity=".2"/><stop offset="1" stop-color="#FFB86A" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="78" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail"><path d="M148 136 Q172 142 174 160 Q166 168 156 160 Q152 150 140 148Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2"/><path d="M172 158 q6 6 2 12 q-6 -2 -8 -8" fill="${dark}" stroke="${L}" stroke-width="1.6"/></g>
  <g class="bs-leg-r">${leg(112)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M56 100 Q40 150 66 178 Q100 192 136 178 Q160 150 146 98 Q100 80 56 100Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${fur(62, 140, 160, 8, 12, furC)}
      <path d="M144 106 Q158 150 134 176" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M78 120 Q100 128 124 120 M74 140 Q100 148 128 140" stroke="${dark}" stroke-width="1.6" fill="none" opacity=".6"/>
    </g>
    <g class="bs-arm-r">
      <path d="M134 106 Q156 112 160 134 Q154 144 144 140 Q142 124 128 118Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="152" cy="142" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><path d="M146 148 v4 M152 150 v4 M158 148 v4" stroke="${L}" stroke-width="1.6"/>
      <path d="M128 100 q14 -10 26 2 q2 16 -14 18 q-14 -4 -12 -20Z" fill="#8A8274" stroke="${L}" stroke-width="2.2"/><path d="M138 106 l4 6 l-4 6" stroke="${rune}" stroke-width="2" fill="none" ${glow}/>
    </g>
    <g class="bs-arm-l">
      <g class="bs-staff"><g transform="rotate(-18 36 100)"><rect x="22" y="14" width="30" height="150" rx="4" fill="#B8B0A0" stroke="${L}" stroke-width="2.4"/>
        ${[26, 34, 42].map((a) => `<path d="M${a + 2} 22 v136" stroke="#8A8274" stroke-width="2"/>`).join("")}<rect x="16" y="6" width="42" height="14" rx="2" fill="#C8C0B0" stroke="${L}" stroke-width="2.2"/>
        <path d="M22 60 l10 6 l-4 8 M44 110 l8 -6" stroke="${L}" stroke-width="1.6" fill="none"/><path class="bs-orb" d="M30 90 l4 -6 l4 6 l-4 6Z" fill="${rune}" ${glow}/></g></g>
    </g>
    <g class="bs-head">
      <path d="M130 50 Q160 40 166 70 Q160 92 138 84Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><path d="M140 56 Q156 52 158 70 Q154 82 142 78Z" fill="#C88A6A"/>
      <path d="M50 64 Q48 20 100 18 Q148 20 146 66 Q146 96 120 104 Q100 110 80 104 Q52 96 50 64Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${fur(58, 140, 20, 9, 10, lite)}
      <path d="M146 60 Q150 92 120 104" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".75"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <path d="M78 84 Q62 90 54 110 Q50 130 58 150 Q66 160 74 152 Q70 146 66 148 Q60 132 66 116 Q72 100 92 96Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
      ${[104, 116, 128, 140].map((y, i) => `<path d="M${58 + (i % 2) * 2} ${y} q6 2 10 -1" stroke="${dark}" stroke-width="1.4" fill="none"/>`).join("")}
      <path d="M68 92 Q32 96 22 130 Q20 148 34 156 Q30 140 38 124 Q48 106 74 102Z" fill="#F2E6C8" stroke="${L}" stroke-width="2.4"/>
      <path d="M114 96 Q138 108 136 132 Q132 146 122 150 Q130 134 124 120 Q118 108 104 104Z" fill="#F2E6C8" stroke="${L}" stroke-width="2.2"/>
      <path d="M30 132 q8 4 14 -2 M38 118 q8 4 14 -2" stroke="#F5C842" stroke-width="4" fill="none"/>
      <g class="bs-crown">
        <path d="M60 40 Q70 8 100 6 Q132 8 140 40 Q120 30 100 30 Q78 30 60 40Z" fill="#8A8274" stroke="${L}" stroke-width="2.4"/>
        <path d="M66 32 l-6 -16 l14 10Z M134 32 l8 -16 l-14 10Z" fill="#B8B0A0" stroke="${L}" stroke-width="1.8"/>
        <path d="M92 18 l8 -6 l8 6 l-8 6Z" fill="${rune}" ${glow}/><path d="M78 24 h6 M116 24 h6" stroke="${rune}" stroke-width="2" ${glow}/>
      </g>
    </g>
    <g class="bs-hand-l">
      <path d="M70 108 Q50 110 38 126 Q40 136 50 134 Q56 122 76 120Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="40" cy="128" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><path d="M32 132 v4 M38 136 v4 M44 136 v4" stroke="${L}" stroke-width="1.6"/>
    </g>
  </g>
  <g class="bs-leg-l">${leg(60)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(112)}</g><g class="bs-leg-l">${leg(60)}</g></g>`;
}
// Roca para el ataque del mamut (capítulo 8).
export const ROCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 26" width="30" height="26"><path d="M4 18 L2 10 L9 3 L20 2 L28 9 L27 19 L18 24 L8 23Z" fill="#9A8E7E" stroke="#2A2218" stroke-width="2"/><path d="M9 8 L14 12 M18 7 l3 5 M8 17 l6 -2" stroke="#5A5044" stroke-width="1.4"/></svg>`;

// ——— Capítulo 9: Lobo de las Nieves ———
// Guerrero del Hielo (propuesta A elegida por el dueño): lobo blanco azulado, hombreras de hielo con
// carámbanos (salen volando con el golpe), hacha de hielo que brilla, ojos azules, cicatriz y sus dos manos.
function iceWolf(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0A0E16", ice = "#9AD8F0", iceD = "#2A8FB0", eyeC = "#5AD8FF";
  const glow = `filter="url(#${g("glow")})"`;
  const claws = (x0, y0, dir = -1) => [[-8, -6], [-10, 0], [-8, 6]].map(([a, b]) => `<path d="M${x0 + dir * -a} ${y0 + b} l${dir * 6} 1 l${-dir * 5} -4Z" fill="#E0F0FF" stroke="${L}" stroke-width="1.1"/>`).join("");
  const tuft = (x, y, n, dir) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * 8} l${dir * 12} 4 l${-dir * 10} 4Z" fill="#C8D8E8" stroke="${L}" stroke-width="1.4"/>`).join("");
  const brows = (dy = 0) => `<path d="M52 ${50 + dy} L88 ${62 + dy} L86 ${69 + dy} L54 ${58 + dy}Z" fill="${L}"/><path d="M140 ${46 + dy} L106 ${60 + dy} L108 ${67 + dy} L138 ${54 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#E8FFFF" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2" ry="5.6" fill="#02040A"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const jawClosed = `<path d="M24 86 Q40 92 66 90" stroke="${L}" stroke-width="2.6" fill="none"/><path d="M32 87 l2 8 l3 -7Z M52 90 l2 8 l3 -8Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const jawOpen = (tongue = false) => `<path d="M24 86 Q44 92 68 90 Q66 112 46 112 Q30 108 24 86Z" fill="#4A0A14" stroke="${L}" stroke-width="2.4"/>
    ${tongue ? `<path d="M36 100 Q32 120 42 122 Q48 118 46 100Z" fill="#E86A86" stroke="${L}" stroke-width="1.4"/>` : `<path d="M32 102 Q44 96 58 102 Q46 108 36 106Z" fill="#D9506E"/>`}
    <path d="M32 87 l2 8 l3 -7Z M52 90 l2 8 l3 -8Z M38 110 l2 -7 l3 6Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const scar = `<path d="M110 54 l12 18 M114 60 l6 -2 M118 66 l6 -2" stroke="#E07A8A" stroke-width="2" stroke-linecap="round"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 70, false)}${eye(118, 66, true)}${jawClosed}`,
    laugh: `${brows(-5)}<path d="M62 70 Q72 62 82 69" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/><path d="M108 66 Q118 58 128 65" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/>${jawOpen()}`,
    hit: `<path d="M54 54 L88 62" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M138 50 L106 60" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 64 L80 70 L64 76" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 60 L110 66 L126 72" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${jawOpen()}`,
    dizzy: `<path d="M54 50 Q70 44 88 56" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M138 44 Q122 42 106 54" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 70)}${spiral(118, 66)}${jawOpen(true)}`,
    defeated: `<path d="M58 64 L88 58" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M134 58 L106 54" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 72 Q72 77 80 72" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M110 68 Q118 73 126 68" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M26 88 Q34 84 42 89 Q50 84 58 89 Q64 86 68 90" stroke="${L}" stroke-width="2.4" fill="none"/><path d="M142 38 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 32} 184 Q${x + 36} 164 ${x + 28} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 36} 194 Q${x + 42} 182 ${x + 32} 178Z" fill="#5A6A80" stroke="${L}" stroke-width="2.2"/>${[0, 10, 20].map((a) => `<path d="M${x - 2 + a} 193 l-4 5 l8 -1Z" fill="#E0F0FF" stroke="${L}" stroke-width="1"/>`).join("")}`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#F4F8FC"/><stop offset="1" stop-color="#C8D8E8"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${eyeC}" stop-opacity=".2"/><stop offset="1" stop-color="${eyeC}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="70" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail"><path d="M136 150 Q170 150 188 120 Q194 100 182 92 Q184 112 170 124 Q156 136 132 136Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
    <path d="M182 92 Q194 100 188 120 Q184 108 176 104Z" fill="#FFFFFF" stroke="${L}" stroke-width="1.6"/></g>
  <g class="bs-leg-r">${leg(112)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M62 98 Q46 144 70 174 Q100 188 132 174 Q152 144 136 96 Q100 82 62 98Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M76 106 Q66 142 80 168 Q100 178 120 168 Q132 142 124 106 Q100 96 76 106Z" fill="#FFFFFF" stroke="#9AB0C8" stroke-width="2"/>
      ${[118, 132, 146].map((y) => `<path d="M88 ${y} l6 6 l6 -6 l6 6 l6 -6" stroke="#9AB0C8" stroke-width="1.6" fill="none"/>`).join("")}
      <path d="M136 104 Q150 146 130 172" stroke="#7AD8FF" stroke-width="3" fill="none" opacity=".8"/>
    </g>
    <g class="bs-arm-r"><path d="M128 104 Q150 108 156 128 Q152 140 142 138 Q138 122 122 116Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="150" cy="138" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>${claws(152, 140, 1)}</g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 20 L58 190" stroke="#3A4A5A" stroke-width="7" stroke-linecap="round"/>
        <path class="bs-orb" d="M44 24 Q14 16 6 44 Q24 40 48 52Z M44 24 Q70 8 82 30 Q64 32 50 46Z" fill="#B8F0FF" fill-opacity=".9" stroke="${iceD}" stroke-width="2.2" ${glow}/>
        <path d="M14 38 l12 2 M70 24 l-10 6" stroke="#FFF" stroke-width="1.8"/>
      </g>
      <path d="M80 98 Q58 104 50 118 Q52 128 60 126 Q66 116 86 110Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="50" cy="118" r="11" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>${claws(48, 118)}
    </g>
    <g class="bs-head">
      <path d="M60 46 L56 2 L88 30Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><path d="M64 34 L62 14 L78 28Z" fill="#E8A0B0"/>
      <path d="M112 28 L138 -4 L144 42Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><path d="M120 28 L134 10 L138 36Z" fill="#E8A0B0"/>
      ${tuft(140, 52, 4, 1)}${tuft(52, 60, 3, -1)}
      <path d="M56 66 Q54 26 98 24 Q140 26 142 64 Q144 96 112 104 Q98 108 84 104 Q66 100 52 94 Q30 92 22 84 Q18 76 30 70 Q44 66 56 66Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M22 84 Q36 88 60 88 Q74 96 96 98 Q80 104 62 100 Q40 98 26 92Z" fill="#FFFFFF" stroke="#9AB0C8" stroke-width="1.4"/>
      <ellipse cx="22" cy="76" rx="6" ry="5" fill="#141418" stroke="${L}" stroke-width="1.6"/><path d="M19 74 q3 -2 6 0" stroke="#5A5A66" stroke-width="1.4" fill="none"/>
      <path d="M140 60 Q146 92 112 102" stroke="#7AD8FF" stroke-width="3" fill="none" opacity=".75"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      ${scar}
    </g>
    <g class="bs-crown">
      <path d="M56 100 Q74 84 96 96 Q92 112 74 114 Q54 110 56 100Z M140 96 Q124 82 104 94 Q108 110 124 112 Q142 108 140 96Z" fill="${ice}" stroke="${iceD}" stroke-width="2.2"/>
      ${[[62, 112], [70, 114], [128, 110], [136, 108]].map(([a, b]) => `<path d="M${a - 3} ${b} l3 10 l3 -10Z" fill="#E0F8FF" stroke="${iceD}" stroke-width="1"/>`).join("")}
      <path d="M64 96 q8 -6 16 -2 M120 92 q8 -2 14 4" stroke="#FFF" stroke-width="1.6" fill="none"/>
    </g>
  </g>
  <g class="bs-leg-l">${leg(62)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(112)}</g><g class="bs-leg-l">${leg(62)}</g></g>
  ${[[16, 30], [182, 50], [190, 170], [10, 160], [100, -10]].map(([a, b]) => `<path class="bs-spark" d="M${a} ${b - 5} v10 M${a - 5} ${b} h10 M${a - 3.5} ${b - 3.5} l7 7 M${a + 3.5} ${b - 3.5} l-7 7" stroke="#E0F8FF" stroke-width="1.6" ${glow}/>`).join("")}`;
}
// Copo para la ventisca del lobo (capítulo 9).
export const FLAKE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24" width="22" height="22"><g stroke="#E0F8FF" stroke-width="2.4" stroke-linecap="round"><path d="M0 -10 V10 M-10 0 H10 M-7 -7 L7 7 M7 -7 L-7 7"/></g><circle r="2.6" fill="#7AD8FF"/></svg>`;

// ——— Capítulo 10: Escorpión del Oasis ———
// Bandido del Desierto (propuesta A elegida por el dueño): escorpión rojo oscuro, gafas de arena en la
// frente (salen volando con el golpe; conectan con el premio, las gafas del desierto), pañuelo de viaje,
// cinturón con bolsas, dos pinzas grandes y cola con aguijón que gotea veneno verde.
function banditScorpion(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#140A08", dark = "#4A1410", venom = "#7AFF5A", eyeC = "#FFD23A";
  const glow = `filter="url(#${g("glow")})"`;
  const pincer = (cx, cy, s, flip) => { const f = flip ? -1 : 1; return `<g transform="translate(${cx} ${cy}) scale(${f * s} ${s})">
    <path d="M0 0 Q-18 -6 -30 -2 Q-36 6 -30 14 Q-18 18 0 12Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M-28 -2 Q-48 -14 -54 -2 Q-48 0 -40 2Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2"/>
    <path d="M-28 14 Q-48 24 -52 12 Q-46 10 -38 10Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2"/>
    <path d="M-44 -4 l-3 4 M-42 14 l-3 -3" stroke="${dark}" stroke-width="1.6"/></g>`; };
  const brows = (dy = 0) => `<path d="M50 ${54 + dy} L88 ${66 + dy} L86 ${73 + dy} L52 ${62 + dy}Z" fill="${L}"/><path d="M144 ${48 + dy} L108 ${64 + dy} L110 ${71 + dy} L142 ${56 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#FFF6C8" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2" ry="5.6" fill="#0A0200"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const mouthClosed = `<path d="M80 94 Q98 88 118 94" stroke="${L}" stroke-width="2.6" fill="none"/>
    <path d="M84 94 q-6 8 -2 14 q4 -4 6 -10Z M114 93 q6 8 2 14 q-4 -4 -6 -10Z" fill="#3A1410" stroke="${L}" stroke-width="1.6"/>`;
  const mouthOpen = (tongue = false) => `<path d="M82 92 Q98 86 116 92 Q114 112 98 112 Q84 110 82 92Z" fill="#4A0A14" stroke="${L}" stroke-width="2.2"/>
    ${tongue ? `<path d="M94 102 Q92 118 99 118 Q104 116 102 102Z" fill="#7AFF5A" stroke="${L}" stroke-width="1.2"/>` : `<path d="M88 104 Q98 98 110 104 Q100 108 92 107Z" fill="#D9506E"/>`}
    <path d="M80 92 q-10 8 -6 18 q6 -4 8 -14Z M118 91 q10 8 6 18 q-6 -4 -8 -14Z" fill="#3A1410" stroke="${L}" stroke-width="1.6"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 74, false)}${eye(120, 70, true)}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M62 74 Q72 66 82 73" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/><path d="M110 70 Q120 62 130 69" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/>${mouthOpen()}`,
    hit: `<path d="M52 58 L88 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M142 52 L108 64" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 68 L80 74 L64 80" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 64 L112 70 L128 76" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouthOpen()}`,
    dizzy: `<path d="M52 54 Q70 48 88 60" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M142 48 Q124 46 108 58" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 74)}${spiral(120, 70)}${mouthOpen(true)}`,
    defeated: `<path d="M58 68 L88 60" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M136 62 L108 56" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 76 Q72 81 80 76" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M112 72 Q120 77 128 72" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M82 96 Q90 92 98 96 Q106 92 116 96" stroke="${L}" stroke-width="2.4" fill="none"/><path d="M146 44 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const segs = [[136, 152, 15], [158, 138, 14], [174, 114, 13], [180, 86, 12], [174, 58, 11], [158, 34, 10], [140, 18, 9]];
  const legs = (side) => (side < 0 ? [[70, 178], [82, 182]] : [[120, 182], [132, 178]]).map(([a, b]) => `<path d="M${a} ${b - 10} q${side * 10} 6 ${side * 12} 18" stroke="${L}" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M${a} ${b - 10} q${side * 10} 6 ${side * 12} 18" stroke="#8A2A1E" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join("");
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#C8503A"/><stop offset="1" stop-color="#8A2A1E"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#FFB86A" stop-opacity=".2"/><stop offset="1" stop-color="#FFB86A" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="76" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail">
    ${segs.map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r * 0.82}" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><path d="M${a - r * .6} ${b - r * .2} q${r * .6} ${-r * .4} ${r * 1.2} 0" stroke="#C8503A" stroke-width="1.6" fill="none" opacity=".7"/>`).join("")}
    <path d="M134 12 Q118 -2 98 2 Q110 12 126 26Z" fill="#2A1410" stroke="${L}" stroke-width="2.2"/>
    <circle class="bs-venom" cx="100" cy="3" r="3.8" fill="${venom}" ${glow}/><circle class="bs-venom" cx="98" cy="12" r="2.4" fill="${venom}" ${glow}/>
  </g>
  <g class="bs-leg-r">${legs(1)}</g><g class="bs-leg-l">${legs(-1)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M60 106 Q46 150 70 176 Q100 188 132 176 Q154 150 140 104 Q100 88 60 106Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${[124, 140, 156].map((y) => `<path d="M${68 + (y - 120) / 6} ${y} Q100 ${y + 8} ${134 - (y - 120) / 6} ${y}" stroke="${dark}" stroke-width="2" fill="none"/>`).join("")}
      <path d="M140 110 Q152 150 130 174" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M60 116 Q100 134 140 114 L138 126 Q100 144 62 128Z" fill="#E0A848" stroke="${L}" stroke-width="2"/><path d="M128 120 l14 30 l-10 -4 l-4 10 l-8 -30Z" fill="#E0A848" stroke="${L}" stroke-width="2"/>
      <path d="M64 150 Q100 160 136 150 L136 158 Q100 168 64 158Z" fill="#5A3A1E" stroke="${L}" stroke-width="1.6"/>${[[78, 158], [120, 158]].map(([a, b]) => `<rect x="${a - 6}" y="${b}" width="12" height="10" rx="2" fill="#7A5228" stroke="${L}" stroke-width="1.4"/>`).join("")}
    </g>
    <g class="bs-arm-r">${pincer(134, 112, 1.35, true)}</g>
    <g class="bs-head">
      <path d="M56 64 Q54 28 98 26 Q142 28 142 66 Q144 100 110 108 Q98 110 86 108 Q54 102 56 64Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M142 62 Q146 96 112 106" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".75"/>
      <path d="M62 52 Q98 38 136 50" stroke="${dark}" stroke-width="2" fill="none"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M60 44 Q100 30 140 44" stroke="#5A3A1E" stroke-width="5" fill="none"/>
        ${[[80, 40], [118, 38]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="11" fill="#E8A860" stroke="#3A2A1E" stroke-width="3.6"/><circle cx="${a}" cy="${b}" r="7" fill="#8FE0FF" opacity=".8"/><path d="M${a - 4} ${b - 3} q3 -3 7 -1" stroke="#FFF" stroke-width="1.8" fill="none"/>`).join("")}
      </g>
    </g>
    <g class="bs-arm-l">${pincer(70, 116, 1.4, false)}<g class="bs-staff"></g></g>
  </g>`;
}

// ——— Capítulo 11: Jaguar Esmeralda ———
// Guardián de la Selva (propuesta A elegida por el dueño): jaguar dorado con rosetas negras, ojos
// esmeralda que brillan, corona de hojas con esmeralda (sale volando con el golpe), collar de
// esmeraldas, brazaletes de enredadera, lanza con punta de esmeralda y sus dos manos con garras.
function jungleJaguar(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#100C08", spot = "#2A1A0E", eyeC = "#3AE88A";
  const glow = `filter="url(#${g("glow")})"`;
  const rosette = (x, y, r) => `<path d="M${x - r} ${y} a${r} ${r * .85} 0 1 1 ${r * 2} 0 a${r} ${r * .85} 0 1 1 ${-r * 2} 0" fill="none" stroke="${spot}" stroke-width="${r * .55}" stroke-dasharray="${r * 1.2} ${r * .5}"/><circle cx="${x}" cy="${y}" r="${r * .3}" fill="${spot}" opacity=".6"/>`;
  const spots = (pts) => pts.map(([a, b, r]) => rosette(a, b, r)).join("");
  const claws = (x0, y0, dir) => [-6, 0, 6].map((b) => `<path d="M${x0} ${y0 + b} l${dir * 7} 1 l${-dir * 6} -4Z" fill="#F2E6D0" stroke="${L}" stroke-width="1"/>`).join("");
  const brows = (dy = 0) => `<path d="M54 ${52 + dy} L88 ${62 + dy} L86 ${68 + dy} L56 ${60 + dy}Z" fill="${L}"/><path d="M142 ${48 + dy} L108 ${60 + dy} L110 ${66 + dy} L140 ${56 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#E0FFE8" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="1.8" ry="5.8" fill="#020A04"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const muzzle = `<path d="M74 86 Q70 104 88 108 Q98 110 106 108 Q124 104 120 86 Q98 78 74 86Z" fill="#FAE8C0" stroke="#B88A48" stroke-width="1.4"/>
    <path d="M90 82 Q98 78 106 82 Q104 90 98 92 Q92 90 90 82Z" fill="#2A1410" stroke="${L}" stroke-width="1.6"/>
    <path d="M76 94 l-22 -4 M76 98 l-22 2 M120 92 l20 -4 M120 96 l20 2" stroke="#FFF" stroke-width="1.4"/><path d="M68 74 l-4 10 M124 70 l4 10" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>`;
  const mouthClosed = `<path d="M98 92 V98 M98 98 Q90 104 84 100 M98 98 Q106 104 112 100" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M86 99 l2 7 l3 -6Z M108 99 l-2 7 l-3 -6Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const mouthOpen = (tongue = false) => `<path d="M98 92 V96" stroke="${L}" stroke-width="2.4"/><path d="M80 98 Q98 94 116 98 Q114 118 98 120 Q82 118 80 98Z" fill="#4A0A14" stroke="${L}" stroke-width="2.4"/>
    ${tongue ? `<path d="M92 110 Q90 126 98 126 Q104 124 102 110Z" fill="#E86A86" stroke="${L}" stroke-width="1.4"/>` : `<path d="M86 112 Q98 106 110 112 Q100 118 90 116Z" fill="#D9506E"/>`}
    <path d="M84 99 l2 7 l3 -6Z M110 99 l-2 7 l-3 -6Z M88 118 l2 -6 l3 5Z M106 118 l-2 -6 l-3 5Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(74, 70, false)}${eye(120, 66, true)}${muzzle}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M64 70 Q74 62 84 69" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M110 66 Q120 58 130 65" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${muzzle}${mouthOpen()}`,
    hit: `<path d="M56 56 L88 62" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M140 52 L108 60" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M66 64 L82 70 L66 76" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 60 L112 66 L128 72" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${muzzle}${mouthOpen()}`,
    dizzy: `<path d="M56 52 Q72 46 88 58" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M140 46 Q124 44 108 56" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(74, 70)}${spiral(120, 66)}${muzzle}${mouthOpen(true)}`,
    defeated: `<path d="M60 66 L88 58" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M136 60 L108 54" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M66 72 Q74 77 82 72" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M112 68 Q120 73 128 68" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${muzzle}
      <path d="M86 102 Q92 98 98 102 Q104 98 110 102" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M140 40 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 34} 184 Q${x + 38} 164 ${x + 30} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 36} 194 Q${x + 42} 182 ${x + 32} 178Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2"/>${rosette(x + 16, 166, 4)}`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#F5C460"/><stop offset="1" stop-color="#D89A2A"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="${eyeC}" stop-opacity=".2"/><stop offset="1" stop-color="${eyeC}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="70" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail"><path d="M134 160 Q172 164 182 132 Q186 110 172 100" stroke="${L}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M134 160 Q172 164 182 132 Q186 110 172 100" stroke="#D89A2A" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${[[156, 160], [174, 146], [182, 126]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${spot}"/>`).join("")}<circle cx="172" cy="100" r="5" fill="${spot}"/></g>
  <g class="bs-leg-r">${leg(110)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M62 98 Q46 144 70 174 Q100 188 132 174 Q152 144 136 96 Q100 82 62 98Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M78 106 Q68 142 82 168 Q100 176 118 168 Q130 142 122 106 Q100 98 78 106Z" fill="#FAE8C0"/>
      ${spots([[68, 130, 5], [130, 124, 5], [72, 156, 4], [128, 152, 4.5]])}
      <path d="M136 104 Q150 146 130 172" stroke="#7AFFB0" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M66 100 Q100 116 134 100" stroke="#5A3A1E" stroke-width="3" fill="none"/>${[[76, 106], [88, 110], [100, 112], [112, 110], [124, 106]].map(([a, b], i) => `<path d="M${a} ${b - 4} l5 6 l-5 6 l-5 -6Z" fill="${i % 2 ? eyeC : "#1E9A5A"}" stroke="${L}" stroke-width="1.2" ${glow}/>`).join("")}
    </g>
    <g class="bs-arm-r"><path d="M128 104 Q150 108 156 128 Q152 140 142 138 Q138 122 122 116Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="150" cy="138" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>${claws(158, 140, 1)}<path d="M144 132 q8 -4 14 2" stroke="#2E8A4A" stroke-width="3.4" fill="none"/></g>
    <g class="bs-arm-l">
      <g class="bs-staff">
        <path d="M44 20 L58 190" stroke="#5A3A1E" stroke-width="7" stroke-linecap="round"/><path d="M44 20 L58 190" stroke="#8A5A2E" stroke-width="3.4" stroke-linecap="round"/>
        <path class="bs-orb" d="M44 -6 L54 18 L44 30 L34 18Z" fill="${eyeC}" stroke="#1A6A3A" stroke-width="2" ${glow}/><path d="M40 32 q8 6 12 0" stroke="#2E8A4A" stroke-width="3" fill="none"/>
        <path d="M38 36 q-6 10 -2 18 M50 36 q6 10 2 18" stroke="#2E8A4A" stroke-width="2" fill="none"/>
      </g>
      <path d="M80 98 Q58 104 50 118 Q52 128 60 126 Q66 116 86 110Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
      <circle cx="50" cy="118" r="11" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>${claws(42, 118, -1)}
      <path d="M40 112 q10 -4 18 2 M42 124 q10 -2 16 4" stroke="#2E8A4A" stroke-width="3.4" fill="none"/>
    </g>
    <g class="bs-head">
      <circle cx="62" cy="34" r="12" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><circle cx="62" cy="34" r="6" fill="#F0B8A0"/>
      <circle cx="134" cy="30" r="12" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><circle cx="134" cy="30" r="6" fill="#F0B8A0"/>
      <path d="M56 66 Q54 28 98 26 Q142 28 142 66 Q144 98 112 106 Q98 110 84 106 Q54 98 56 66Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      ${spots([[112, 40, 4.5], [86, 36, 4], [130, 52, 4], [64, 54, 3.6]])}
      <path d="M142 62 Q146 96 112 104" stroke="#7AFFB0" stroke-width="3" fill="none" opacity=".75"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        ${[[66, 30, -30], [80, 22, -14], [96, 18, 0], [112, 20, 14], [128, 26, 30]].map(([a, b, r], i) => `<g transform="rotate(${r} ${a} ${b})"><path d="M${a} ${b + 8} Q${a - 8} ${b - 6} ${a} ${b - 18} Q${a + 8} ${b - 6} ${a} ${b + 8}Z" fill="${i % 2 ? "#3AAA5A" : "#2E8A4A"}" stroke="#123A1E" stroke-width="1.6"/><path d="M${a} ${b + 6} V${b - 14}" stroke="#123A1E" stroke-width="1"/></g>`).join("")}
        <path d="M96 22 l5 6 l-5 6 l-5 -6Z" fill="${eyeC}" stroke="${L}" stroke-width="1.4" ${glow}/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(60)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(110)}</g><g class="bs-leg-l">${leg(60)}</g></g>`;
}

// ——— Capítulo 12: Castor Inventor ———
// Inventor Loco (propuesta A elegida por el dueño): castor café con lentes de inventor amarillos y lupa
// extra (salen volando con el golpe; conectan con el premio, los lentes de inventor), bata de laboratorio
// con herramientas, llave inglesa gigante, chispas y sus dos manos.
function madBeaver(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#140C08", eyeC = "#FF8A2A";
  const glow = `filter="url(#${g("glow")})"`;
  const hand = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><path d="M${cx - 6} ${cy + 6} v4 M${cx} ${cy + 8} v4 M${cx + 6} ${cy + 6} v4" stroke="${L}" stroke-width="1.6"/>`;
  const brows = (dy = 0) => `<path d="M52 ${56 + dy} L88 ${66 + dy} L86 ${72 + dy} L54 ${64 + dy}Z" fill="${L}"/><path d="M144 ${52 + dy} L108 ${64 + dy} L110 ${70 + dy} L142 ${60 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 10} ${y + (flip ? -4 : 2)} Q${x} ${y - 8} ${x + 10} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 7} ${x - 10} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 5} ${y + 1} Q${x} ${y + 4} ${x + 5} ${y}" stroke="#FFE0B0" stroke-width="1.8" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2" ry="5" fill="#0A0400"/><circle cx="${x + (flip ? 2.6 : -2.6)}" cy="${y - 2.6}" r="1.6" fill="#FFF"/>`;
  const teeth = (open) => open
    ? `<path d="M80 96 Q98 92 116 96 Q114 118 98 120 Q82 118 80 96Z" fill="#4A0A14" stroke="${L}" stroke-width="2.2"/><path d="M90 95 h16 v12 q-8 3 -16 0Z" fill="#FFF6D8" stroke="${L}" stroke-width="2"/><path d="M98 95 v13" stroke="${L}" stroke-width="1.6"/>`
    : `<path d="M98 90 V96 M98 96 Q88 100 82 96 M98 96 Q108 100 114 96" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M90 96 h16 v14 q-8 3 -16 0Z" fill="#FFF6D8" stroke="${L}" stroke-width="2"/><path d="M98 96 v15" stroke="${L}" stroke-width="1.6"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 72, false)}${eye(120, 68, true)}${teeth(false)}`,
    laugh: `${brows(-5)}<path d="M62 72 Q72 64 82 71" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/><path d="M110 68 Q120 60 130 67" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/>${teeth(true)}`,
    hit: `<path d="M54 60 L88 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M142 56 L108 64" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 66 L80 72 L64 78" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 62 L112 68 L128 74" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${teeth(true)}`,
    dizzy: `<path d="M54 56 Q70 50 88 62" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M142 50 Q124 48 108 60" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 72)}${spiral(120, 68)}${teeth(true)}`,
    defeated: `<path d="M58 70 L88 62" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M138 64 L108 58" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 78 Q72 83 80 78" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M112 74 Q120 79 128 74" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M90 98 h16 v10 q-8 3 -16 0Z" fill="#FFF6D8" stroke="${L}" stroke-width="2"/><path d="M146 46 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 34} 184 Q${x + 38} 164 ${x + 30} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 36} 194 Q${x + 42} 182 ${x + 32} 178Z" fill="#4A2E18" stroke="${L}" stroke-width="2.2"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#B8824E"/><stop offset="1" stop-color="#8A5A32"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#FFB86A" stop-opacity=".2"/><stop offset="1" stop-color="#FFB86A" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="74" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-tail"><path d="M136 150 Q170 140 190 160 Q196 180 178 188 Q152 192 136 172Z" fill="#4A3A34" stroke="${L}" stroke-width="2.6"/>
    <path d="M146 158 L180 182 M156 152 L188 172 M144 170 L172 188 M160 150 L148 172 M174 154 L156 184 M186 164 L168 188" stroke="#2A1E1A" stroke-width="1.6"/></g>
  <g class="bs-leg-r">${leg(110)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M58 100 Q42 148 68 176 Q100 190 134 176 Q156 148 140 98 Q100 84 58 100Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M76 108 Q66 144 82 168 Q100 178 118 168 Q132 144 124 108 Q100 98 76 108Z" fill="#E8C8A0"/>
      <path d="M138 106 Q152 148 132 174" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M58 100 Q42 148 68 176 L80 174 Q66 140 80 104Z M140 98 Q156 148 132 176 L120 174 Q134 140 120 102Z" fill="#F2F4F6" stroke="${L}" stroke-width="2.2"/>
      <rect x="116" y="130" width="14" height="16" rx="2" fill="#E0E4E8" stroke="${L}" stroke-width="1.4"/><path d="M120 130 v-8 M126 130 v-10" stroke="#8A8A92" stroke-width="2.4"/>
    </g>
    <g class="bs-arm-r"><path d="M130 106 Q152 112 156 132 Q150 142 142 140 Q138 124 124 118Z" fill="#F2F4F6" stroke="${L}" stroke-width="2.4"/>${hand(150, 140)}</g>
    <g class="bs-arm-l">
      <g class="bs-staff"><g transform="rotate(-24 42 100)"><rect x="36" y="40" width="12" height="120" rx="5" fill="#9AA2AE" stroke="${L}" stroke-width="2.2"/>
        <path d="M24 14 Q42 -2 60 14 L54 26 L46 22 L46 40 L38 40 L38 22 L30 26Z" fill="#9AA2AE" stroke="${L}" stroke-width="2.2"/><path d="M40 60 v80" stroke="#C8D0DA" stroke-width="2"/></g></g>
      <path d="M74 106 Q54 110 46 124 Q48 134 58 132 Q62 120 80 116Z" fill="#F2F4F6" stroke="${L}" stroke-width="2.4"/>${hand(46, 128)}
    </g>
    <g class="bs-head">
      <circle cx="62" cy="36" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><circle cx="62" cy="36" r="5" fill="#E0A890"/>
      <circle cx="134" cy="32" r="10" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/><circle cx="134" cy="32" r="5" fill="#E0A890"/>
      <path d="M54 68 Q50 28 98 26 Q144 28 144 68 Q146 100 112 108 Q98 112 84 108 Q52 100 54 68Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M144 62 Q148 98 112 106" stroke="#FFB86A" stroke-width="3" fill="none" opacity=".75"/>
      <path d="M72 84 Q68 104 90 110 Q100 112 110 110 Q130 104 124 84 Q100 76 72 84Z" fill="#E8C8A0" stroke="#A87A4E" stroke-width="1.4"/>
      <ellipse cx="98" cy="84" rx="9" ry="6" fill="#2A1410" stroke="${L}" stroke-width="1.6"/>
      <path d="M80 92 l-18 -2 M80 96 l-18 3 M116 92 l18 -2 M116 96 l18 3" stroke="#3A2A1E" stroke-width="1.3"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <path d="M56 54 Q98 40 142 52" stroke="#3A2A1E" stroke-width="5" fill="none"/>
        ${[[78, 50, 12], [118, 46, 12]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#F5C842" stroke="#3A2A1E" stroke-width="3.6"/><circle cx="${a}" cy="${b}" r="${r - 4}" fill="#8FE0FF" opacity=".85"/><path d="M${a - 4} ${b - 4} q3 -3 7 -1" stroke="#FFF" stroke-width="1.8" fill="none"/>`).join("")}
        <circle cx="132" cy="38" r="6" fill="#8FE0FF" stroke="#3A2A1E" stroke-width="2"/><path d="M128 42 l-6 6" stroke="#3A2A1E" stroke-width="2"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(60)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(110)}</g><g class="bs-leg-l">${leg(60)}</g></g>
  ${[[26, 20], [40, 6], [16, 36]].map(([a, b]) => `<path class="bs-spark" d="M${a} ${b} l3 -6 l1 5 l5 -2 l-3 6" stroke="#FFD23A" stroke-width="2" fill="none" ${glow}/>`).join("")}`;
}
// Invento-bomba para el ataque del castor (capítulo 12).
export const BOMB_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -14 40 42" width="40" height="42"><circle cx="16" cy="16" r="12" fill="#3A3A44" stroke="#14141A" stroke-width="2"/><rect x="12" y="1" width="8" height="5" fill="#8A8A92" stroke="#14141A" stroke-width="1.4"/><path d="M16 1 q4 -8 10 -6" stroke="#8A6A3A" stroke-width="2" fill="none"/><circle cx="27" cy="-6" r="3" fill="#FFD23A"/><path d="M10 12 q2 -4 6 -4" stroke="#8A8A92" stroke-width="2" fill="none"/><path d="M4 18 l-6 2 M28 18 l6 2" stroke="#C8C8D0" stroke-width="2"/></svg>`;

// ——— Capítulo 13: Tiburón Rey ———
// Megalodón Ancestral (propuesta C elegida por el dueño): tiburón gris oscuro y enorme, placas de coral
// negro con borde rojo (las de la cabeza salen volando con el golpe), ojos rojos que brillan, cicatrices,
// dientes gigantes, dos aletas-brazo y se para sobre su cola.
function megalodon(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#08101A", eyeC = "#FF2A2A", dark = "#1A1C24";
  const glow = `filter="url(#${g("glow")})"`;
  const plate = (a, b) => `<path d="M${a - 8} ${b + 6} L${a} ${b - 10} L${a + 8} ${b + 6}Z" fill="#14161E" stroke="#FF3A3A" stroke-width="1.4" stroke-opacity=".7"/>`;
  const brows = (dy = 0) => `<path d="M48 ${64 + dy} L88 ${76 + dy} L86 ${83 + dy} L50 ${72 + dy}Z" fill="${L}"/><path d="M140 ${58 + dy} L108 ${74 + dy} L110 ${81 + dy} L138 ${66 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#FFC0C0" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2.4" ry="5.6" fill="#02060A"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const topTeeth = (dy = 0) => Array.from({ length: 7 }, (_, i) => { const t = i / 6, xx = 36 + t * 84, yy = 100 + dy + Math.sin(Math.PI * t) * 10; return `<path d="M${xx - 5} ${yy - 2} l5 10 l5 -10Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`; }).join("");
  const botTeeth = (y0 = 134) => Array.from({ length: 6 }, (_, i) => { const t = i / 5, xx = 44 + t * 74, yy = y0 - Math.sin(Math.PI * t) * 4; return `<path d="M${xx - 5} ${yy + 2} l5 -10 l5 10Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`; }).join("");
  const mouthOpen = (big = false, tongue = false) => `<path d="M30 96 Q60 118 130 108 Q120 ${big ? 152 : 140} 80 ${big ? 152 : 140} Q44 ${big ? 148 : 136} 30 96Z" fill="#4A0A14" stroke="${L}" stroke-width="2.6"/>
    ${tongue ? `<path d="M66 128 Q62 152 76 154 Q86 150 82 128Z" fill="#E86A86" stroke="${L}" stroke-width="1.6"/>` : ""}${topTeeth()}${botTeeth(big ? 146 : 134)}`;
  const mouthShut = `<path d="M30 100 Q60 116 130 110" stroke="${L}" stroke-width="3" fill="none"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${38 + i * 11} ${103 + Math.sin(Math.PI * i / 7) * 6} l4 8 l4 -8Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`).join("")}`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(70, 84, false)}${eye(120, 80, true)}${mouthOpen()}`,
    laugh: `${brows(-5)}<path d="M60 84 Q70 76 80 83" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M110 80 Q120 72 130 79" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${mouthOpen(true)}`,
    hit: `<path d="M50 68 L88 76" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M138 62 L108 74" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M62 78 L78 84 L62 90" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 74 L112 80 L128 86" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouthShut}`,
    dizzy: `<path d="M50 64 Q68 58 88 70" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M138 58 Q120 56 108 68" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(70, 84)}${spiral(120, 80)}${mouthOpen(false, true)}`,
    defeated: `<path d="M54 80 L88 72" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M134 74 L108 68" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M62 88 Q70 93 78 88" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M112 84 Q120 89 128 84" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M40 106 Q52 112 62 106 Q74 114 86 106 Q100 114 116 106" stroke="${L}" stroke-width="3" fill="none"/><path d="M144 52 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#5E6472"/><stop offset="1" stop-color="#3A3E48"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#FF3A3A" stop-opacity=".2"/><stop offset="1" stop-color="#FF3A3A" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="76" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-fin"><path d="M120 40 Q130 2 150 -6 Q150 22 142 46Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><path d="M126 34 Q134 14 144 4" stroke="${dark}" stroke-width="2" fill="none"/></g>
  <g class="bs-leg-l"><path d="M100 176 Q74 168 54 186 Q48 196 64 196 Q86 196 100 186 Q114 196 138 196 Q154 196 146 186 Q126 168 100 176Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/></g>
  <g class="bs-upper">
    <g class="bs-arm-r"><path d="M132 110 Q160 116 170 140 Q160 150 148 140 Q142 126 128 122Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><path d="M166 140 l8 -4 M168 146 l8 2" stroke="#E8E8F0" stroke-width="2.4" stroke-linecap="round"/></g>
    <g class="bs-head">
      <path d="M54 54 Q60 18 102 16 Q150 18 158 68 Q166 122 150 156 Q132 184 98 182 Q62 180 46 154 Q30 128 34 98 Q40 70 54 54Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3.2"/>
      <path d="M158 74 Q166 124 148 156" stroke="#FF3A3A" stroke-width="3.2" fill="none" opacity=".8"/>
      <path d="M36 110 Q70 122 128 114 Q152 112 154 128 Q150 160 128 174 Q100 186 70 176 Q46 162 40 132Z" fill="#9AA0AE" stroke="#5E6472" stroke-width="2"/>
      ${[0, 1, 2].map((i) => `<path d="M${142 - i * 6} ${70 + i * 10} q-4 8 0 14" stroke="${dark}" stroke-width="2.4" fill="none"/>`).join("")}
      ${plate(146, 100)}${plate(136, 150)}
      <path d="M60 70 l-10 22 M64 74 l-6 4 M60 82 l-6 2 M128 70 l10 18" stroke="#8A8A96" stroke-width="2" stroke-linecap="round"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">${plate(66, 54)}${plate(96, 34)}${plate(126, 44)}</g>
    </g>
    <g class="bs-arm-l"><path d="M62 120 Q36 126 22 146 Q26 156 38 152 Q46 138 68 132Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><path d="M20 146 l-8 -4 M22 152 l-8 2" stroke="#E8E8F0" stroke-width="2.4" stroke-linecap="round"/><g class="bs-staff"></g></g>
  </g>
  ${[[16, 40], [186, 60], [14, 170], [190, 170]].map(([a, b]) => `<circle class="bs-spark" cx="${a}" cy="${b}" r="2.4" fill="#FF5A5A" ${glow}/>`).join("")}`;
}

// ——— Capítulo 14: Gorila Sabio ———
// Profesor Sabio (propuesta A elegida por el dueño): gorila de lomo oscuro con birrete de graduado y borla
// (sale volando con el golpe, con sus lentes; conecta con el premio, el birrete de sabio), lentes redondos,
// toga con banda dorada, libro gigante en la mano y sus dos manos (puños).
function professorGorilla(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0C0A0E", skinD = "#2A2228", eyeC = "#FFD23A";
  const glow = `filter="url(#${g("glow")})"`;
  const fist = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cx="0" cy="0" rx="16" ry="14" fill="${skinD}" stroke="${L}" stroke-width="2.4"/><path d="M-10 -6 q4 -4 8 0 M-2 -7 q4 -4 8 0 M6 -6 q4 -3 7 1" stroke="${L}" stroke-width="1.6" fill="none"/></g>`;
  const brows = (dy = 0) => `<path d="M60 ${58 + dy} L90 ${68 + dy} L88 ${74 + dy} L62 ${64 + dy}Z" fill="${L}"/><path d="M140 ${54 + dy} L110 ${66 + dy} L112 ${72 + dy} L138 ${60 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 10} ${y + (flip ? -4 : 2)} Q${x} ${y - 8} ${x + 10} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 7} ${x - 10} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 5} ${y + 1} Q${x} ${y + 4} ${x + 5} ${y}" stroke="#FFF6C8" stroke-width="1.8" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2" ry="4.8" fill="#000"/><circle cx="${x + (flip ? 2.6 : -2.6)}" cy="${y - 2.6}" r="1.5" fill="#FFF"/>`;
  const nose = `<path d="M86 82 Q100 76 114 82 Q112 92 100 92 Q88 92 86 82Z" fill="${skinD}" stroke="${L}" stroke-width="1.6"/><ellipse cx="94" cy="84" rx="3" ry="2.4" fill="${L}"/><ellipse cx="106" cy="84" rx="3" ry="2.4" fill="${L}"/>`;
  const mouthClosed = `<path d="M84 98 Q100 92 116 98" stroke="${L}" stroke-width="2.6" fill="none"/><path d="M88 98 l2 6 l3 -5Z M108 97 l2 6 l3 -6Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`;
  const mouthOpen = (tongue = false) => `<path d="M82 94 Q100 90 118 94 Q116 112 100 112 Q84 112 82 94Z" fill="#4A0A14" stroke="${L}" stroke-width="2.2"/>
    ${tongue ? `<path d="M94 104 Q92 118 100 118 Q106 116 104 104Z" fill="#E86A86" stroke="${L}" stroke-width="1.2"/>` : `<path d="M88 106 Q100 100 112 106 Q100 110 92 109Z" fill="#D9506E"/>`}
    <path d="M86 95 l2 7 l3 -6Z M110 94 l2 7 l3 -7Z" fill="#FFF" stroke="${L}" stroke-width="1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(78, 72, false)}${eye(120, 68, true)}${nose}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M68 72 Q78 64 88 71" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/><path d="M110 68 Q120 60 130 67" stroke="${eyeC}" stroke-width="4.2" fill="none" stroke-linecap="round" ${glow}/>${nose}${mouthOpen()}`,
    hit: `<path d="M62 62 L90 68" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M138 58 L110 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M70 66 L86 72 L70 78" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 62 L112 68 L128 74" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${nose}${mouthOpen()}`,
    dizzy: `<path d="M62 58 Q76 52 90 62" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M138 52 Q124 50 110 60" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(78, 72)}${spiral(120, 68)}${nose}${mouthOpen(true)}`,
    defeated: `<path d="M64 70 L90 64" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M136 64 L110 60" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M70 78 Q78 83 86 78" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M112 74 Q120 79 128 74" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>${nose}
      <path d="M86 100 Q92 96 100 100 Q108 96 114 100" stroke="${L}" stroke-width="2.4" fill="none"/><path d="M146 44 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 34} 184 Q${x + 38} 164 ${x + 30} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 12} 194 L${x + 38} 194 Q${x + 44} 182 ${x + 34} 178Z" fill="${skinD}" stroke="${L}" stroke-width="2.2"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#6A6A76"/><stop offset="1" stop-color="#3A3A42"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#B86AFF" stop-opacity=".2"/><stop offset="1" stop-color="#B86AFF" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="108" ry="100" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="78" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-cape"><path d="M64 98 Q30 130 34 188 L58 180 L70 192 L86 180 L100 194 L114 180 L130 192 L142 180 L166 188 Q170 130 136 98Z" fill="#1E1A2E" stroke="${L}" stroke-width="2.4"/></g>
  <g class="bs-leg-r">${leg(112)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M52 100 Q36 150 64 178 Q100 192 138 178 Q164 150 148 98 Q100 80 52 100Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M72 110 Q64 146 80 166 Q100 174 120 166 Q136 146 128 110 Q100 100 72 110Z" fill="#5A4A52" stroke="${L}" stroke-width="1.6"/>
      <path d="M84 124 q16 6 32 0 M82 142 q18 6 36 0" stroke="${L}" stroke-width="1.6" fill="none" opacity=".5"/>
      <path d="M146 106 Q160 150 136 176" stroke="#C8D0DA" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M70 102 L100 150 L130 102" stroke="#F5C842" stroke-width="7" fill="none"/><path d="M70 102 L100 150 L130 102" stroke="#B88A1A" stroke-width="1.4" fill="none"/>
    </g>
    <g class="bs-arm-r"><path d="M136 100 Q170 110 172 150 Q164 160 152 154 Q150 128 130 118Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>${fist(162, 158)}</g>
    <g class="bs-arm-l">
      <path d="M64 100 Q32 108 28 146 Q36 158 48 152 Q50 128 70 118Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
      <g class="bs-staff"><g transform="rotate(-12 40 120)"><rect x="6" y="96" width="44" height="34" rx="3" fill="#7A1A2A" stroke="${L}" stroke-width="2.2"/><path d="M10 100 h36 M10 126 h36" stroke="#F5C842" stroke-width="2"/><path d="M18 108 h20 M18 114 h16" stroke="#F2E6C8" stroke-width="2"/></g></g>
      ${fist(38, 154, 1.05)}
    </g>
    <g class="bs-head">
      <path d="M56 70 Q52 20 100 16 Q148 20 144 70 Q144 100 116 108 Q100 112 84 108 Q56 100 56 70Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M144 62 Q148 98 116 106" stroke="#C8D0DA" stroke-width="3" fill="none" opacity=".75"/>
      <path d="M66 60 Q72 44 100 42 Q128 44 134 60 Q138 82 124 96 Q112 106 100 106 Q88 106 76 96 Q62 82 66 60Z" fill="#6A5A62" stroke="${L}" stroke-width="2"/>
      <path d="M64 60 Q100 44 136 60 L134 66 Q100 52 66 66Z" fill="${skinD}" stroke="${L}" stroke-width="1.6"/>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown">
        <circle cx="78" cy="72" r="13" fill="none" stroke="#C8A040" stroke-width="2.6"/><circle cx="120" cy="68" r="13" fill="none" stroke="#C8A040" stroke-width="2.6"/><path d="M91 71 q8 -4 16 -2" stroke="#C8A040" stroke-width="2.4" fill="none"/>
        <path d="M56 26 L100 8 L144 26 L100 42Z" fill="#14121C" stroke="${L}" stroke-width="2.2"/><path d="M74 32 v10 q26 10 52 0 v-10" fill="#14121C" stroke="${L}" stroke-width="2"/>
        <circle cx="100" cy="25" r="3" fill="#F5C842"/><path class="bs-tassel" d="M100 25 Q128 28 136 46" stroke="#F5C842" stroke-width="2.4" fill="none"/><path d="M132 44 l4 14 l5 -12Z" fill="#F5C842" stroke="${L}" stroke-width="1"/>
      </g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(58)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(112)}</g><g class="bs-leg-l">${leg(58)}</g></g>`;
}
// Libro para el ataque del gorila (capítulo 14).
export const BOOK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 40" width="50" height="40"><rect x="2" y="2" width="46" height="36" rx="3" fill="#7A1A2A" stroke="#0C0A0E" stroke-width="2.4"/><rect x="6" y="6" width="38" height="28" fill="none" stroke="#F5C842" stroke-width="1.6"/><path d="M14 16 h22 M14 22 h16" stroke="#F2E6C8" stroke-width="2.2"/></svg>`;

// ——— Capítulo 15: Oso Polar Ancestral (jefe final) ———
// Oso Cósmico (propuesta B elegida por el dueño): oso polar blanco con una galaxia en el pecho, aureola de
// estrellas (sale volando con el golpe; conecta con el premio final, la aureola de estrellas), capa de espacio
// estrellado, esfera de galaxia en la mano, estrellas alrededor y sus dos manos con garras.
function cosmicBear(uid) {
  const g = (id) => `${uid}${id}`;
  const L = "#0A0E16", eyeC = "#FFD23A";
  const glow = `filter="url(#${g("glow")})"`;
  const star = (a, b, s = 1) => `<path d="M${a} ${b - 5 * s} l${1.6 * s} ${3.4 * s} ${3.4 * s} ${1.6 * s} ${-3.4 * s} ${1.6 * s} ${-1.6 * s} ${3.4 * s} ${-1.6 * s} ${-3.4 * s} ${-3.4 * s} ${-1.6 * s} ${3.4 * s} ${-1.6 * s}Z" fill="#FFE27A"/>`;
  const paw = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="13" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>${[-7, 0, 7].map((d) => `<path d="M${cx + d - 2} ${cy + 10} l2 6 l2 -6" fill="#F5E6A0" stroke="${L}" stroke-width="1"/>`).join("")}<ellipse cx="${cx}" cy="${cy + 2}" rx="5" ry="4" fill="#2A2A4A"/>`;
  const brows = (dy = 0) => `<path d="M52 ${54 + dy} L88 ${66 + dy} L86 ${72 + dy} L54 ${62 + dy}Z" fill="${L}"/><path d="M144 ${50 + dy} L108 ${64 + dy} L110 ${70 + dy} L142 ${58 + dy}Z" fill="${L}"/>`;
  const eye = (x, y, flip) => `<g ${glow}><path d="M${x - 11} ${y + (flip ? -4 : 2)} Q${x} ${y - 9} ${x + 11} ${y + (flip ? 2 : -4)} Q${x + 2} ${y + 8} ${x - 11} ${y + (flip ? -4 : 2)}Z" fill="${eyeC}" stroke="${L}" stroke-width="2.4"/></g>
    <path d="M${x - 6} ${y + 1} Q${x} ${y + 5} ${x + 6} ${y}" stroke="#FFF6C8" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="2.2" ry="5.4" fill="#02040A"/><circle cx="${x + (flip ? 3 : -3)}" cy="${y - 3}" r="1.7" fill="#FFF"/>`;
  const muzzle = `<path d="M74 84 Q70 104 88 110 Q98 112 108 110 Q126 104 122 84 Q98 76 74 84Z" fill="#F4F6FC" stroke="#A8A8C8" stroke-width="1.4"/>
    <path d="M88 82 Q98 76 108 82 Q106 92 98 94 Q90 92 88 82Z" fill="#14141A" stroke="${L}" stroke-width="1.6"/>`;
  const mouthClosed = `<path d="M98 94 V100 M98 100 Q90 106 84 102 M98 100 Q106 106 112 102" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M86 101 l2 7 l3 -6Z M108 101 l-2 7 l-3 -6Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const mouthOpen = (tongue = false) => `<path d="M98 94 V98" stroke="${L}" stroke-width="2.4"/><path d="M80 100 Q98 96 116 100 Q114 120 98 122 Q82 120 80 100Z" fill="#4A0A14" stroke="${L}" stroke-width="2.4"/>
    ${tongue ? `<path d="M92 112 Q90 128 98 128 Q104 126 102 112Z" fill="#E86A86" stroke="${L}" stroke-width="1.4"/>` : `<path d="M86 114 Q98 108 110 114 Q100 120 90 118Z" fill="#D9506E"/>`}
    <path d="M84 101 l2 7 l3 -6Z M110 101 l-2 7 l-3 -6Z M88 120 l2 -6 l3 5Z M106 120 l-2 -6 l-3 5Z" fill="#FFF" stroke="${L}" stroke-width="1.1"/>`;
  const spiral = (x, y) => `<path d="M${x} ${y} m-7 0 a7 7 0 1 1 7 7 a4.6 4.6 0 1 1 -4.6 -4.6 a2.4 2.4 0 1 1 2.4 2.4" stroke="${eyeC}" stroke-width="2.8" fill="none"/>`;
  const faces = {
    angry: `${brows()}${eye(72, 72, false)}${eye(120, 68, true)}${muzzle}${mouthClosed}`,
    laugh: `${brows(-5)}<path d="M62 72 Q72 64 82 71" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/><path d="M110 68 Q120 60 130 67" stroke="${eyeC}" stroke-width="4.4" fill="none" stroke-linecap="round" ${glow}/>${muzzle}${mouthOpen()}`,
    hit: `<path d="M54 58 L88 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M142 54 L108 64" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 66 L80 72 L64 78" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 62 L112 68 L128 74" stroke="${L}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${muzzle}${mouthOpen()}`,
    dizzy: `<path d="M54 54 Q70 48 88 60" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M142 48 Q124 46 108 58" stroke="${L}" stroke-width="7" stroke-linecap="round" fill="none"/>${spiral(72, 72)}${spiral(120, 68)}${muzzle}${mouthOpen(true)}`,
    defeated: `<path d="M58 68 L88 60" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M138 62 L108 56" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
      <path d="M64 76 Q72 81 80 76" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M112 72 Q120 77 128 72" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${muzzle}
      <path d="M86 104 Q92 100 98 104 Q104 100 110 104" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M146 42 q5 8 0 12 q-5 -4 0 -12Z" fill="#8FE0FF" stroke="#2C6E8F" stroke-width="1.2"/>`,
  };
  const leg = (x) => `<path d="M${x} 150 Q${x - 4} 174 ${x} 184 L${x + 36} 184 Q${x + 40} 164 ${x + 32} 150Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.4"/>
    <path d="M${x - 6} 180 Q${x - 6} 194 ${x + 14} 194 L${x + 40} 194 Q${x + 46} 182 ${x + 36} 178Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.2"/>`;
  return `
  <defs>
    <filter id="${g("glow")}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${g("s")}" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E8ECF8"/></radialGradient>
    <radialGradient id="${g("a")}"><stop offset="0" stop-color="#B86AFF" stop-opacity=".26"/><stop offset="1" stop-color="#B86AFF" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="bs-orb" cx="100" cy="100" rx="112" ry="104" fill="url(#${g("a")})"/>
  <ellipse class="bs-shadow" cx="102" cy="194" rx="80" ry="7" fill="rgba(0,0,0,.4)"/>
  <g class="bs-cape"><path d="M60 98 Q20 130 24 190 L52 180 L66 194 L84 182 L100 196 L116 182 L134 194 L148 180 L176 190 Q180 130 140 98Z" fill="#1A1440" stroke="${L}" stroke-width="2.4"/>
    ${[[50, 150], [70, 176], [130, 170], [154, 140], [100, 186], [42, 178]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#FFF"/>`).join("")}</g>
  <g class="bs-leg-r">${leg(112)}</g>
  <g class="bs-upper">
    <g class="bs-body">
      <path d="M50 100 Q34 150 62 178 Q100 192 140 178 Q166 150 150 98 Q100 80 50 100Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M148 106 Q162 150 138 176" stroke="#C8B8FF" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M70 108 Q100 98 130 108 Q134 146 100 158 Q66 146 70 108Z" fill="#2A1E5A" stroke="${L}" stroke-width="2"/>
      <g class="bs-galaxy" ${glow}><path d="M78 130 q22 -14 44 0 q-22 14 -44 0Z" fill="#B86AFF" opacity=".7"/>${[[90, 118], [112, 124], [100, 144], [84, 140], [118, 140]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#FFF"/>`).join("")}</g>
    </g>
    <g class="bs-arm-r"><path d="M136 102 Q166 110 170 144 Q162 154 152 148 Q150 126 130 118Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>${paw(162, 150)}</g>
    <g class="bs-arm-l">
      <path d="M64 102 Q34 110 30 144 Q38 154 48 148 Q50 126 70 118Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/>
      <g class="bs-staff"><g ${glow}><circle class="bs-orb" cx="26" cy="124" r="18" fill="#3A2A8A" stroke="#C8B8FF" stroke-width="2"/><path d="M14 124 q12 -10 24 0 q-12 10 -24 0Z" fill="#B86AFF" opacity=".8"/>${[[20, 116], [32, 130], [28, 118]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.6" fill="#FFF"/>`).join("")}</g></g>
      ${paw(38, 150)}
    </g>
    <g class="bs-head">
      <circle cx="62" cy="34" r="12" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><circle cx="62" cy="34" r="6" fill="#B8B0E8"/>
      <circle cx="136" cy="30" r="12" fill="url(#${g("s")})" stroke="${L}" stroke-width="2.6"/><circle cx="136" cy="30" r="6" fill="#B8B0E8"/>
      <path d="M54 68 Q50 26 98 24 Q146 26 146 68 Q148 100 114 108 Q98 112 84 108 Q52 100 54 68Z" fill="url(#${g("s")})" stroke="${L}" stroke-width="3"/>
      <path d="M146 62 Q150 98 114 106" stroke="#C8B8FF" stroke-width="3" fill="none" opacity=".75"/>
      <g ${glow}><circle cx="116" cy="44" r="1.6" fill="#B86AFF"/><circle cx="84" cy="40" r="1.4" fill="#B86AFF"/></g>
      ${FACES.map((f) => `<g class="bs-face bs-face-${f}">${faces[f]}</g>`).join("")}
      <g class="bs-crown"><g class="bs-halo" ${glow}><ellipse cx="98" cy="8" rx="44" ry="10" fill="none" stroke="#FFD23A" stroke-width="2.4"/>${[[58, 8], [78, -1], [98, -3], [118, -1], [138, 8], [118, 17], [78, 17]].map(([a, b]) => star(a, b)).join("")}</g></g>
    </g>
  </g>
  <g class="bs-leg-l">${leg(56)}</g>
  <g class="bs-ko-legs"><g class="bs-leg-r">${leg(112)}</g><g class="bs-leg-l">${leg(56)}</g></g>
  ${[[18, 30], [184, 40], [190, 160], [12, 176]].map(([a, b]) => `<g class="bs-spark" ${glow}>${star(a, b)}</g>`).join("")}`;
}
// Estrella fugaz para el ataque final (capítulo 15).
export const STAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -14 60 28" width="60" height="28"><path d="M-30 -6 L4 -2 L4 2 L-30 6Z" fill="#FFE27A" opacity=".45"/><path d="M10 -10 l3 6.4 6.4 3 -6.4 3 -3 6.4 -3 -6.4 -6.4 -3 6.4 -3Z" fill="#FFE27A" stroke="#C8901A" stroke-width="1.2"/></svg>`;

// Puntos de cada jefe para la escena final (fracción de su caja): cara y arma.
export const BOSS_POINTS = {
  1: { head: [0.42, 0.32], weapon: [0.2, 0.17], feet: [0.3, 0.95] },
  2: { head: [0.42, 0.3], weapon: [0.24, 0.2], feet: [0.35, 0.9] },
  3: { head: [0.4, 0.34], weapon: [0.19, 0.25], feet: [0.35, 0.92], mouth: [0.12, 0.42] },
  4: { head: [0.42, 0.36], weapon: [0.18, 0.18], feet: [0.4, 0.92], mouth: [0.3, 0.5] },
  5: { head: [0.48, 0.38], weapon: [0.14, 0.27], feet: [0.4, 0.92], mouth: [0.47, 0.58] },
  6: { head: [0.47, 0.36], weapon: [0.2, 0.18], feet: [0.4, 0.92], mouth: [0.47, 0.5] },
  7: { head: [0.48, 0.34], weapon: [0.18, 0.7], feet: [0.4, 0.92], mouth: [0.56, 0.12] },
  8: { head: [0.48, 0.34], weapon: [0.2, 0.3], feet: [0.4, 0.92], mouth: [0.5, 0.5] },
  9: { head: [0.46, 0.34], weapon: [0.18, 0.18], feet: [0.4, 0.92], mouth: [0.16, 0.45] },
  10: { head: [0.46, 0.36], weapon: [0.5, 0.06], feet: [0.4, 0.92], mouth: [0.46, 0.46] },
  11: { head: [0.47, 0.36], weapon: [0.2, 0.1], feet: [0.4, 0.92], mouth: [0.47, 0.5] },
  12: { head: [0.47, 0.38], weapon: [0.22, 0.62], feet: [0.4, 0.92], mouth: [0.47, 0.5] },
  13: { head: [0.46, 0.42], weapon: [0.14, 0.7], feet: [0.4, 0.92], mouth: [0.36, 0.56] },
  14: { head: [0.48, 0.36], weapon: [0.16, 0.56], feet: [0.4, 0.92], mouth: [0.48, 0.5] },
  15: { head: [0.47, 0.36], weapon: [0.16, 0.6], feet: [0.4, 0.92], mouth: [0.47, 0.52] },
};
// Ataque del jefe cuando gana: ola (wave) o rayo (bolt).
export const BOSS_ATTACK = { 1: "wave", 2: "bolt", 3: "fire", 4: "anchor", 5: "ink", 6: "cash", 7: "gears", 8: "rocks", 9: "freeze", 10: "venom", 11: "vines", 12: "bomb", 13: "bite", 14: "book", 15: "stars" };
const FULL_VB = { 2: "-10 -14 220 220", 3: "-16 -16 228 228", 4: "-8 -8 212 212", 5: "-8 -8 212 212", 6: "-8 -8 212 212", 7: "-8 -40 212 236", 8: "-10 -10 214 214", 9: "-10 -14 214 214", 10: "-20 -14 226 226", 11: "-8 -16 212 212", 12: "-8 -14 214 214", 13: "-8 -14 214 214", 14: "-8 -10 214 214", 15: "-12 -24 222 222" };
const HEAD_VB = { 15: "36 -10 126 126", 14: "40 0 120 120", 13: "24 6 150 150", 12: "36 4 124 124", 11: "38 0 120 120", 10: "40 10 116 116", 9: "14 -8 136 136", 8: "30 0 134 134", 7: "40 -4 120 120", 6: "38 4 120 120", 5: "34 0 136 136", 4: "24 4 150 150", 3: "-4 -14 150 150", 1: "40 0 104 104", 2: "14 -10 136 136" };
export const bossPoint = (chapterId, name) => (BOSS_POINTS[chapterId] || BOSS_POINTS[1])[name];

const BOSS_ART = { 1: guardian, 2: eagle, 3: lanternDragon, 4: orcaCaptain, 5: timeOctopus, 6: lionMagnate, 7: tinRobot, 8: stoneMammoth, 9: iceWolf, 10: banditScorpion, 11: jungleJaguar, 12: madBeaver, 13: megalodon, 14: professorGorilla, 15: cosmicBear };
export const hasBossArt = (chapterId) => !!BOSS_ART[chapterId];

let seq = 0;
// SVG del jefe. head: solo la cabeza (para la barra de vida y el mapa).
// Carita del jefe para meterla dentro de otro SVG (p. ej. la burbuja del capítulo). Lleva su propio estilo
// con una clase única para mostrar solo una cara, así funciona igual en la página y convertida en imagen.
export function bossBadgeSvg(chapterId, { x = 0, y = 0, size = 40, face = "angry" } = {}) {
  const art = BOSS_ART[chapterId];
  if (!art) return "";
  const uid = `bb${chapterId}_${++seq}_`;
  return `<svg class="${uid}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${HEAD_VB[chapterId] || "40 0 104 104"}" overflow="hidden"><style>.${uid} .bs-face{display:none}.${uid} .bs-face-${face}{display:inline}.${uid} .bs-orb,.${uid} .bs-shadow,.${uid} .bs-spark{display:none}</style>${art(uid)}</svg>`;
}
export function bossSvg(chapterId, { size = 160, head = false } = {}) {
  const art = BOSS_ART[chapterId];
  if (!art) return "";
  const uid = `bs${chapterId}_${++seq}_`;
  const vb = head ? HEAD_VB[chapterId] || "40 0 104 104" : FULL_VB[chapterId] || "0 0 200 200";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" style="overflow:${head ? "hidden" : "visible"}">${art(uid)}</svg>`;
}
