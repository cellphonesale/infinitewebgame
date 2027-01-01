import { NAMES, note } from './visits.js';
import { TOWEL } from './raland.js';
// The Didn't-Retry Spa, Ordinance 923. Click once. Leave it. It knows what it needs.
export const LEAVE_MS = 9230, BATH_MS = 90000, FINE = 923, SELF_AT = 923;
export const towel = d => (d.getDay() === 5 && d.getHours() % 12 === 2 && d.getMinutes() === 55 ? TOWEL * 3 : TOWEL);
// rooms: { room: { since, bathing } }. A second click before it checks in only starts the wait again.
export function poke(rooms, room, now) { const { [room]: was, ...rest } = rooms; return was?.bathing ? { rooms: rest, retry: true } : { rooms: { ...rest, [room]: { since: now, bathing: false } }, retry: false }; }
export function soak(rooms, now) {
  const next = {}, arrived = [], left = [];
  for (const [r, v] of Object.entries(rooms)) { if (!v.bathing && now - v.since >= LEAVE_MS) { next[r] = { since: now, bathing: true }; arrived.push(r); } else if (v.bathing && now - v.since >= BATH_MS) left.push(r); else next[r] = v; }
  return { rooms: next, arrived, left };
}
const WRAP = '<svg viewBox="0 0 90 60" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#fff" d="M8 52Q2 20 30 14q-2-12 16-10 22-2 26 14 16 10 10 34-36 8-74 0z"/><path fill="none" d="M14 34q32-14 64 0M30 15q20 12 42 3"/></g></svg>';
export function setupSpa({ say, office }) {
  const $ = id => document.getElementById(id), at = r => document.querySelector(`.shelf [data-room="${r}"]`), card = document.querySelector('.spa-pair');
  let rooms = {};
  const wrap = el => { if (el.querySelector(':scope > .towel')) return; const d = document.createElement('div'); d.className = 'towel'; d.innerHTML = WRAP; el.append(d); }, unwrap = el => el?.querySelector(':scope > .towel')?.remove();
  const show = text => { const n = Object.values(rooms).filter(v => v.bathing).length; $('spa-guests').textContent = `Bathing now: ${n}.`; if (text) $('spa-says').textContent = text; };
  addEventListener('click', e => {
    const room = e.target.closest?.('.shelf [data-room]')?.dataset.room; if (!Object.hasOwn(NAMES, room ?? '')) return;
    const r = poke(rooms, room, Date.now()); rooms = r.rooms; if (!r.retry) return;
    const el = at(room); unwrap(el); el.classList.add('dripping'); setTimeout(() => el.classList.remove('dripping'), 2500);
    note(room, 'THAT’S A RETRY! Fined 92.3 Ralands.', true); office.fine(FINE, `SPA → YOU: ${NAMES[room]} was bathing. THAT IS A RETRY. Fine: 92.3 Ralands.`); show(`THAT'S A RETRY! ${NAMES[room]} stormed out, dripping.`); say(`That is a retry. ${NAMES[room]} stormed out, dripping.`);
  });
  setInterval(() => {
    const r = soak(rooms, Date.now()); rooms = r.rooms; r.left.forEach(x => unwrap(at(x)));
    for (const x of r.arrived) { const price = towel(new Date()); wrap(at(x)); note(x, `Checked into the Spa. Towel bill: ${price} Ralands.`, true); office.bill(price, `SPA → YOU: one towel for ${NAMES[x]}. Please pay ${price} Ralands.`); show(`${NAMES[x]} has checked in. Do not click it. Do not retry.`); }
    if (r.left.length) show(`${NAMES[r.left.at(-1)]} has left, refreshed.`);
  }, 500);
  office.watch(s => { $('spa-count').textContent = `Towel invoices collected: ${s.settled} of ${SELF_AT}.`; if (s.settled >= SELF_AT) { wrap(card); $('spa-says').textContent = 'The Spa has checked into ITSELF. Nobody is at the desk.'; } });
  show();
}
