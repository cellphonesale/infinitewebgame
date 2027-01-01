import { send } from './hooks.js';
// Button 362 is Merely Resting. Every other button is covering. Money here is in hundredths of a Raland.
export const SHIFT = 7, BILL = 1374, NAP_S = 1374, UNPAID = 99, RANKS = ['Resting', 'Senior Resting', 'Executive Resting', 'Horse'];
export const nap = () => ({ shifts: 0, unpaid: 0, naps: 0, rank: 0 });
export const cover = s => { const shifts = s.shifts + 1, billed = shifts % SHIFT === 0 && s.unpaid < UNPAID; return { ...s, shifts, unpaid: s.unpaid + (billed ? 1 : 0) }; };
export const poke = s => ({ ...s, naps: s.naps + 1 });
// Ralands do not come in pieces, so the whole stack is rounded up once.
export const due = s => BigInt(Math.ceil(s.unpaid * BILL / 100));
export const promote = s => (s.unpaid ? { ...s, unpaid: 0, rank: Math.min(RANKS.length - 1, s.rank + 1) } : s);
export const money = n => (n * BILL / 100).toFixed(2);
// It answers the count, and it has been waiting for its own number.
const MUMBLE = ['It added 1,374 seconds to its nap.', 'It said “five more minutes”, for the whole building.', 'It turned over. The other side is also a button.', 'It clicked, but only to itself.', 'It dreamt that it was 361.', 'It asked you to hold its blanket.', 'It is covering for you now. Briefly.'];
export const poked = k => (k % 362 === 0 ? 'POKE 362. It sat up, shook your hand and gave you three Ralands.' : k % 362 === 1 && k > 1 ? 'Poke 363. That is somebody else. It went back to sleep.' : `Poke ${k.toLocaleString('en')}. ${MUMBLE[(k - 1) % MUMBLE.length]}`);
export function readNap(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.shifts) && n(s.unpaid) && s.unpaid <= UNPAID && n(s.naps) && n(s.rank) && s.rank < RANKS.length) return { shifts: s.shifts, unpaid: s.unpaid, naps: s.naps, rank: s.rank }; } catch {} return nap(); }
export function setupButton362({ store, say, office, react }) {
  const $ = id => document.getElementById(id), body = $('b362');
  let s = readNap(store.get('b362')), eye;
  const save = () => store.set('b362', JSON.stringify(s));
  const show = text => { $('b362-rank').textContent = `BUTTON 362: ${RANKS[s.rank].toUpperCase()}`; $('b362-says').textContent = text ?? `Shifts covered: ${s.shifts.toLocaleString('en')}. ${s.naps ? `Nap extended by ${(s.naps * NAP_S).toLocaleString('en')} seconds.` : 'Zzz.'}`; $('b362-pay').hidden = !s.unpaid; $('b362-pay').textContent = `Pay ${money(s.unpaid)} (rounds up to ${due(s)})`; body.classList.toggle('b3-horse', s.rank === 3); };
  addEventListener('click', e => {
    const b = e.target.closest?.('button'); if (!b || b.closest('.b3-bed, #quiet')) return;
    const was = s.unpaid; s = cover(s); save(); show(); if (s.unpaid > was) office.post(`BUTTON 362 → YOU: one invoice, 13.74 Ralands. Itemised: filling in for me.`);
  });
  // Its own number comes before any ruling. The ruling waits for the next poke.
  const prod = () => { s = poke(s); save(); const own = s.naps > 1 && s.naps % 362 < 2, t = own ? poked(s.naps) : react() || poked(s.naps); show(t); if (s.naps % 362 === 0) office.earn(3n, 'BUTTON 362 → YOU: for poke 362. 3 Ralands. Do not tell 363.'); send('b362'); return t; };
  body.onclick = prod;
  addEventListener('unanimous', () => { s = { ...s, rank: Math.min(RANKS.length - 1, s.rank + 1) }; save(); show(`41 to 0. It has been promoted in its sleep. It is now ${RANKS[s.rank]}.`); });
  addEventListener('wirehit', e => { if (!e.detail.el.closest('.b3-bed')) return; e.detail.words = prod(); });
  $('b362-pay').onclick = () => {
    if (!office.pay(due(s))) return show(`That is ${due(s)} Ralands. You do not have them. It did not notice.`);
    s = promote(s); save(); body.classList.add('b3-awake'); clearTimeout(eye); eye = setTimeout(() => body.classList.remove('b3-awake'), 3500); show(`It opened one eye and said “no”. It is now ${RANKS[s.rank]}.`); say(`Button 362 says no. It is now ${RANKS[s.rank]}.`);
  };
  show();
}
