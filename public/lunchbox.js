import { NAMES, onVisit } from './visits.js';
// Lunch Act, 1936. The map is somebody's packed lunch.
export const PER_LETTER = 5, BREACH = 355;
export const weigh = name => (name.match(/\p{L}/gu) ?? []).length * PER_LETTER;
export const total = rooms => rooms.reduce((t, r) => t + weigh(NAMES[r]), 0);
export const breached = rooms => total(rooms) >= BREACH;
export const sniff = d => d.getDay() === 5 && d.getHours() % 12 === 2 && d.getMinutes() === 38;
export function readBox(raw) {
  try { const s = JSON.parse(raw); if (Array.isArray(s.in) && s.in.length < 72 && s.in.every(r => r in NAMES) && Number.isSafeInteger(s.breaches) && s.breaches >= 0) return { in: s.in, breaches: s.breaches }; } catch {}
  return { in: [], breaches: 0 };
}
export function setupLunchbox({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id);
  let s = readBox(store.get('lunch'));
  const save = () => store.set('lunch', JSON.stringify(s));
  const show = () => {
    const open = breached(s.in);
    $('lunch-weight').textContent = `${total(s.in)} of ${BREACH} grams. Breaches: ${s.breaches}.`;
    $('lunch-list').textContent = s.in.length ? `Packed: ${s.in.slice(-4).map(r => `${NAMES[r]} SANDWICH`).join(', ')}.` : 'Empty. Visit a room and it packs you a sandwich.';
    $('form355').hidden = $('repack-here').hidden = !open; $('lunch-pair').classList.toggle('breach', open);
  };
  const avalanche = () => {
    if (calm()) return;
    s.in.slice(-12).forEach((r, i) => { const b = document.createElement('b'); b.className = 'sandwich'; b.textContent = `${NAMES[r]} SANDWICH`; b.style.left = `${(i * 29) % 62}%`; b.style.animationDelay = `${i * 0.18}s`; b.style.setProperty('--turn', `${(i * 53) % 80 - 40}deg`); document.body.append(b); setTimeout(() => b.remove(), 3600 + i * 180); });
  };
  onVisit(room => {
    if (breached(s.in)) return;   // nothing more fits until the form is dealt with
    s = { ...s, in: [...s.in, room] }; save(); show();
    if (breached(s.in)) { burp(7); avalanche(); say('Breach! The lunchbox has burst. Form 355: please do not repack.'); }
    return breached(s.in) ? 'THE LUNCHBOX BURST.' : `Lunchbox ${total(s.in)} of ${BREACH} g.`;
  });
  $('repack').onclick = () => { s = { in: [], breaches: s.breaches + 1 }; save(); show(); say(`The box is empty. Breaches: ${s.breaches}.`); };
  $('repack-here').onclick = () => $('repack').click();
  const lid = () => { $('lid').hidden = !sniff(new Date()); }; lid(); setInterval(lid, 5000);
  show();
}
