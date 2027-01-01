import { NAMES } from './visits.js';
import { districtOf } from './districts.js';
// Bingus Swirlopolis Grid Act. Bingus is 0 North 0 East. Everything else is somewhere worse.
export const BLOCK = 223, TURN_S = 223;
export const hash = id => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
// x counts blocks east and y counts blocks south, so north and west are negative.
export const roll = ({ x, y }, turns) => { for (let i = 0; i < ((turns % 4) + 4) % 4; i++) [x, y] = [-y, x]; return { x, y }; };
export const sign = ({ x, y }) => `${Math.abs(y) * BLOCK} ${y > 0 ? 'SOUTH' : 'NORTH'} ${Math.abs(x) * BLOCK} ${x < 0 ? 'WEST' : 'EAST'}`;
// spots: [{ id, dx, dy }] in pixels from Bingus. Whoever arrives second at an address is shoved down the block.
export function survey(spots) {
  const taken = new Set(['0,0']);
  return spots.map(({ id, dx, dy }) => {
    const x = (dx < 0 ? -1 : 1) * (1 + hash(id) % 3), side = dy < 0 ? -1 : 1; let y = side * Math.max(1, Math.round(Math.abs(dy) / 700)), suburb = false;
    while (taken.has(`${x},${y}`)) { y += side; suburb = true; }
    taken.add(`${x},${y}`); return { id, x, y, suburb };
  });
}
export const readTurns = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n % 4 : 0; };
export function setupUtah({ store, say, calm }) {
  const $ = id => document.getElementById(id), root = document.documentElement;
  let turns = readTurns(store.get('utah-turns')), out = store.get('utah-out') === '1', seconds = 0, wait, hush;
  const plate = (host, text, suburb) => {
    let b = host.querySelector(':scope > .street-sign'); if (!b) { b = document.createElement('b'); b.className = 'street-sign'; host.prepend(b); }
    if (b.dataset.text !== text + suburb) { b.dataset.text = text + suburb; b.replaceChildren(text, ...(suburb ? [Object.assign(document.createElement('i'), { textContent: 'SUBURB' })] : [])); }
  };
  const show = () => {
    $('utah-state').textContent = out ? 'Every street sign in town is down.' : 'Street signs are up in every other district.'; $('utah-out').textContent = out ? 'REJOIN UTAH' : 'SECEDE FROM UTAH'; root.classList.toggle('no-utah', out); if (out) return;
    const rooms = [];
    for (const id of Object.keys(NAMES)) { const el = document.querySelector(`.shelf [data-room="${id}"]`); if (el && !el.hidden) { const spot = Number(el.style.order) || 0; rooms.push({ id, el, dx: spot % 2 ? 1 : -1, dy: districtOf(id) * 2100 + 700 * (1 + spot % 3) + spot }); } }
    rooms.sort((a, b) => a.dy - b.dy);
    survey(rooms).forEach((r, i) => plate(rooms[i].el.querySelector('.ministry'), sign(roll(r, turns)), r.suburb));
    plate($('dozer'), '0 NORTH 669 EAST (ASLEEP)', false);
  };
  const soon = () => { clearTimeout(wait); wait = setTimeout(show, 250); };
  addEventListener('mapchange', soon); addEventListener('resize', soon);
  const shelf = document.querySelector('.shelf'); new MutationObserver(soon).observe(shelf, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  $('utah-out').onclick = () => { out = !out; store.set('utah-out', out ? '1' : '0'); show(); say(out ? 'You have seceded from Utah.' : 'Welcome back to Utah.'); };
  setInterval(() => {
    if (out || calm() || document.hidden || document.querySelector('dialog[open]') || ++seconds < TURN_S) return;
    seconds = 0; turns = (turns + 1) % 4; store.set('utah-turns', turns); show();
    $('utah-says').hidden = false; say('Sorry. Bingus rolled over.'); clearTimeout(hush); hush = setTimeout(() => { $('utah-says').hidden = true; }, 4000);
  }, 1000);
  soon();
}
