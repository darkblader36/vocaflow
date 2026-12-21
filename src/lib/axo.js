// Axo personalizable (SVG como texto). morph: color real de ajolote. acc: lista de accesorios.
export const MORPHS = {
  leucistico: { name: 'Leucístico', body: '#FFB8C8', belly: '#FFE1E8', gill: '#FF5C86', blush: '#FF6B8E' },
  dorado: { name: 'Dorado', body: '#FFD36B', belly: '#FFF0C2', gill: '#FF8A5B', blush: '#FF9A6B' },
  salvaje: { name: 'Salvaje', body: '#8C9A62', belly: '#BAC690', gill: '#5E7440', blush: '#C27B6A', spots: '#5E6B3E' },
  melanoide: { name: 'Melanoide', body: '#3D4360', belly: '#5A617F', gill: '#6E7799', blush: '#8B6F9E', dark: true },
  cobre: { name: 'Cobre', body: '#DE9566', belly: '#F6CFB3', gill: '#B4532E', blush: '#E0705A', spots: '#B8714A' },
  lavanda: { name: 'Lavanda', body: '#C9B8F7', belly: '#EDE5FF', gill: '#8C6FE6', blush: '#E08FC0' },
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
  return one + `<g transform="translate(200,0) scale(-1,1)">${one}</g>`;
}
const sparkle = (x, y, s, c) => `<path transform="translate(${x},${y}) scale(${s})" d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z" fill="${c}"/>`;

const ACC = {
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
  cap: `<path d="M50 62 Q52 24 100 24 Q148 24 150 62 Z" fill="#6CC4FF"/><path d="M100 24 L100 62" stroke="#4FA9E6" stroke-width="3"/>
        <path d="M120 58 Q168 54 178 66 Q150 72 118 66 Z" fill="#4FA9E6"/><circle cx="100" cy="24" r="5" fill="#4FA9E6"/>`,
};

