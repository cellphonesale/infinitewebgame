// What counts as visiting a room: pressing something in it after being somewhere else. Holding Enter is still one visit.
export const NAMES = { casino: 'CASINO', repo: 'SOCK CASINO', arcade: 'ARCADE', ministry: 'SOCK MINISTRY', stairs: 'STAIRWELL', ducks: 'GRAVITY OFFICE', plaza: 'PLAZA', signin: 'SIGN-IN DEPT', alarm: 'ALARM CLOCK', warning: 'FINAL WARNING DESK', bazaar: 'BAZAAR', booth: 'STARING BOOTH', hole: 'HOLE', deposit: 'NIGHT DEPOSIT', meter: 'BURP ODOMETER', bulge: 'BULGING PICTURE', waitroom: 'WAITING ROOM', museum: 'HORSE MUSEUM', lostproperty: 'LOST PROPERTY', debate: 'COURTROOM', night: 'NIGHT SHIFT', ubend: 'U-BEND', utah: 'UTAH', station: 'TOILET CENTRAL', customs: 'CUSTOMS HOUSE' };
export const isVisit = (room, last) => room in NAMES && room !== last;
export const republic = name => `SOVEREIGN WOOL REPUBLIC OF ${name}`;
export const title = (original, seceded, bowl) => (bowl ? `Crouton (formerly ${seceded ?? original})` : seceded ?? original);
const watchers = [], headings = new Map(), left = new Map();
let bowl = false;
const draw = () => headings.forEach((h, room) => { const text = title(h.original, left.get(room), bowl); if (h.el.textContent !== text) h.el.textContent = text; });
export const onVisit = f => watchers.push(f);
export const secede = (room, on) => { if (on) left.set(room, republic(NAMES[room])); else left.delete(room); draw(); };
export const croutons = on => { bowl = on; draw(); };
export function setupVisits() {
  document.querySelectorAll('.shelf [data-room]').forEach(p => { const el = p.querySelector('h2'); if (p.dataset.room in NAMES && el) headings.set(p.dataset.room, { el, original: el.textContent }); });
  let last = null;
  addEventListener('click', e => {
    const room = e.target.closest?.('[data-room]')?.dataset.room;
    if (!isVisit(room, last)) return;
    const before = last; last = room; watchers.forEach(f => f(room, before));
  });
}
