// Rooms that have something to do with each other live in the same district, and you look at one district at a time.
// A group is never split up, in any world. Worlds only change which group comes first.
export const DISTRICTS = [
  { id: 'map', name: 'THE MAP', groups: [['map', 'goose'], ['lunch', 'toaster'], ['nobody', 'dome']] },
  { id: 'invoices', name: 'INVOICES', groups: [['raland', 'spa'], ['deposit', 'customs'], ['tally', 'bazaar'], ['burpline', 'tower', 'noodle']] },
  { id: 'games', name: 'GAMES', groups: [['casino', 'repo'], ['arcade', 'puddles']] },
  { id: 'pipes', name: 'PIPES', groups: [['ubend', 'station', 'drain'], ['meter', 'waitroom'], ['hole']] },
  { id: 'court', name: 'COURT', groups: [['alarm', 'booth', 'debate'], ['warning', 'plaza'], ['nap', 'night'], ['swirl', 'ducks']] },
  { id: 'sky', name: 'SKY', groups: [['press', 'scope'], ['eyelid', 'ladle'], ['gobbler', 'egg']] },
  { id: 'lost', name: 'LOST', groups: [['ministry', 'busy'], ['lostproperty', 'museum'], ['signin', 'bulge'], ['utah', 'stairs']] },
].map(d => ({ ...d, rooms: d.groups.flat() }));
export const arrange = world => DISTRICTS.map(d => { const fixed = d.id === 'map' ? 1 : 0, rest = d.groups.slice(fixed), by = world % rest.length; return [...d.groups.slice(0, fixed), ...rest.slice(by), ...rest.slice(0, by)].flat(); });
export const districtOf = room => DISTRICTS.findIndex(d => d.rooms.includes(room));
export const readDistrict = raw => (DISTRICTS.some(d => d.id === raw) ? raw : 'map');
export function setupDistricts({ store, nameOf = r => r }) {
  const $ = id => document.getElementById(id), shelf = document.querySelector('.shelf'), bar = $('districts'), at = r => shelf.querySelector(`[data-room="${r}"]`), fresh = new Set();
  let settled = false; setTimeout(() => { settled = true; });   // rooms that were already here are not news
  let now = readDistrict(store.get('district'));
  const grown = d => d.rooms.filter(r => !at(r).hidden), tabs = DISTRICTS.map(d => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => go(d.id, true); bar.append(b); return b; });
  let counts = DISTRICTS.map(d => grown(d).length);
  // One door for each room. Only the room you opened is on the page, so there is never a pile of them.
  const doors = $('doors'), made = new Map(); let open = null;
  const door = r => { if (made.has(r)) return made.get(r); const b = document.createElement('button'), pic = at(r).querySelector('svg')?.cloneNode(true), name = document.createElement('span'); b.type = 'button'; b.dataset.goes = r; if (pic) { for (const e of [pic, ...pic.querySelectorAll('[id]')]) e.removeAttribute('id'); pic.removeAttribute('role'); pic.removeAttribute('aria-label'); pic.setAttribute('aria-hidden', 'true'); b.append(pic); } name.textContent = nameOf(r); b.append(name); b.onclick = () => (open === r ? close() : enter(r)); made.set(r, b); return b; };
  const mark = () => { DISTRICTS.forEach(d => d.rooms.forEach(r => at(r).classList.toggle('ajar', r === open))); made.forEach((b, r) => b.setAttribute('aria-expanded', r === open)); }, close = () => { open = null; mark(); };
  const enter = r => { open = r; mark(); const el = at(r); el.scrollIntoView({ block: 'start' }); dispatchEvent(new CustomEvent('roomopen', { detail: el })); dispatchEvent(new Event('resize')); };
  const show = () => {
    const want = DISTRICTS.find(d => d.id === now).rooms.filter(r => !at(r).hidden).map(door); if (want.length !== doors.children.length || want.some((b, i) => b !== doors.children[i])) doors.replaceChildren(...want); mark();
    DISTRICTS.forEach((d, i) => {
      const n = grown(d).length; if (settled && n > counts[i] && d.id !== now) fresh.add(d.id); counts[i] = n;
      tabs[i].hidden = !n; tabs[i].replaceChildren(`${d.name} ${n}`, ...(fresh.has(d.id) ? [Object.assign(document.createElement('i'), { className: 'badge', textContent: 'NEW!' })] : [])); tabs[i].setAttribute('aria-pressed', d.id === now); tabs[i].classList.toggle('new', fresh.has(d.id));
      d.rooms.forEach(r => at(r).classList.toggle('elsewhere', d.id !== now));
    });
  };
  const go = (id, top) => {
    if (id !== now) { dispatchEvent(new Event('districtchange')); open = null; }
    now = id; fresh.delete(id); store.set('district', id); show(); dispatchEvent(new Event('resize')); tabs[DISTRICTS.findIndex(d => d.id === id)].scrollIntoView({ block: 'nearest', inline: 'center' });
    // Changing district halfway down a long one would otherwise leave you at the bottom of a short one.
    if (top && bar.getBoundingClientRect().top <= 1) shelf.scrollIntoView({ block: 'start' });
  };
  new MutationObserver(show).observe(shelf, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  // Once you are looking at rooms, the puzzle lets go of the top of a phone screen.
  const browse = () => document.body.classList.toggle('browsing', !!shelf.offsetParent && shelf.getBoundingClientRect().top < innerHeight * 0.5);
  addEventListener('scroll', browse, { passive: true, capture: true }); addEventListener('resize', browse);
  addEventListener('tired', e => tabs[0].classList.toggle('tt-help', e.detail));
  show(); browse();
  return { goTo: room => { const i = districtOf(room); if (i < 0) return; go(DISTRICTS[i].id); const el = at(room); enter(room); el.classList.add('here'); setTimeout(() => el.classList.remove('here'), 2500); } };
}