// Partes con clase CSS (axo-tail, axo-arm-l, axo-arm-r, axo-eyes, axo-gills) para animarlas desde index.css.
// full: cuerpo completo (patas y cola); si no, solo cabeza y tronco (para iconos pequeños).
export function axo({ expr = 'happy', morph = 'leucistico', acc = [], size = 120, sparkles = expr === 'celebrate', full = false } = {}) {
  const m = MORPHS[morph];
  const eyeCol = m.dark ? '#0B0D18' : INK;
  const line = m.dark ? '#FFE9F0' : INK;
  let eyes, mouth;
  if (expr === 'celebrate') {
    eyes = `<path d="M64 95 Q74 82 84 95" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M116 95 Q126 82 136 95" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    mouth = `<path d="M82 106 Q100 134 118 106 Z" fill="#7A2340"/><ellipse cx="100" cy="119" rx="8" ry="5" fill="${m.blush}"/>`;
  } else if (expr === 'sleep') {
    eyes = `<path d="M64 90 Q74 100 84 90" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M116 90 Q126 100 136 90" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    mouth = `<ellipse cx="100" cy="114" rx="6" ry="4" fill="#7A2340" opacity=".8"/>`;
  } else if (expr === 'surprised') {
    const ring = m.dark ? `<circle cx="74" cy="90" r="15" fill="#E9EEF8"/><circle cx="126" cy="90" r="15" fill="#E9EEF8"/>` : '';
    eyes = `${ring}<circle cx="74" cy="90" r="12" fill="${eyeCol}"/><circle cx="126" cy="90" r="12" fill="${eyeCol}"/>
            <circle cx="78" cy="85" r="4" fill="#fff"/><circle cx="130" cy="85" r="4" fill="#fff"/>`;
    mouth = `<ellipse cx="100" cy="116" rx="8" ry="10" fill="#7A2340"/>`;
  } else if (expr === 'wink') {
    const ring = m.dark ? `<circle cx="126" cy="92" r="12.5" fill="#E9EEF8"/>` : '';
    eyes = `<path d="M64 94 Q74 84 84 94" stroke="${line}" stroke-width="5" stroke-linecap="round" fill="none"/>
            ${ring}<circle cx="126" cy="92" r="9.5" fill="${eyeCol}"/><circle cx="129.5" cy="88" r="3.2" fill="#fff"/>`;
    mouth = `<path d="M84 106 Q100 126 116 106" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  } else {
    const ring = m.dark ? `<circle cx="74" cy="92" r="12.5" fill="#E9EEF8"/><circle cx="126" cy="92" r="12.5" fill="#E9EEF8"/>` : '';
    eyes = `${ring}<circle cx="74" cy="92" r="9.5" fill="${eyeCol}"/><circle cx="126" cy="92" r="9.5" fill="${eyeCol}"/>
            <circle cx="77.5" cy="88" r="3.2" fill="#fff"/><circle cx="129.5" cy="88" r="3.2" fill="#fff"/>`;
    mouth = `<path d="M86 108 Q100 121 114 108" stroke="${line}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  }
  const spots = m.spots ? [[70, 62, 5], [128, 58, 4], [146, 80, 3.5], [56, 78, 3.5], [112, 70, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m.spots}" opacity=".7"/>`).join('') : '';
  const front = ['hat', 'cap', 'flowers', 'headphones', 'glasses'].filter(a => acc.includes(a)).map(a => ACC[a]).join('');
  const head = `
    <g class="axo-gills">${gills(m.gill)}</g>
    ${acc.includes('scarf') && !full ? ACC.scarf : ''}
    <ellipse cx="100" cy="92" rx="66" ry="54" fill="${m.body}"/>
    <ellipse cx="80" cy="60" rx="20" ry="8" transform="rotate(-18 80 60)" fill="#fff" opacity=".3"/>
    ${spots}<g class="axo-eyes">${eyes}</g>
    <ellipse cx="56" cy="110" rx="11" ry="6" fill="${m.blush}" opacity=".5"/>
    <ellipse cx="144" cy="110" rx="11" ry="6" fill="${m.blush}" opacity=".5"/>
    ${mouth}${front}`;

  if (!full) {
    const arms = expr === 'celebrate'
      ? `<ellipse cx="52" cy="140" rx="9" ry="16" transform="rotate(35 52 140)" fill="${m.body}"/>
         <ellipse cx="148" cy="140" rx="9" ry="16" transform="rotate(-35 148 140)" fill="${m.body}"/>`
      : `<ellipse cx="64" cy="166" rx="10" ry="7" fill="${m.body}"/><ellipse cx="136" cy="166" rx="10" ry="7" fill="${m.body}"/>`;
    const extra = sparkles ? sparkle(12, 12, 1.1, '#F5B83D') + sparkle(188, 22, 0.9, '#3FD0A8') + sparkle(180, 170, 0.7, '#6CC4FF') + sparkle(18, 172, 0.8, '#A88BFF') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 0.95}" viewBox="0 0 200 190" overflow="visible">
      <ellipse cx="100" cy="160" rx="46" ry="26" fill="${m.body}"/>
      <ellipse cx="100" cy="165" rx="28" ry="15" fill="${m.belly}"/>
      ${arms}${head}${extra}
    </svg>`;
  }

  // ----- Cuerpo completo -----
  const toes = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${m.body}"/>`).join('');
  const up = expr === 'celebrate';
  const shade = m.dark ? 'rgba(255,255,255,.12)' : 'rgba(30,33,64,.12)';
  const armL = `<g class="axo-arm-l"><g transform="rotate(${up ? 120 : 0} 60 170)">
      <ellipse cx="50" cy="186" rx="9.5" ry="19" transform="rotate(24 50 186)" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[39, 200], [45, 205], [52, 205]])}</g></g>`;
  const armR = `<g class="axo-arm-r"><g transform="rotate(${up ? -120 : 0} 140 170)">
      <ellipse cx="150" cy="186" rx="9.5" ry="19" transform="rotate(-24 150 186)" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[161, 200], [155, 205], [148, 205]])}</g></g>`;
  const tailSpots = m.spots ? [[176, 216, 4], [200, 210, 3.5], [218, 198, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m.spots}" opacity=".7"/>`).join('') : '';
  const tail = `<g class="axo-tail">
      <path d="M128 200 C160 204 196 206 224 176 C236 164 244 172 236 186 C218 222 170 236 124 228 Z" fill="${m.body}"/>
      <path d="M142 204 C176 206 206 200 226 176" stroke="${m.gill}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>
      <path d="M150 226 C186 226 216 212 234 190" stroke="${m.gill}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".3"/>
      ${tailSpots}</g>`;
  const legs = `<ellipse cx="72" cy="230" rx="18" ry="10" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[56, 234], [62, 239], [70, 240]])}
      <ellipse cx="128" cy="230" rx="18" ry="10" fill="${m.body}" stroke="${shade}" stroke-width="2.5"/>${toes([[144, 234], [138, 239], [130, 240]])}`;
  const body = `<ellipse cx="100" cy="190" rx="48" ry="42" fill="${m.body}"/>
      <ellipse cx="100" cy="198" rx="30" ry="29" fill="${m.belly}"/>`;
  const scarf = acc.includes('scarf') ? `<g transform="translate(0 6)">${ACC.scarf}</g>` : '';
  const extra = sparkles ? sparkle(10, 14, 1.1, '#F5B83D') + sparkle(196, 22, 0.9, '#3FD0A8') + sparkle(226, 130, 0.7, '#6CC4FF') + sparkle(14, 200, 0.8, '#A88BFF') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 250 / 248}" viewBox="-4 0 248 250" overflow="visible">
    ${tail}${legs}${body}${armL}${armR}${scarf}${head}${extra}
  </svg>`;
}
