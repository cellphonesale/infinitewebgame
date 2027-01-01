// Statute 2379. A mouse is asleep. It ages one year for every 2379 pixels yours has to walk.
export const YEAR = 2379, RETIRES = 65, BELLY = 5;
const LOOT = { casino: 'a warm chip', repo: 'a sock', arcade: 'one damp feather', ministry: 'a HOOF', stairs: 'a stair', ducks: 'a feather (falling)', plaza: 'a lanyard', signin: 'a signature', alarm: 'the number 18', warning: 'half a sock', bazaar: 'a wobble', booth: 'an eyelash', hole: 'a crumb', deposit: 'a deposit slip', meter: 'a loose 19', bulge: 'a soggy letter', waitroom: 'ticket 3290', museum: 'a visitor’s hat', lostproperty: 'Row 19', debate: 'a gavel', night: 'a payslip', ubend: 'a wet word', utah: 'an ear cushion', station: 'a tiny timetable', customs: 'half a ham' };
export const loot = room => LOOT[room] ?? 'a crumb';
export const roman = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
export const name = n => (n > 1 ? `Gerald ${roman(n)}` : 'Gerald');
// Walking can be worth several years at once, and can outlive more than one mouse.
export function walk(m, px) {
  let { n, age, belly } = m, far = m.far + px, retired = null;
  while (far >= YEAR) { far -= YEAR; if (++age >= RETIRES) { retired = n; n++; age = 0; belly = []; } }
  return { mouse: { n, age, far, belly }, retired };
}
export const pocket = (m, room) => ({ ...m, belly: [...m.belly, loot(room)].slice(-BELLY) });
export function readMouse(raw) {
  try { const m = JSON.parse(raw); if (Number.isInteger(m.n) && m.n >= 1 && m.n < 1000 && Number.isInteger(m.age) && m.age >= 0 && m.age < RETIRES && Array.isArray(m.belly) && m.belly.every(b => typeof b === 'string' && b.length < 40)) return { n: m.n, age: m.age, far: 0, belly: m.belly.slice(-BELLY) }; } catch {}
  return { n: 1, age: 0, far: 0, belly: [] };
}
export function setupResting({ store, say }) {
  const $ = id => document.getElementById(id);
  let m = readMouse(store.get('mouse')), at = null, room = null, solemn = 0;
  const show = text => {
    if (text) solemn = Date.now() + 12000; else if (Date.now() < solemn) return;   // give people time to read the warning
    $('dozer').hidden = !(m.age || m.belly.length || m.n > 1);
    $('dozer-says').textContent = text ?? `${name(m.n)}, aged ${m.age}. Only resting. On its belly: ${m.belly.join(', ') || 'nothing yet'}.`;
  };
  const save = () => store.set('mouse', JSON.stringify({ n: m.n, age: m.age, belly: m.belly }));
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || $('quiet').open) { at = null; return; }
    const was = at; at = { x: e.clientX, y: e.clientY };
    if (!was) return;
    const before = m.age + m.n * 100, r = walk(m, Math.hypot(at.x - was.x, at.y - was.y)); m = r.mouse;
    if (m.age + m.n * 100 === before) return;
    save();
    if (r.retired) { const text = `FINAL WARNING. ${name(r.retired)} rested for ${RETIRES} years and nobody asked how it was. Steve Crumbs has been told. ${name(m.n)} has clocked in.`; show(text); say(text); } else show();
  }, { passive: true });
  addEventListener('click', e => {
    const next = e.target.closest?.('[data-room]')?.dataset.room;
    if (!next || next === 'quiet') return;
    if (room && next !== room) { m = pocket(m, room); save(); show(); }
    room = next;
  });
  show();
}
