// All drawings are made here, as SVG strings. Guests are drawn from a small list of traits.
const INK = '#2a1f3d';
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const icon = body => `<svg viewBox="0 0 48 48" aria-hidden="true"><g ${S} fill="none">${body}</g></svg>`;

export const THINGS = [
  { id: 'lamp', label: 'Lamp', says: 'the lamp', svg: icon('<path fill="#f4b942" d="M16 6h16l6 15H10z"/><path d="M24 21v18"/><path fill="#c8553d" d="M15 39h18v4H15z"/>') },
  { id: 'chair', label: 'Chair', says: 'the chair', svg: icon('<path fill="#c8553d" d="M13 5h6v20h17v6H13z"/><path d="M15 31v12M34 31v12"/>') },
  { id: 'clock', label: 'Clock', says: 'the clock', svg: icon('<path fill="#8a5a3c" d="M14 4h20v40H14z"/><circle cx="24" cy="15" r="7" fill="#fff6e6"/><path d="M24 11v4l3 2M24 27v8"/><circle cx="24" cy="37" r="2.5" fill="#f4b942"/>') },
  { id: 'fern', label: 'Fern', says: 'the fern', svg: icon('<path fill="#5fa05a" d="M24 30C10 28 6 18 7 11c9 1 15 8 17 19zM24 30c14-2 18-12 17-19-9 1-15 8-17 19zM24 30c-6-9-5-19 0-26 5 7 6 17 0 26z"/><path fill="#c8553d" d="M15 30h18l-3 14H18z"/>') },
  { id: 'soup', label: 'Soup', says: 'the soup', svg: icon('<path fill="#fff6e6" d="M6 24h36c0 11-8 17-18 17S6 35 6 24z"/><ellipse cx="24" cy="24" rx="18" ry="5" fill="#e0762f"/><path d="M17 14c-3-3 3-5 0-9M25 14c-3-3 3-5 0-9M33 14c-3-3 3-5 0-9"/>') },
  { id: 'ham', label: 'Ham', says: 'the ham', svg: icon('<path fill="#e58a8a" d="M8 27C8 14 20 7 29 11s12 15 4 22-25 7-25-6z"/><path fill="#fff6e6" d="M33 32l7 6c3-1 5 2 2 4 0 3-4 3-4 0l-8-7z"/><ellipse cx="18" cy="24" rx="5" ry="6" fill="#f6c6bd"/>') },
  { id: 'trombone', label: 'Trombone', says: 'the trombone', svg: icon('<path stroke-width="4" stroke="#2a1f3d" d="M5 17h28M12 31h22M12 17c-9 0-9 14 0 14"/><path fill="#f4b942" d="M29 17c7 0 9-4 14-9v18c-5-5-7-9-14-9z"/><path d="M34 27v8M8 13v8"/>') },
  { id: 'cabinet', label: 'Filing cabinet', says: 'the filing cabinet', svg: icon('<path fill="#8fa3ad" d="M12 4h24v40H12zM12 17h24M12 30h24"/><path d="M21 11h6M21 24h6M21 37h6"/>') },
  { id: 'stair', label: 'One stair', says: 'the one stair', svg: icon('<path fill="#8a5a3c" d="M6 42V30h18V18h18v24z"/><path stroke="#c8553d" stroke-width="5" d="M8 30h16V18h16"/>') },
  { id: 'portrait', label: 'Portrait of a door', says: 'the portrait of a door', svg: icon('<path fill="#f4b942" d="M7 4h34v40H7z"/><path fill="#a9d3d0" d="M12 9h24v30H12z"/><path fill="#8a5a3c" d="M18 15h12v24H18z"/><circle cx="27" cy="28" r="1" fill="#2a1f3d"/>') },
];

const COLORS = ['#e0762f', '#d96a8a', '#7f6bc4', '#4f9d8b', '#d9a320', '#5b8fc9', '#b5524a', '#86a341'];
const FIRST = ['Deborah', 'Gerald', 'Mr. Pelt', 'Auntie', 'The Colonel', 'Little Brian', 'Ms. Oblong', 'Kevin', 'Dr. Hands', 'Pamela', 'Uncle Vowel', 'Nigel', 'Susan', 'The Twins', 'Young Mildew', 'Professor Gap', 'Trevor', 'Madame Lint', 'Big Ian', 'Cousin Ditch'];
const LINES = [
  'It has brought its own door and would like you to hold it.',
  'It says it is only staying for the nineties.',
  'It asked which of you is the house.',
  'It has removed its coat. There is another coat. This may take a while.',
  'It shook your hand and kept a copy.',
  'It is allergic to Thursdays and has brought one in a jar.',
  'It apologises for the tide.',
  'It has complimented the ceiling in a way you will think about for years.',
  'It is here about the piano. You have no piano. It is being very brave.',
  'It sat down, and then the rest of it sat down.',
  'It says you look exactly like your fence.',
  'It would like a small glass of warm gravel, if it is no trouble.',
  'It has asked for the wifi password and is now chewing it thoughtfully.',
  'It is a certified lifeguard, but only on stairs.',
  'It has your handwriting.',
  'It wiped its feet. You counted eleven minutes of feet.',
];
const pick = l => l[Math.floor(Math.random() * l.length)];
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

