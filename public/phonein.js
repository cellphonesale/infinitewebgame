import { NAMES, onVisit } from './visits.js';
// 1158 AM has always taken calls. Topic, forever: is the map a map?
export const START = 1322, LIMIT = 1329;
const MOOD = ['With respect,', 'With slightly less respect,', 'I have been on hold since 1936.', 'I am standing up now.', 'I HAVE SENT A HORSE.', 'PUT YOUR PILLOW ON THE PHONE.'];
const FOR = ['it folds. Maps fold.', 'I am on it. I checked.', 'It has a lever. What more do you want?', 'My mother was a map.', 'IT TOLD ME WHERE THE TOILET WAS!', 'IT IS THE MOST MAP THING I HAVE EVER LICKED!', 'IT IS A MAP!'];
const AGAINST = ['it is damp. Maps are dry.', 'it was soup on Tuesday.', 'It looked at me first.', 'You cannot eat a map, and I have eaten it.', 'NORTH KEEPS MOVING WHEN I BLINK!', 'THAT IS A PLACEMAT WITH AMBITIONS!', 'IT IS NOT A MAP!'];
export const stance = n => (n % 2 ? 'AGAINST' : 'FOR');
export const rant = (room, n) => { const level = n % 7; return `${level === 6 ? `I AM THE ${NAMES[room]} AND I HAVE LAWYERS!` : MOOD[level]} ${(n % 2 ? AGAINST : FOR)[level]}`; };
// Longest forgotten first. The room you visited last has not been neglected, so it may not complain.
export function queue(s, open) { const at = r => s.contact.indexOf(r); return open.filter(r => r !== s.last).sort((a, b) => at(a) - at(b)); }
const touch = (s, room) => [...s.contact.filter(r => r !== room), room];
export const thank = (s, room) => ({ ...s, n: s.n + 1, contact: touch(s, room) });
export function hangUp(s, room) {
  const hung = { ...s.hung, [room]: (s.hung[room] ?? 0) + 1 }, lines = Math.min(LIMIT, s.lines + 1), contact = touch(s, room);
  // Ties go to whoever was hung up on most recently, because they are still shouting.
  const angriest = Object.keys(hung).sort((a, b) => hung[b] - hung[a] || contact.indexOf(b) - contact.indexOf(a))[0];
  return { ...s, n: s.n + 1, contact, hung, lines, disputed: lines >= LIMIT ? s.disputed ?? angriest : null };
}
export function visit(s, room) {
  const { [room]: gone, ...hung } = s.hung, settled = s.disputed === room;
  return { ...s, last: room, contact: touch(s, room), hung: settled ? {} : hung, lines: settled ? START : s.lines, disputed: settled ? null : s.disputed };
}
export const empty = () => ({ n: 0, lines: START, contact: [], hung: {}, last: null, disputed: null });
export function readBoard(raw) {
  try {
    const s = JSON.parse(raw), room = r => typeof r === 'string' && Object.hasOwn(NAMES, r), count = n => Number.isSafeInteger(n) && n >= 0;
    if (count(s.n) && count(s.lines) && s.lines >= START && s.lines <= LIMIT && Array.isArray(s.contact) && s.contact.every(room) && new Set(s.contact).size === s.contact.length && s.hung && typeof s.hung === 'object' && Object.entries(s.hung).every(([r, n]) => room(r) && count(n)) && (s.last === null || room(s.last)) && (s.lines === LIMIT ? room(s.disputed) : s.disputed === null))
      return { n: s.n, lines: s.lines, contact: s.contact, hung: s.hung, last: s.last, disputed: s.disputed };
  } catch {}
  return empty();
}
export function setupPhoneIn({ store, say, burp, goTo }) {
  const $ = id => document.getElementById(id), map = document.querySelector('.map-pair');
  let s = readBoard(store.get('phonein')), caller = null, live = false;
  const open = () => Object.keys(NAMES).filter(r => { const el = document.querySelector(`.shelf [data-room="${r}"]`); return el && !el.hidden; });
  const save = () => store.set('phonein', JSON.stringify(s));
  const show = () => {
    if (!live) caller = queue(s, open())[0] ?? null;
    $('pi-caller').textContent = s.disputed ? 'THE MAP IS NOT A MAP. Official.' : !caller ? 'Nobody is calling. Suspicious.' : live ? rant(caller, s.n) : `${NAMES[caller]} is calling. ${stance(s.n)}.`;
    $('pi-lines').textContent = s.disputed ? `To settle it, visit the angriest caller: ${NAMES[s.disputed]}.` : `Lines: ${s.lines.toLocaleString('en')} of ${LIMIT.toLocaleString('en')}. Rage: ${s.n % 7 + 1} of 7.`;
    $('pi-go').hidden = !s.disputed; $('pi-answer').hidden = !!s.disputed || !caller; $('pi-hang').hidden = !!s.disputed || !caller; $('pi-answer').textContent = live ? 'Thank you, caller' : 'ANSWER';
    map.classList.toggle('disputed', !!s.disputed); map.querySelector('.disputed-stamp')?.remove();
    if (s.disputed) map.append(Object.assign(document.createElement('b'), { className: 'disputed-stamp', textContent: 'DISPUTED' }));
  };
  $('pi-answer').onclick = () => { if (live) { s = thank(s, caller); live = false; save(); } else live = true; show(); say($('pi-caller').textContent); };
  $('pi-go').onclick = () => goTo(s.disputed);
  $('pi-hang').onclick = () => { s = hangUp(s, caller); live = false; save(); show(); if (s.disputed) burp(6); say($('pi-caller').textContent); };
  onVisit(room => { const was = s.disputed; s = visit(s, room); if (caller === room) live = false; save(); show(); if (was && !s.disputed) say(`${NAMES[room]} feels heard. The map is a map again.`); });
  show();
}
