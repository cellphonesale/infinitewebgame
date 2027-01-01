// Room 1159 has a hole in it, and it is still chewing. The webcam frame is a drawing; there is no camera.
export const FIRST_CRUMBS = 3816, MEAL = 59;
const NAMES = ['Gerald', 'Ham', 'Trombone', 'Pamela'];
export const readFed = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0; };
export const lumps = fed => fed % MEAL;                          // one lump, one degree of tilt
export const burped = fed => fed > 0 && fed % MEAL === 0;
export const lumpName = n => NAMES[(n - 1) % NAMES.length] + (n > NAMES.length ? ` ${Math.ceil(n / NAMES.length)}` : '');
export const COMPLAINTS = ['The crumb was dry.', 'I asked for a window table.', 'There is a Gerald in my Gerald.', 'I am a hole, not a cupboard.', 'The ham is playing the trombone.', 'I would like to be a hill.', 'Something in here is paying rent.', 'I can hear myself from the other side.', 'You are feeding me to avoid feelings.', 'I have swallowed the complaints box.', 'Stand back. It is a Vice-Gerald.'];
export const complaint = fed => (lumps(fed) && lumps(fed) % 5 === 0 ? COMPLAINTS[lumps(fed) / 5 - 1] : null);

export function drawHole(fed) {
  const ink = '#2a1f3d', n = lumps(fed);
  const lump = Array.from({ length: n }, (_, i) => {
    const x = 60 + Math.sin(i * 2.4) * (8 + (i * 0.58) % 32), y = 84 + Math.cos(i * 2.4) * (3 + (i * 0.4) % 10);
    return `<circle class="lump" style="animation-delay:-${(i % 7) * 0.13}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${6 + (i % 3)}" fill="${['#e0762f', '#e58a8a', '#f4b942', '#9fd08a'][i % 4]}"/>`;
  }).join('');
  const frame = `<path fill="#8fa3ad" fill-rule="evenodd" d="M24 14h72v50H24zM31 21h58v36H31z"/><circle cx="60" cy="17.5" r="2" fill="#a93a26"/>`;
  const duck = '<path fill="#fff6e6" d="M36 86q12 5 18-5 0-15 11-15t11 13q0 6-5 9 3 16-16 16T36 86z"/><path fill="#e0762f" d="M76 75l12 3-11 6z"/><circle cx="68" cy="76" r="1.6" fill="#2a1f3d"/>';
  return `<svg viewBox="0 0 120 116" aria-hidden="true"><g stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"><ellipse cx="60" cy="92" rx="54" ry="21" fill="#0d0812"/>${burped(fed)
    ? `${duck}<g transform="translate(36 30) scale(.5) rotate(-9 60 40)">${frame}</g>` : `${lump}<g transform="rotate(${n} 60 40)">${frame}<path fill="none" d="M44 39h6M70 39h6M52 49q8 4 16 0"/></g>`}</g></svg>`;
}

export function setupHole({ store, say }) {
  const $ = id => document.getElementById(id);
  let fed = readFed(store.get('hole'));
  const show = text => {
    $('hole-art').innerHTML = drawHole(fed);
    $('hole-count').textContent = `Crumbs, by LAW: ${FIRST_CRUMBS + fed}`;
    $('hole-says').textContent = text;
  };
  $('feed').onclick = () => {
    fed = Math.max(fed, readFed(store.get('hole'))) + 1;
    store.set('hole', fed);
    const moan = complaint(fed);
    show(burped(fed) ? 'BURP. Vice-Gerald is back. He is wearing the frame. He says it is a hat.'
      : moan ? `The hole has filed a complaint: “${moan}”` : `Swallowed. The new lump is called ${lumpName(lumps(fed))}. Tilt: ${lumps(fed)}°.`);
    if (moan || burped(fed)) say($('hole-says').textContent);
  };
  show('It is still chewing. That is a drawing of a webcam. Nobody is watching except the wallpaper.');
}