let lineDeck = [];
export function makeGuest(number, taken) {
  const free = FIRST.filter(n => !taken.includes(n));
  const name = free.length ? pick(free) : `Visitor ${number}`;
  if (!lineDeck.length) lineDeck = [...LINES].sort(() => Math.random() - 0.5);
  const g = {
    id: 'guest' + number, label: name, says: name.replace(/^The /, 'the '), guest: true, line: lineDeck.pop(),
    body: pick(['blob', 'pill', 'cone', 'stack', 'crate', 'arch']), color: pick(COLORS),
    eyes: int(1, 7), legs: int(1, 8), hat: pick(['none', 'bowler', 'cone', 'chimney', 'bow', 'aerial']), arms: Math.random() < 0.6,
  };
  g.svg = drawGuest(g);
  return g;
}

const BODIES = {
  blob: '<path d="M50 24c22 0 34 18 32 40-1 16-14 22-32 22S19 80 18 64c-2-22 10-40 32-40z"/>',
  pill: '<rect x="31" y="20" width="38" height="66" rx="19"/>',
  cone: '<path d="M50 20l33 66H17z"/>',
  stack: '<ellipse cx="50" cy="72" rx="31" ry="15"/><ellipse cx="50" cy="53" rx="25" ry="14"/><ellipse cx="50" cy="35" rx="19" ry="14"/>',
  crate: '<rect x="21" y="26" width="58" height="60" rx="3"/>',
  arch: '<path d="M18 86V54a32 32 0 0164 0v32H62V66a12 12 0 00-24 0v20z"/>',
};
const HATS = {
  none: '',
  bowler: '<path d="M33 24h34M39 24c0-16 22-16 22 0z"/>',
  cone: '<path d="M39 24L50 3l11 21z"/>',
  chimney: '<path d="M42 24V6h16v18zM39 6h22"/>',
  bow: '<path d="M50 19L36 11v16zM50 19l14-8v16z"/>',
  aerial: '<path d="M50 24V10M50 12L38 3M50 12l12-9"/>',
};
// `dark` is the silhouette seen from far away: only the eyes show.
export function guestShapes(g, dark) {
  const fill = dark ? INK : g.color, line = dark ? INK : INK;
  const legs = Array.from({ length: g.legs }, (_, i) => {
    const x = 50 + (i - (g.legs - 1) / 2) * Math.min(13, 54 / g.legs);
    return `<path d="M${x} 82v23h4"/>`;
  }).join('');
  const perRow = g.body === 'pill' ? 2 : g.body === 'arch' || g.body === 'cone' ? 3 : 4;
  const top = g.body === 'cone' ? 56 : g.body === 'stack' ? 36 : g.body === 'arch' ? 35 : 42;
  const eyes = Array.from({ length: g.eyes }, (_, i) => {
    const r = Math.floor(i / perRow), inRow = Math.min(perRow, g.eyes - r * perRow);
    const x = 50 + ((i % perRow) - (inRow - 1) / 2) * 12, y = top + r * 12;
    return `<circle cx="${x}" cy="${y}" r="5" fill="#fff6e6"/><circle cx="${x}" cy="${y + 1}" r="1.6" fill="${INK}"/>`;
  }).join('');
  const mouth = dark || g.body === 'arch' ? '' : '<path d="M43 76h14"/>';
  const arms = g.arms ? '<path d="M24 62L7 74M76 62l17 12"/>' : '';
  return `<g stroke="${line}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${legs}${arms}
    <g fill="${fill}">${BODIES[g.body]}</g><g fill="${dark ? INK : '#f4b942'}">${HATS[g.hat]}</g>${eyes}${mouth}</g>`;
}
export const drawGuest = (g, dark) => `<svg viewBox="0 0 100 110" aria-hidden="true">${guestShapes(g, dark)}</svg>`;

