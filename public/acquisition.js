import { NAMES } from './visits.js';
// Accession Act 2946. The Horse Museum has acquired the entire town, including itself, which is disputed.
export const FIRST = 2946;
const IDS = Object.keys(NAMES);
export const tag = room => `HM-${FIRST + IDS.indexOf(room)}`;
export const confidence = room => 61 + (IDS.indexOf(room) * 17) % 38;
export function placard(room, horse) {
  if (room === 'museum') return `BUILDING (disputed).${horse ? ` It apologises to ${NAMES[horse]}.` : ''}`;
  if (room === horse) return 'HORSE. Confidence 100%. It was always a horse.';
  return `NOT A HORSE. Confidence ${confidence(room)}%. Do not feed.${horse ? ` Sorry, ${NAMES[horse]}.` : ''}`;
}
export const due = d => d.getDay() === 5 && d.getHours() === 2 && d.getMinutes() === 50;
export function reclassify(rooms, was, rnd = Math.random) { const pool = rooms.filter(r => r !== 'museum' && r !== was); return pool[Math.floor(rnd() * pool.length)] ?? was; }
export const readHorse = raw => (typeof raw === 'string' && raw !== 'museum' && Object.hasOwn(NAMES, raw) ? raw : null);
const EARS = '<svg viewBox="0 0 90 50" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#8a5a3c" d="M8 48Q2 14 20 3q16 14 14 45zM56 48Q54 17 70 3q18 11 12 45z"/><path fill="#f2b3bd" stroke="none" d="M15 46q-2-20 6-31 7 12 6 31zM63 46q-1-19 6-31 8 10 6 31z"/></g></svg>';
const TAIL = '<svg viewBox="0 0 50 90" aria-hidden="true"><path fill="#3a2418" stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round" d="M4 6Q44 0 42 46q0 24-14 40 2-14-4-20-2 10-10 14 8-24 2-44Q14 20 4 20z"/></svg>';
export function setupAcquisition({ store, say }) {
  const at = room => document.querySelector(`.shelf [data-room="${room}"]`), card = Object.assign(document.createElement('b'), { className: 'placard' });
  let horse = readHorse(store.get('horse')), on = null, hide;
  const dress = () => {
    document.querySelectorAll('.horse-ears, .horse-tail').forEach(x => x.remove()); if (!horse) return;
    for (const [name, art] of [['horse-ears', EARS], ['horse-tail', TAIL]]) { const d = document.createElement('div'); d.className = name; d.innerHTML = art; at(horse)?.append(d); }
  };
  const show = room => { clearTimeout(hide); hide = setTimeout(() => { on = null; card.remove(); }, 5000); if (on === room) return; on = room; card.textContent = `${tag(room)}: ${placard(room, horse)}`; at(room).append(card); };
  const change = () => { horse = reclassify(IDS.filter(r => at(r) && !at(r).hidden), horse); store.set('horse', horse); dress(); on = null; show(horse); say(`${NAMES[horse]} has been reclassified as a horse. Everyone else is sorry.`); };
  for (const room of IDS) at(room)?.append(Object.assign(document.createElement('small'), { className: 'brass', textContent: tag(room) }));
  const look = e => { const room = e.target.closest?.('.shelf [data-room]')?.dataset.room; if (room in NAMES) show(room); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look(e); }, { passive: true }); addEventListener('click', look);
  dress();
  if (new URLSearchParams(location.search).has('friday250')) change();
  setInterval(() => { const now = new Date(), day = now.toDateString(); if (!due(now) || store.get('horse-day') === day || document.hidden || document.querySelector('dialog[open]')) return; store.set('horse-day', day); change(); }, 5000);
}
