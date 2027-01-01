// Rooms that have something to do with each other live in the same district, and you look at one district at a time.
export const DISTRICTS = [
  { id: 'map', name: 'THE MAP', rooms: ['map', 'lunch', 'goose', 'toaster', 'dome', 'nobody'] },
  { id: 'invoices', name: 'INVOICES', rooms: ['raland', 'spa', 'busy', 'deposit', 'customs', 'bazaar'] },
  { id: 'games', name: 'GAMES', rooms: ['casino', 'repo', 'arcade', 'puddles'] },
  { id: 'pipes', name: 'PIPES & BURPS', rooms: ['drain', 'ubend', 'station', 'hole', 'meter', 'waitroom'] },
  { id: 'court', name: 'COURT', rooms: ['alarm', 'booth', 'debate', 'warning', 'plaza', 'ducks', 'night'] },
  { id: 'lost', name: 'LOST STUFF', rooms: ['ministry', 'lostproperty', 'museum', 'utah', 'signin', 'bulge', 'stairs'] },
];
export const districtOf = room => DISTRICTS.findIndex(d => d.rooms.includes(room));
export const readDistrict = raw => (DISTRICTS.some(d => d.id === raw) ? raw : 'map');
export function setupDistricts({ store }) {
  const $ = id => document.getElementById(id), shelf = document.querySelector('.shelf'), bar = $('districts'), at = r => shelf.querySelector(`[data-room="${r}"]`), fresh = new Set();
  let settled = false; setTimeout(() => { settled = true; });   // rooms that were already here are not news
  let now = readDistrict(store.get('district'));
  const grown = d => d.rooms.filter(r => !at(r).hidden), tabs = DISTRICTS.map(d => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => go(d.id, true); bar.append(b); return b; });
  let counts = DISTRICTS.map(d => grown(d).length);
  const show = () => {
    DISTRICTS.forEach((d, i) => {
      const n = grown(d).length; if (settled && n > counts[i] && d.id !== now) fresh.add(d.id); counts[i] = n;
      tabs[i].hidden = !n; tabs[i].textContent = `${d.name} ${n}${fresh.has(d.id) ? ' NEW!' : ''}`; tabs[i].setAttribute('aria-pressed', d.id === now); tabs[i].classList.toggle('new', fresh.has(d.id));
      d.rooms.forEach(r => at(r).classList.toggle('elsewhere', d.id !== now));
    });
  };
  const go = (id, top) => {
    now = id; fresh.delete(id); store.set('district', id); show(); dispatchEvent(new Event('resize')); tabs[DISTRICTS.findIndex(d => d.id === id)].scrollIntoView({ block: 'nearest', inline: 'center' });
    // Changing district halfway down a long one would otherwise leave you at the bottom of a short one.
    if (top && bar.getBoundingClientRect().top <= 1) shelf.scrollIntoView({ block: 'start' });
  };
  new MutationObserver(show).observe(shelf, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  // Once you are looking at rooms, the puzzle lets go of the top of a phone screen.
  const browse = () => document.body.classList.toggle('browsing', shelf.getBoundingClientRect().top < innerHeight * 0.5);
  addEventListener('scroll', browse, { passive: true, capture: true }); addEventListener('resize', browse);
  show(); browse();
  return { goTo: room => { const i = districtOf(room); if (i < 0) return; go(DISTRICTS[i].id); const el = at(room); el.scrollIntoView({ block: 'center' }); el.classList.add('here'); setTimeout(() => el.classList.remove('here'), 2500); } };
}
