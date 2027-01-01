import { send } from './hooks.js';
// The Portrait of a door accepts one (1) horse.
export const FIRST_HORSES = 2235;
const WALK_MS = 4200;
const INK = '#2a1f3d';
export const savedHorses = raw => {
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > FIRST_HORSES ? n : FIRST_HORSES;
};
export const comesBack = n => n % 29 === 0;
export const inkLength = strokes => strokes.reduce((sum, s) =>
  sum + s.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0), 0);

// Four legs, bolted to whatever was drawn: each hangs from the lowest ink near it.
export function boltLegs(strokes) {
  const pts = strokes.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const box = { x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
  const mid = (box.x + box.r) / 2, w = Math.max(box.r - box.x, 48);
  const legs = [0.14, 0.38, 0.62, 0.86].map(f => {
    const x = mid + (f - 0.5) * w, near = pts.filter(p => Math.abs(p[0] - x) < w / 7).map(p => p[1]);
    return { x, y: near.length ? Math.max(...near) : (box.y + box.b) / 2 };
  });
  return { box: { x: mid - w / 2, y: box.y, r: mid + w / 2, b: box.b }, legs, floor: box.b + 36 };
}
export function drawHorse(strokes, socks = 4) {
  const { box, legs, floor } = boltLegs(strokes), n = v => v.toFixed(1);
  const body = strokes.map(s => `<polyline points="${s.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}"/>`).join('');
  // Every sock is a left sock: all the toes point the same way.
  const limbs = legs.map(({ x, y }, i) => `<g class="leg"><path d="M${n(x)} ${n(y)}V${n(floor)}"/>${i < socks
    ? `<path class="sock" fill="#fff6e6" stroke-width="1.5" d="M${n(x - 4)} ${n(floor - 15)}h8v17h-15q-3-7 7-7z"/><path stroke="#a93a26" stroke-width="2.5" d="M${n(x - 3)} ${n(floor - 11)}h6"/>`
    : `<path d="M${n(x - 4)} ${n(floor)}h8"/>`}<circle cx="${n(x)}" cy="${n(y)}" r="3" fill="#f4b942" stroke-width="1.5"/></g>`).join('');
  const pad = 12;
  return `<svg viewBox="${n(box.x - pad)} ${n(box.y - pad)} ${n(box.r - box.x + pad * 2)} ${n(floor - box.y + pad * 2)}" aria-hidden="true">
    <g fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${limbs}<g stroke="#7a4526" stroke-width="4">${body}</g></g></svg>`;
}
// For anyone who would rather not draw. It is not better at it.
export function ministryHorse(rnd = Math.random) {
  const j = v => v + (rnd() - 0.5) * 14;
  return [[[40, 70], [60, 50], [110, 52], [140, 45], [155, 22], [178, 28], [176, 42], [158, 46], [150, 76], [100, 82], [55, 80], [40, 70]].map(p => p.map(j)),
    [[42, 66], [26, 58], [20, 84]].map(p => p.map(j)), [[158, 22], [156, 10], [164, 20]].map(p => p.map(j))];
}

export function setupHorse({ store, say }) {
  const $ = id => document.getElementById(id), pad = $('pad'), dialog = $('stable');
  let count = savedHorses(store.get('horses')), out = false, strokes = [], current = null, plaqueEnds;
  const plaque = text => {
    clearTimeout(plaqueEnds);
    $('horses').textContent = text ?? `${count} horses departed`;
    if (text) { say(text); plaqueEnds = setTimeout(plaque, 5000); }
  };
  const sketch = () => {
    pad.innerHTML = strokes.map(s => `<polyline points="${s.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>`).join('');
    $('release').disabled = inkLength(strokes) < 40;
  };
  const point = e => {
    const b = pad.getBoundingClientRect(), clamp = v => Math.min(1, Math.max(0, v));
    return [clamp((e.clientX - b.x) / b.width) * 200, clamp((e.clientY - b.y) / b.height) * 130];
  };
  pad.addEventListener('pointerdown', e => {
    if (e.button) return;
    pad.setPointerCapture?.(e.pointerId);
    current = [point(e)]; strokes.push(current); sketch();
  });
  pad.addEventListener('pointermove', e => { if (current && current.length < 2000) { current.push(point(e)); sketch(); } });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, () => { current = null; });

  $('portrait').onclick = () => {
    if (out) return plaque('ONE (1).');
    strokes = []; current = null; sketch(); dialog.showModal();
  };
  $('rub-out').onclick = () => { strokes = []; sketch(); };
  $('draw-it').onclick = () => { strokes = ministryHorse(); sketch(); };
  $('keep').onclick = () => dialog.close();
  $('release').onclick = async () => { dialog.close(); await walk(strokes); };

  // The horse crosses the parlour on its own layer, which ignores clicks.
  function cross(socks, backwards) {
    const el = document.createElement('div');
    el.className = `horse${backwards ? ' backwards' : ''}`;
    el.innerHTML = drawHorse(strokes, socks);
    $('room').append(el);
    const far = $('room').clientHeight - el.offsetHeight * 0.4, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at = (y, opacity, offset) => ({ transform: `translate(-50%, ${still ? far / 2 : y}px)`, opacity, offset });
    const steps = [at(0, 0, 0), at(far * 0.1, 1, 0.1), at(far * 0.9, 1, 0.9), at(far, 0, 1)];
    if (backwards) steps.reverse().forEach(s => { s.offset = 1 - s.offset; });
    el.animate(steps, { duration: WALK_MS, fill: 'both' });
    return new Promise(done => setTimeout(() => { el.remove(); done(); }, WALK_MS));
  }
  async function walk() {
    out = true;
    say('Four legs have been fitted. The horse is leaving.');
    await cross(4, false);
    count = Math.max(count, savedHorses(store.get('horses'))) + 1;
    store.set('horses', count);
    plaque(); dispatchEvent(new CustomEvent('horsed')); send('horsein');
    if (comesBack(count)) { plaque('THE MINISTRY IS AWARE.'); await cross(3, true); }
    out = false;
  }
  plaque();
}