// Every twig is really drawn. Twig i never depends on the total, so growing only ever adds.
const LIMBS = [[50, 92, 16, 62], [51, 80, 86, 50], [51, 66, 20, 34], [52, 54, 82, 24], [52, 42, 36, 12], [51, 62, 53, 14]];
export function twigPath(count) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const [x1, y1, x2, y2] = LIMBS[i % LIMBS.length];
    const t = 0.25 + 0.75 * ((i * 0.618034) % 1), turn = ((i * 0.414214) % 1 - 0.5) * 3.4;
    const angle = Math.atan2(y2 - y1, x2 - x1) + turn, len = 4 + 7 * ((i * 0.732051) % 1);
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(angle) * len).toFixed(1)} ${(Math.sin(angle) * len).toFixed(1)}`;
  }
  return d;
}
export function drawBranch(count, screaming) {
  const limbs = LIMBS.map(([a, b, c, e]) => `M${a} ${b}L${c} ${e}`).join('');
  const mouth = screaming ? `<ellipse cx="50" cy="101" rx="4" ry="6" fill="${INK}"/>` : '<path d="M46 99h8"/>';
  const cap = screaming ? '<g class="nightcap"><path fill="#7f9fd6" d="M38 20C42 2 62-4 80 14c-8-3-13 0-15 7z"/><path fill="#fff6e6" d="M35 18l32 1v6l-32-1z"/><circle cx="81" cy="17" r="5" fill="#fff6e6"/></g>' : '';
  return `<svg viewBox="0 0 100 120" aria-hidden="true"><g stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path stroke="#8a5a3c" stroke-width="3.5" d="${limbs}"/><path class="twigs" stroke="#c3d67f" stroke-width=".7" d="${twigPath(count)}"/>
    <path fill="#a8704a" d="M41 119l4-45h12l4 45z"/><circle cx="46" cy="88" r="4" fill="#fff6e6"/><circle cx="56" cy="88" r="4" fill="#fff6e6"/>
    <circle cx="46" cy="89" r="1.2" fill="${INK}"/><circle cx="56" cy="89" r="1.2" fill="${INK}"/>${mouth}${cap}</g></svg>`;
}

// The land is a strip that repeats every 160 units and slides behind a round window.
export const GLOBE_WRAP = 160;
export const countryX = i => (i * 61.8) % GLOBE_WRAP;
const LAND = ['#86a341', '#d9a320', '#d96a8a', '#e0762f', '#b9a1dc'];
export function drawGlobe(countries) {
  let land = '';
  for (let i = Math.max(0, countries - 40); i < countries; i++) {   // older ones are underneath by now
    const y = 30 + (i * 23) % 44, w = 11 + (i * 5) % 8, h = 8 + (i * 7) % 6;
    for (const lap of [-1, 0, 1]) {
      const x = countryX(i) + lap * GLOBE_WRAP;
      land += `<path fill="${LAND[i % LAND.length]}" d="M${x - w} ${y}l${w * 0.6} ${-h}l${w * 0.9} 3l${w * 0.5} ${h * 0.8}l${-w * 0.7} ${h}l${-w * 0.9} -2z"/>`;
    }
  }
  const lines = [-160, -120, -80, -40, 0, 40, 80, 120, 160, 200, 240].map(x => `M${x} 8v88`).join('');
  return `<svg viewBox="0 0 100 120" aria-hidden="true"><defs><clipPath id="globe-clip"><circle cx="50" cy="50" r="38"/></clipPath></defs>
    <g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path fill="#8a5a3c" d="M46 92h8v14h16v10H30v-10h16z"/><circle cx="50" cy="50" r="38" fill="#6fb3c4"/>
    <g clip-path="url(#globe-clip)"><g class="land" stroke-width="1.2"><path stroke="#4d8ea0" d="${lines}"/>${land}</g><path stroke="#4d8ea0" stroke-width="1.2" d="M8 50h84"/></g>
    <circle cx="50" cy="50" r="38"/><path d="M50 6a44 44 0 010 88"/>
    <g class="eye"><path fill="#fff6e6" d="M26 50q24-26 48 0-24 26-48 0z"/><circle cx="50" cy="50" r="9" fill="#a93a26"/><circle cx="50" cy="50" r="4" fill="${INK}"/></g>
    <path class="lid" fill="#6fb3c4" d="M26 50q24-26 48 0-24 26-48 0zM26 50q24 14 48 0"/></g></svg>`;
}
