import { outfitLayers } from './outfits';
import { $t } from "./i18n";
// Axo personalizable (SVG como texto). morph: color real de ajolote. acc: lista de accesorios.
export const MORPHS = {
  leucistico: { name: $t("Leucístico"), body: '#FFB8C8', belly: '#FFE1E8', gill: '#FF5C86', blush: '#FF6B8E' },
  dorado: { name: $t("Dorado"), body: '#FFD36B', belly: '#FFF0C2', gill: '#FF8A5B', blush: '#FF9A6B' },
  salvaje: { name: $t("Salvaje"), body: '#8C9A62', belly: '#BAC690', gill: '#5E7440', blush: '#C27B6A', spots: '#5E6B3E' },
  melanoide: { name: $t("Melanoide"), body: '#3D4360', belly: '#5A617F', gill: '#6E7799', blush: '#8B6F9E', dark: true },
  cobre: { name: $t("Cobre"), body: '#DE9566', belly: '#F6CFB3', gill: '#B4532E', blush: '#E0705A', spots: '#B8714A' },
  lavanda: { name: $t("Lavanda"), body: '#C9B8F7', belly: '#EDE5FF', gill: '#8C6FE6', blush: '#E08FC0' },
};
const INK = '#1E2140';

function gills(c) {
  const one = `
    <path d="M52 72 Q34 56 20 40" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="20" cy="40" r="8" fill="${c}"/><circle cx="33" cy="52" r="6" fill="${c}"/>
    <path d="M44 92 Q24 88 8 84" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="8" cy="84" r="8" fill="${c}"/><circle cx="24" cy="88" r="6" fill="${c}"/>
    <path d="M50 112 Q32 122 18 136" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="18" cy="136" r="8" fill="${c}"/><circle cx="32" cy="124" r="6" fill="${c}"/>`;
  // Cada lado en su grupo (axo-gill-side) para poder "bajar" las branquias cuando Axo está triste.
  return `<g class="axo-gill-side">${one}</g><g transform="translate(200,0) scale(-1,1)"><g class="axo-gill-side">${one}</g></g>`;
}
const sparkle = (x, y, s, c) => `<path transform="translate(${x},${y}) scale(${s})" d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z" fill="${c}"/>`;

