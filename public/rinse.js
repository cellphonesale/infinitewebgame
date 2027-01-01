// Statute 3203. The horse has NEVER owned a sock.
export const FIRST_CARD = 3203, LOAD = 13, SPIN_MS = 4000;
export function readRinse(raw) {
  try { const s = JSON.parse(raw); if (Number.isInteger(s.drum) && s.drum >= 0 && s.drum < LOAD && Number.isSafeInteger(s.next) && s.next >= FIRST_CARD) return { drum: s.drum, next: s.next }; } catch {}
  return { drum: 0, next: FIRST_CARD };
}
// The thirteenth sock empties the drum and issues a card. The number only ever climbs.
export const toss = s => (s.drum + 1 >= LOAD ? { drum: 0, next: s.next + 1, card: s.next } : { drum: s.drum + 1, next: s.next, card: null });
export const label = n => `No. ${n}. PRICELESS ANTIQUITY. Sock, Left, c. 1:33 AM. Provenance: absolutely do not ask.`;
const SOCKS = ['#d96a8a', '#f2c230', '#5f8fb0', '#6d9a5c', '#fff6e6'];
const sock = i => `<path fill="${SOCKS[i % 5]}" stroke="#2a1f3d" stroke-width="1.5" stroke-linejoin="round" transform="translate(${34 + (i * 17) % 34} ${74 - Math.floor(i / 4) * 8}) rotate(${i * 47 % 90 - 45})" d="M-3-7h6v7l4 4q0 4-5 3-5-1-5-6z"/>`;
export function setupRinse({ store, say, burp }) {
  const $ = id => document.getElementById(id);
  let s = readRinse(store.get('rinse')), spinning = false;
  const show = () => {
    $('rinse').hidden = !s.drum && s.next === FIRST_CARD && !spinning;
    $('drum-socks').innerHTML = Array.from({ length: s.drum }, (_, i) => sock(i)).join('');
    if (!spinning) $('rinse-says').textContent = `${s.drum} of ${LOAD} socks. The horse has never owned a sock.`;
  };
  addEventListener('click', e => {
    const b = e.target.closest?.('button');
    if (!b || b.closest('#quiet, .quiet-pair')) return;
    s = toss(s); store.set('rinse', JSON.stringify({ drum: s.drum, next: s.next }));
    if (s.card !== null) {
      const card = s.card; spinning = true; $('rinse').classList.add('spinning'); $('rinse-says').textContent = 'SPINNING. That is not a horse. It is sweating because it is warm.';
      setTimeout(() => { spinning = false; $('rinse').classList.remove('spinning'); $('antique').hidden = false; $('antique').textContent = label(card); burp(3); say(label(card)); show(); }, SPIN_MS);
    }
    show();
  }, true);
  if (s.next > FIRST_CARD) { $('antique').hidden = false; $('antique').textContent = label(s.next - 1); }
  show();
}
