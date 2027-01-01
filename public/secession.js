import { NAMES, onVisit, republic, secede } from './visits.js';
// Sock Partition Act, 1946. Seven left socks and a room may leave the country.
export const SOCKS = 7, SHOUT = 237;
export const mail = (s, room) => ({ ...s, post: { ...s.post, [room]: Math.min(SOCKS, (s.post[room] ?? 0) + 1) } });
export const republics = s => Object.keys(s.post).filter(r => s.post[r] >= SOCKS);
export const reunify = s => ({ post: Object.fromEntries(Object.entries(s.post).filter(([, n]) => n < SOCKS)), burps: s.burps + SHOUT });
export function readPost(raw) {
  try { const s = JSON.parse(raw); if (s.post && typeof s.post === 'object' && !Array.isArray(s.post) && Object.entries(s.post).every(([r, n]) => r in NAMES && Number.isInteger(n) && n > 0 && n <= SOCKS) && Number.isSafeInteger(s.burps) && s.burps >= 0) return { post: s.post, burps: s.burps }; } catch {}
  return { post: {}, burps: 0 };
}
const FLAG = '<svg viewBox="0 0 70 90" aria-hidden="true"><path stroke="#2a1f3d" stroke-width="5" stroke-linecap="round" d="M10 6v80"/><g stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round"><path fill="#d96a8a" d="M12 8q26-8 50 2v34q-24-10-50-2z"/><path fill="#fff" d="M32 14h9v12l6 5q1 6-5 6-10-1-10-9z"/></g></svg>';
export function setupSecession({ store, say, burp }) {
  const $ = id => document.getElementById(id);
  let s = readPost(store.get('partition'));
  const show = () => {
    const free = republics(s);
    for (const room of Object.keys(NAMES)) {
      const el = document.querySelector(`.shelf [data-room="${room}"]`), on = free.includes(room); if (!el) continue;
      secede(room, on); el.classList.toggle('republic', on);
      if (on && !el.querySelector('.anthem')) { const a = document.createElement('div'); a.className = 'anthem'; a.innerHTML = `${FLAG}<strong>WE ARE NOT A PAIR.</strong>`; el.querySelector('.ministry').append(a); }
      if (!on) el.querySelector('.anthem')?.remove();
    }
    $('wool').hidden = !Object.keys(s.post).length;
    const near = Object.entries(s.post).filter(([, n]) => n < SOCKS).sort((a, b) => b[1] - a[1])[0];
    $('wool-says').textContent = free.length ? `${free.length} ${free.length === 1 ? 'room has' : 'rooms have'} left the country.` : 'Nobody has left the country. Yet.';
    $('wool-near').textContent = near ? `${NAMES[near[0]]} has ${near[1]} of ${SOCKS} socks.` : '';
    $('wool-list').replaceChildren(...free.map(r => Object.assign(document.createElement('li'), { textContent: republic(NAMES[r]) })));
    $('reunify').hidden = !free.length; $('wool-burps').textContent = s.burps ? `Burps shouted so far: ${s.burps.toLocaleString('en')}.` : '';
  };
  onVisit(room => {
    const was = republics(s).length; s = mail(s, room); store.set('partition', JSON.stringify(s)); show();
    if (republics(s).length > was) { burp(5); say(`${republic(NAMES[room])} has left the country. We are not a pair.`); }
    return `Left socks mailed here: ${s.post[room]} of ${SOCKS}.`;
  });
  $('reunify').onclick = () => { s = reunify(s); store.set('partition', JSON.stringify(s)); burp(9); show(); say(`Reunified. ${SHOUT} burps were shouted.`); };
  show();
}