const ACC = {
  starhalo: `<ellipse cx="100" cy="22" rx="46" ry="10" fill="none" stroke="#FFE58A" stroke-width="5"/><ellipse cx="100" cy="22" rx="46" ry="10" fill="none" stroke="#FFF8D6" stroke-width="1.5"/><path d="M100 2 L104 12 L114 12 L106 18 L109 28 L100 22 L91 28 L94 18 L86 12 L96 12 Z" fill="#FFD84D" stroke="#C99A1E" stroke-width="1.5" stroke-linejoin="round"/><circle cx="58" cy="20" r="3.5" fill="#FFF1B8"/><circle cx="142" cy="20" r="3.5" fill="#FFF1B8"/><circle cx="76" cy="30" r="2.5" fill="#BFE8FF"/><circle cx="124" cy="30" r="2.5" fill="#BFE8FF"/>`,
  gradcap: `<path d="M62 46 Q62 30 100 30 Q138 30 138 46 L138 56 Q100 48 62 56 Z" fill="#2A2456"/><path d="M30 34 L100 10 L170 34 L100 58 Z" fill="#3A3270" stroke="#1C1840" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="34" r="4" fill="#F5B83D"/><path d="M100 34 Q140 40 150 52 L150 66" stroke="#F5B83D" stroke-width="3" fill="none"/><path d="M146 64 L154 64 L156 78 L144 78 Z" fill="#F5B83D"/>`,
  strawhat: `<ellipse cx="100" cy="52" rx="74" ry="14" fill="#E8C872" stroke="#B8933E" stroke-width="2.5"/><path d="M66 52 Q64 16 100 14 Q136 16 134 52 Z" fill="#F2D98A" stroke="#B8933E" stroke-width="2.5"/><path d="M66 44 Q100 36 134 44 L134 52 Q100 44 66 52 Z" fill="#FF5C86"/><path d="M76 26 L124 26 M72 36 L128 36" stroke="#D9B860" stroke-width="2"/><circle cx="122" cy="46" r="5" fill="#FFF1B8"/>`,
  brassgoggles: `<circle cx="74" cy="92" r="18" fill="rgba(120,230,170,.45)" stroke="#B5803A" stroke-width="6"/><circle cx="126" cy="92" r="18" fill="rgba(120,230,170,.45)" stroke="#B5803A" stroke-width="6"/><circle cx="74" cy="92" r="22" fill="none" stroke="#8A5A2B" stroke-width="2" stroke-dasharray="3 4"/><circle cx="126" cy="92" r="22" fill="none" stroke="#8A5A2B" stroke-width="2" stroke-dasharray="3 4"/><rect x="92" y="88" width="16" height="7" rx="3" fill="#B5803A"/><path d="M66 84 q6 -5 12 -2" stroke="rgba(255,255,255,.85)" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hibiscus: `<g transform="translate(140,34)">${[0,72,144,216,288].map(a => `<ellipse cx="0" cy="-11" rx="8" ry="12" fill="#FF5C86" stroke="#D63A66" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#F5B83D"/><path d="M0 0 L4 -9 M0 0 L-4 -9 M0 0 L8 -4" stroke="#FFE08A" stroke-width="1.5"/></g><path d="M124 46 q-10 4 -16 -4 q10 -4 16 4z" fill="#3FA86B"/>`,
  sandgoggles: `<rect x="50" y="78" width="100" height="8" rx="4" fill="#8A5A2B"/><ellipse cx="76" cy="92" rx="20" ry="16" fill="rgba(255,170,60,.55)" stroke="#C98B1E" stroke-width="5"/><ellipse cx="124" cy="92" rx="20" ry="16" fill="rgba(255,170,60,.55)" stroke="#C98B1E" stroke-width="5"/><path d="M96 92 h8" stroke="#C98B1E" stroke-width="5"/><path d="M66 86 q6 -5 12 -3" stroke="rgba(255,255,255,.8)" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hat: `<ellipse cx="100" cy="46" rx="74" ry="13" fill="#E8C066"/><path d="M68 46 Q66 12 100 12 Q134 12 132 46 Z" fill="#F3D684"/>
        <rect x="67" y="33" width="66" height="9" rx="3" fill="#E4573D"/><path d="M80 22 Q100 16 120 22" stroke="#E0B85A" stroke-width="3" fill="none"/>`,
  glasses: `<circle cx="74" cy="92" r="17" fill="rgba(255,255,255,.22)" stroke="${INK}" stroke-width="4.5"/>
            <circle cx="126" cy="92" r="17" fill="rgba(255,255,255,.22)" stroke="${INK}" stroke-width="4.5"/>
            <path d="M91 90 Q100 85 109 90" stroke="${INK}" stroke-width="4.5" fill="none"/>`,
  scarf: `<path d="M50 132 Q100 150 150 132 L152 146 Q100 166 48 146 Z" fill="#3FD0A8"/>
          <rect x="116" y="142" width="18" height="34" rx="7" transform="rotate(-12 125 159)" fill="#2FB592"/>
          <path d="M56 138 L60 150 M76 144 L78 156 M96 147 L97 159" stroke="#2FB592" stroke-width="3"/>`,
  headphones: `<path d="M38 96 Q36 28 100 28 Q164 28 162 96" stroke="#2B2F4A" stroke-width="9" fill="none" stroke-linecap="round"/>
               <rect x="26" y="78" width="22" height="36" rx="10" fill="#FF6B81"/><rect x="152" y="78" width="22" height="36" rx="10" fill="#FF6B81"/>`,
  flowers: [[46, 58, '#FF6B81'], [64, 44, '#F5B83D'], [84, 38, '#A88BFF'], [104, 37, '#FF6B81'], [124, 41, '#3FD0A8'], [142, 50, '#F5B83D'], [156, 62, '#A88BFF']]
    .map(([x, y, c]) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 6}" cy="${Math.sin(a * Math.PI / 180) * 6}" r="5.5" fill="${c}"/>`).join('')}<circle r="4" fill="#FFF4D6"/></g>`).join(''),
  medal: `<path d="M84 134 L96 170 M116 134 L104 170" stroke="#3E6FD8" stroke-width="8" stroke-linecap="round"/>
          <path d="M84 134 L96 170" stroke="#E4573D" stroke-width="3"/><path d="M116 134 L104 170" stroke="#E4573D" stroke-width="3"/>
          <circle cx="100" cy="178" r="15" fill="#F5B83D" stroke="#C98B1E" stroke-width="3"/>
          <path d="M100 168 L103 175 L110 175 L104.5 179.5 L106.5 187 L100 182.5 L93.5 187 L95.5 179.5 L90 175 L97 175 Z" fill="#FFF1B8"/>`,
  crown: `<path d="M58 50 L64 14 L82 34 L100 8 L118 34 L136 14 L142 50 Z" fill="#F5B83D" stroke="#C98B1E" stroke-width="3" stroke-linejoin="round"/>
          <rect x="56" y="44" width="88" height="12" rx="4" fill="#E0A42E"/>
          <circle cx="100" cy="50" r="5" fill="#FF5C86"/><circle cx="76" cy="50" r="4" fill="#3FD0A8"/><circle cx="124" cy="50" r="4" fill="#6CC4FF"/>
          <circle cx="64" cy="14" r="4" fill="#FFF1B8"/><circle cx="100" cy="8" r="4.5" fill="#FFF1B8"/><circle cx="136" cy="14" r="4" fill="#FFF1B8"/>`,
  starglasses: [74, 126].map((x) => `<path transform="translate(${x},92)" d="M0 -22 L6.5 -8 L21 -7 L10 3.5 L13.5 18 L0 10 L-13.5 18 L-10 3.5 L-21 -7 L-6.5 -8 Z" fill="rgba(255,220,120,.28)" stroke="#F5B83D" stroke-width="4" stroke-linejoin="round"/>`).join('')
          + `<path d="M93 88 Q100 83 107 88" stroke="#F5B83D" stroke-width="4" fill="none"/>`,
  captain: `<path d="M52 58 Q50 22 100 20 Q150 22 148 58 Z" fill="#F4F6FA"/><rect x="50" y="50" width="100" height="12" rx="4" fill="#1E2A4A"/>
          <path d="M60 62 Q100 78 140 62 L138 70 Q100 84 62 70 Z" fill="#1E2A4A"/>
          <circle cx="100" cy="38" r="9" fill="#F5B83D"/><path d="M95 38 L105 38 M100 33 L100 43" stroke="#1E2A4A" stroke-width="2.5"/>
          <path d="M66 50 Q100 44 134 50" stroke="#F5B83D" stroke-width="3" fill="none"/>`,
  beanie: `<path d="M54 60 Q52 18 100 16 Q148 18 146 60 Z" fill="#E8EEF5"/>
          <path d="M70 22 L70 58 M85 18 L85 58 M100 16 L100 58 M115 18 L115 58 M130 22 L130 58" stroke="#C9D5E3" stroke-width="3"/>
          <rect x="50" y="50" width="100" height="16" rx="7" fill="#6CC4FF"/>
          <path d="M58 58 h84" stroke="#4FA9E6" stroke-width="3" stroke-dasharray="6 5"/>
          <circle cx="100" cy="12" r="11" fill="#FFFFFF" stroke="#C9D5E3" stroke-width="2"/>`,
  laurel: `<path d="M54 56 Q100 16 146 56" stroke="#3E8A35" stroke-width="4" fill="none" stroke-linecap="round"/>
          <g fill="#7BCB5E" stroke="#3E8A35" stroke-width="2"><ellipse cx="85" cy="28" rx="13" ry="6.5" transform="rotate(-78 85 28)"/><ellipse cx="72" cy="32" rx="13" ry="6.5" transform="rotate(-95 72 32)"/><ellipse cx="62" cy="39" rx="13" ry="6.5" transform="rotate(-112 62 39)"/><ellipse cx="55" cy="48" rx="13" ry="6.5" transform="rotate(-129 55 48)"/><ellipse cx="52" cy="58" rx="13" ry="6.5" transform="rotate(-146 52 58)"/><ellipse cx="115" cy="28" rx="13" ry="6.5" transform="rotate(78 115 28)"/><ellipse cx="128" cy="32" rx="13" ry="6.5" transform="rotate(95 128 32)"/><ellipse cx="138" cy="39" rx="13" ry="6.5" transform="rotate(112 138 39)"/><ellipse cx="145" cy="48" rx="13" ry="6.5" transform="rotate(129 145 48)"/><ellipse cx="148" cy="58" rx="13" ry="6.5" transform="rotate(146 148 58)"/></g>
          <circle cx="100" cy="27" r="5" fill="#F5B83D" stroke="#C98B1E" stroke-width="2"/>`,
  visor: `<path d="M44 80 Q100 66 156 80 L152 104 Q100 114 48 104 Z" fill="rgba(80,220,255,.45)" stroke="#6CC4FF" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M56 84 Q100 74 144 84" stroke="rgba(255,255,255,.7)" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="40" cy="92" r="6" fill="#A88BFF"/><circle cx="160" cy="92" r="6" fill="#A88BFF"/>`,
  aviator: [74, 126].map((x) => `<path d="M${x - 19} 84 Q${x} 80 ${x + 19} 84 Q${x + 20} 104 ${x} 106 Q${x - 20} 104 ${x - 19} 84 Z" fill="rgba(60,40,20,.78)" stroke="#F5B83D" stroke-width="3"/><path d="M${x - 12} 88 Q${x - 6} 86 ${x - 2} 90" stroke="rgba(255,255,255,.55)" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')
          + `<path d="M93 86 Q100 82 107 86" stroke="#F5B83D" stroke-width="3" fill="none"/><path d="M55 86 L40 82 M145 86 L160 82" stroke="#F5B83D" stroke-width="3" stroke-linecap="round"/>`,
  explorer: `<ellipse cx="100" cy="58" rx="66" ry="13" fill="#B89B62"/><path d="M58 58 Q56 18 100 16 Q144 18 142 58 Z" fill="#D8BE86"/>
          <path d="M58 50 Q100 40 142 50 L142 58 Q100 50 58 58 Z" fill="#6B4E2A"/><circle cx="128" cy="50" r="5" fill="#3FD0A8"/><path d="M80 26 Q100 20 120 26" stroke="#EAD7A8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  cap: `<path d="M50 62 Q52 24 100 24 Q148 24 150 62 Z" fill="#6CC4FF"/><path d="M100 24 L100 62" stroke="#4FA9E6" stroke-width="3"/>
        <path d="M120 58 Q168 54 178 66 Q150 72 118 66 Z" fill="#4FA9E6"/><circle cx="100" cy="24" r="5" fill="#4FA9E6"/>`,
};

// Caras de Axo. Devuelve { eyes, mouth } en coordenadas de la cabeza (centro 100,92).
const FACES = ['happy', 'celebrate', 'sleep', 'surprised', 'wink', 'content', 'chomp', 'sing', 'squint', 'xd', 'achoo', 'yawn', 'think', 'dizzy', 'sad', 'grumpy'];
// Espiral de ojos mareados (centro x,y).
const spiral = (x, y, col) => {
  let d = '';
  for (let i = 0; i <= 44; i++) { const a = i * 0.42, r = 1.2 + i * 0.27; d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)} `; }
  return `<g class="axo-spiral"><path d="${d}" stroke="${col}" stroke-width="3.6" stroke-linecap="round" fill="none"/></g>`;
};
function face(expr, m) {
  const eyeCol = m.dark ? '#0B0D18' : INK;
  const line = m.dark ? '#FFE9F0' : INK;
  const arc = (x, up) => `<path d="M${x - 10} ${up ? 95 : 90} Q${x} ${up ? 82 : 100} ${x + 10} ${up ? 95 : 90}" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const ring = (x, y, r) => (m.dark ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#E9EEF8"/>` : '');
  const pupils = (dx = 0, dy = 0, r = 9.5) => `${ring(74, 92, r + 3)}${ring(126, 92, r + 3)}<g class="axo-pupils">
      <circle cx="${74 + dx}" cy="${92 + dy}" r="${r}" fill="${eyeCol}"/><circle cx="${126 + dx}" cy="${92 + dy}" r="${r}" fill="${eyeCol}"/>
      <circle cx="${77.5 + dx}" cy="${88 + dy}" r="3.2" fill="#fff"/><circle cx="${129.5 + dx}" cy="${88 + dy}" r="3.2" fill="#fff"/></g>`;
  const squint = `<path d="M65 84 L82 92 L65 100" stroke="${line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M135 84 L118 92 L135 100" stroke="${line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const smile = `<path d="M86 108 Q100 121 114 108" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  const open = `<path d="M82 106 Q100 134 118 106 Z" fill="#7A2340"/><ellipse cx="100" cy="119" rx="8" ry="5" fill="${m.blush}"/>`;
  switch (expr) {
    case 'celebrate': return { eyes: arc(74, true) + arc(126, true), mouth: open };
    case 'content': return { eyes: arc(74, true) + arc(126, true), mouth: smile };
    case 'sleep': return { eyes: arc(74, false) + arc(126, false), mouth: `<ellipse cx="100" cy="114" rx="6" ry="4" fill="#7A2340" opacity=".8"/>` };
    case 'surprised': return { eyes: `${ring(74, 90, 15)}${ring(126, 90, 15)}<circle cx="74" cy="90" r="12" fill="${eyeCol}"/><circle cx="126" cy="90" r="12" fill="${eyeCol}"/>
            <circle cx="78" cy="85" r="4" fill="#fff"/><circle cx="130" cy="85" r="4" fill="#fff"/>`, mouth: `<ellipse cx="100" cy="116" rx="8" ry="10" fill="#7A2340"/>` };
    case 'wink': return { eyes: arc(74, true) + `${ring(126, 92, 12.5)}<circle cx="126" cy="92" r="9.5" fill="${eyeCol}"/><circle cx="129.5" cy="88" r="3.2" fill="#fff"/>`,
      mouth: `<path d="M84 106 Q100 126 116 106" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>` };
    case 'chomp': return { eyes: arc(74, true) + arc(126, true),
      mouth: `<ellipse cx="84" cy="112" rx="9" ry="7" fill="${m.blush}" opacity=".55"/><ellipse cx="116" cy="112" rx="9" ry="7" fill="${m.blush}" opacity=".55"/>
        <path d="M90 111 Q95 116 100 111 Q105 116 110 111" stroke="${line}" stroke-width="4" stroke-linecap="round" fill="none"/>` };
    case 'sing': return { eyes: arc(74, true) + arc(126, true), mouth: `<ellipse cx="100" cy="115" rx="8" ry="10" fill="#7A2340"/><ellipse cx="100" cy="121" rx="5" ry="3.5" fill="${m.blush}"/>` };
    case 'squint': return { eyes: squint, mouth: `<path d="M90 112 Q95 108 100 112 Q105 116 110 112" stroke="${line}" stroke-width="4" stroke-linecap="round" fill="none"/>` };
    case 'xd': return { eyes: squint, mouth: open };
    case 'achoo': return { eyes: squint, mouth: `<ellipse cx="100" cy="117" rx="13" ry="11" fill="#7A2340"/><ellipse cx="100" cy="123" rx="7" ry="4" fill="${m.blush}"/>` };
    case 'yawn': return { eyes: arc(74, false) + arc(126, false), mouth: `<ellipse cx="100" cy="119" rx="10" ry="15" fill="#7A2340"/><ellipse cx="100" cy="128" rx="6" ry="4" fill="${m.blush}"/>` };
    case 'dizzy': return { eyes: spiral(74, 92, line) + spiral(126, 92, line),
      mouth: `<path d="M84 114 Q92 108 100 114 Q108 120 116 114" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>` };
    case 'sad': return { eyes: `<path d="M60 76 L84 69" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/><path d="M140 76 L116 69" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/>` + pupils(0, 4, 8.5)
        + `<path class="axo-tear" d="M66 104 Q60 114 66 118 Q72 114 66 104 Z" fill="#7FD3FF" stroke="#4FA8E0" stroke-width="1.2"/>`,
      mouth: `<path d="M86 120 Q100 106 114 120" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>` };
    case 'grumpy': return { // molesto: párpados a media asta, ceño y boca de puchero
      eyes: `${ring(74, 95, 10)}${ring(126, 95, 10)}<circle cx="74" cy="97" r="7.5" fill="${eyeCol}"/><circle cx="126" cy="97" r="7.5" fill="${eyeCol}"/>
        <path d="M60 89 Q74 84 88 91 L88 84 L60 84 Z" fill="${m.body}"/><path d="M140 89 Q126 84 112 91 L112 84 L140 84 Z" fill="${m.body}"/>
        <path d="M60 89 Q74 84 88 92" stroke="${line}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M140 89 Q126 84 112 92" stroke="${line}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M62 78 L86 83" stroke="${line}" stroke-width="4" stroke-linecap="round"/><path d="M138 78 L114 83" stroke="${line}" stroke-width="4" stroke-linecap="round"/>`,
      mouth: `<ellipse cx="56" cy="110" rx="12" ry="7" fill="${m.blush}" opacity=".75"/><ellipse cx="144" cy="110" rx="12" ry="7" fill="${m.blush}" opacity=".75"/>
        <path d="M89 117 Q95 112 100 116 Q105 120 111 115" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>` };
    case 'think': return { eyes: pupils(-4, -5, 9), mouth: `<path d="M90 113 Q98 110 110 109" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>` };
    default: return { eyes: pupils(), mouth: smile };
  }
}

// Partes con clase CSS (axo-head, axo-arm-l/r, axo-leg-l/r, axo-tail, axo-eyes, axo-gills, axo-pupils, axo-prop-*)
// para animarlas desde index.css. full: cuerpo completo; si no, cabeza grande y cuerpo chico (iconos), con la misma ropa.
// En modo full se dibujan todas las caras y se elige una con data-face en el contenedor (ver Axo.jsx),
// así la cara puede cambiar a mitad de un truco sin reiniciar la animación.
const SMALL = 0.62; // tamaño del cuerpo en el Axo pequeño

// Cuánto sube la coronilla con lo que lleva en la cabeza (unidades del dibujo): para poner encima la corona o la espuma.
const HEAD_TOP = { hat: 26, cap: 16, crown: 30, captain: 18, explorer: 22, flowers: 6, headphones: 14, laurel: 12, beanie: 36, strawhat: 24, gradcap: 28, starhalo: 36, dino: 24 };
// Al ganador que ya lleva corona se le cambia por la de la victoria (no dos).
export const crowned = (acc = []) => acc.filter((a) => a !== 'crown');
export const headRise = (acc = []) => Math.max(0, ...acc.map((a) => HEAD_TOP[a] || 0));

export function axo({ expr = 'happy', morph = 'leucistico', acc = [], size = 120, sparkles = expr === 'celebrate', full = false, mirror = false } = {}) {
  const m = MORPHS[morph];
  const spots = m.spots ? [[70, 62, 5], [128, 58, 4], [146, 80, 3.5], [56, 78, 3.5], [112, 70, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m.spots}" opacity=".7"/>`).join('') : '';
  const front = ['hat', 'cap', 'crown', 'captain', 'explorer', 'flowers', 'headphones', 'glasses', 'starglasses', 'aviator', 'visor', 'laurel', 'beanie', 'sandgoggles', 'hibiscus', 'brassgoggles', 'strawhat', 'gradcap', 'starhalo'].filter(a => acc.includes(a)).map(a => ACC[a]).join('');
  const o = outfitLayers(acc); // ropa y disfraces (lib/outfits.js)
  if (mirror) o.torso = o.torso.replace('<text ', '<text transform="matrix(-1 0 0 1 200 0)" '); // Axo volteado: el número se sigue leyendo
  const faces = full
    ? FACES.map(f => { const x = face(f, m); return `<g class="axo-face axo-face-${f}"><g class="axo-eyes">${x.eyes}</g><g class="axo-mouth">${x.mouth}</g></g>`; }).join('')
    : (() => { const x = face(expr, m); return `<g class="axo-eyes">${x.eyes}</g>${x.mouth}`; })();
  const headInner = `
    <g class="axo-gills">${gills(m.gill)}</g>
    <ellipse cx="100" cy="92" rx="66" ry="54" fill="${m.body}"/>
    <ellipse cx="80" cy="60" rx="20" ry="8" transform="rotate(-18 80 60)" fill="#fff" opacity=".3"/>
    ${spots}
    <ellipse cx="56" cy="110" rx="11" ry="6" fill="${m.blush}" opacity=".5"/>
    <ellipse cx="144" cy="110" rx="11" ry="6" fill="${m.blush}" opacity=".5"/>
    ${faces}${o.head}${front}`;

  // ----- Cuerpo -----
  const toes = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${m.body}"/>`).join('');
  const shade = m.dark ? 'rgba(255,255,255,.12)' : 'rgba(30,33,64,.12)';
  const armLine = m.dark ? "rgba(255,255,255,.2)" : "rgba(30,33,64,.2)";
  // Fresa (truco "eat"): va en la mano derecha, pre-girada para verse derecha con el brazo levantado.
  const berry = `<g class="axo-prop axo-prop-berry"><g transform="rotate(150 156 210) translate(156 210) scale(1.3) translate(-156 -210)">
      <path d="M156 199 C166 199 170 207 166 215 C163 221 159 224 156 225 C153 224 149 221 146 215 C142 207 146 199 156 199 Z" fill="#FF4D6A"/>
      <circle cx="152" cy="207" r="1.3" fill="#FFE08A"/><circle cx="159" cy="206" r="1.3" fill="#FFE08A"/><circle cx="156" cy="214" r="1.3" fill="#FFE08A"/><circle cx="161" cy="213" r="1.3" fill="#FFE08A"/>
      <path d="M148 200 L156 196 L164 200 L158 202 L156 206 L154 202 Z" fill="#3FB56A"/></g></g>`;
  // Brazos arriba al celebrar: en modo full lo hace index.css (data-pose="up"); en el pequeño va en el dibujo.
  const up = (side) => (!full && expr === 'celebrate' ? ` transform="${side ? 'translate(4 0) rotate(-120 142 170)' : 'translate(-4 0) rotate(120 58 170)'}"` : '');
  const armL = `<g class="axo-arm-l">${full ? `<g class="axo-pose">` : `<g${up(0)}>`}
      <ellipse cx="50" cy="186" rx="9.5" ry="19" transform="rotate(24 50 186)" fill="${m.body}" stroke="${armLine}" stroke-width="3"/>${toes([[39, 200], [45, 205], [52, 205]])}${o.armL}</g></g>`;
  const armR = `<g class="axo-arm-r">${full ? `<g class="axo-pose">` : `<g${up(1)}>`}
      <ellipse cx="150" cy="186" rx="9.5" ry="19" transform="rotate(-24 150 186)" fill="${m.body}" stroke="${armLine}" stroke-width="3"/>${toes([[161, 200], [155, 205], [148, 205]])}${o.armR}${full ? berry : ''}</g></g>`;
  const tailSpots = m.spots ? [[176, 216, 4], [200, 210, 3.5], [218, 198, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m.spots}" opacity=".7"/>`).join('') : '';
  const tail = `<g class="axo-tail">
      <path d="M128 200 C160 204 196 206 224 176 C236 164 244 172 236 186 C218 222 170 236 124 228 Z" fill="${m.body}"/>
      <path d="M142 204 C176 206 206 200 226 176" stroke="${m.gill}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>
      <path d="M150 226 C186 226 216 212 234 190" stroke="${m.gill}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".3"/>
      ${tailSpots}${o.tail}</g>`;
  const legs = `<g class="axo-leg-l"><ellipse cx="72" cy="232" rx="18" ry="10" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[56, 236], [62, 241], [70, 242]])}${o.legL}</g>
      <g class="axo-leg-r"><ellipse cx="128" cy="232" rx="18" ry="10" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[144, 236], [138, 241], [130, 242]])}${o.legR}</g>`;
  // Tronco de una sola pieza que nace debajo de la cabeza: hombros suaves, sin "collar" ni hueco.
  const body = `<g class="axo-torso"><path d="M68 126 C60 146 50 160 50 188 C50 216 72 232 100 232 C128 232 150 216 150 188 C150 160 140 146 132 126 Z" fill="${m.body}"/>
      <ellipse cx="100" cy="194" rx="31" ry="31" fill="${m.belly}"/>${o.torso}</g>`;
  // Libro (truco "read"): lo sostienen las dos manos frente a la panza. La página derecha se voltea.
  const book = `<g class="axo-prop axo-prop-book">
      <path d="M72 176 L100 182 L128 176 L128 210 L100 216 L72 210 Z" fill="#3E6FD8"/>
      <path d="M75 178 L99 183 L99 212 L75 207 Z" fill="#FFF8E7"/><path d="M101 183 L125 178 L125 207 L101 212 Z" fill="#FFF8E7"/>
      <path d="M79 186 L95 189 M79 192 L95 195 M79 198 L92 200.5 M105 189 L121 186 M105 195 L121 192" stroke="#C9BFA8" stroke-width="2" stroke-linecap="round"/>
      <g class="axo-page"><path d="M101 183 L125 178 L125 207 L101 212 Z" fill="#FFFDF5" stroke="#E6DCC4" stroke-width="1"/></g></g>`;
  const scarf = (acc.includes('scarf') ? `<g transform="translate(0 6)">${ACC.scarf}</g>` : '') + (acc.includes('medal') ? `<g transform="translate(0 6)">${ACC.medal}</g>` : '');
  // Axo pequeño (iconos, tarjetas e imágenes para compartir): el mismo cuerpo con la misma ropa, más chico bajo la cabeza.
  if (!full) {
    const extra = sparkles ? sparkle(12, 12, 1.1, '#F5B83D') + sparkle(188, 22, 0.9, '#3FD0A8') + sparkle(186, 170, 0.7, '#6CC4FF') + sparkle(14, 172, 0.8, '#A88BFF') : '';
    const small = (s) => `<g transform="translate(${100 - 100 * SMALL} ${142 - 140 * SMALL}) scale(${SMALL})">${s}</g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 0.95}" viewBox="-8 0 216 205.2" overflow="visible">
      ${small(tail + legs + o.back + body + scarf)}<g class="axo-head">${headInner}</g>${small(armL + armR)}${extra}
    </svg>`;
  }
  const extra = sparkles ? sparkle(10, 14, 1.1, '#F5B83D') + sparkle(196, 22, 0.9, '#3FD0A8') + sparkle(226, 130, 0.7, '#6CC4FF') + sparkle(14, 200, 0.8, '#A88BFF') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 252 / 248}" viewBox="0 0 248 252" overflow="visible">
    ${tail}${legs}${o.back}${body}${scarf}<g class="axo-head">${headInner}</g>${armL}${armR}${book}${extra}
  </svg>`;
}
