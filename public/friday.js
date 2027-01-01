// In the corner it is legally always Friday, 1:51 AM.
export const RING_MS = 118000, FIRST_COMPLAINT = 3633;
export const GROUNDS = ['You left at an angle.', 'You did not say goodbye to the floor.', 'You took the warm air with you.', 'You looked relieved.', 'You have been describing me to other rooms.', 'You closed me like a fridge.', 'You left a shape where you were standing.', 'You never asked about my ceiling.'];
export function readCorner(raw) {
  let c;
  try { c = JSON.parse(raw); } catch { /* complaint about the paperwork */ }
  const ok = Number.isSafeInteger(c?.next) && c.next >= FIRST_COMPLAINT;
  const list = Array.isArray(c?.list) ? c.list.filter(x => Number.isSafeInteger(x?.no) && typeof x.text === 'string') : [];
  return { next: ok ? c.next : FIRST_COMPLAINT, sorry: Number.isSafeInteger(c?.sorry) && c.sorry > 0 ? c.sorry : 0, list: ok ? list.slice(-5) : [] };
}
export function ring(corner, room) {
  const no = corner.next++;
  corner.list = [...corner.list, { no, text: `${room}: ${GROUNDS[(no - FIRST_COMPLAINT) % GROUNDS.length]}`, forgiven: false }].slice(-5);
}
// Forgives the newest open complaint. Every 7th apology is too much for the clock.
export function apologise(corner) {
  const open = corner.list.findLast(c => !c.forgiven);
  if (!open) return null;
  open.forgiven = true;
  return ++corner.sorry % 7 === 0 ? 'panic' : 'forgiven';
}

export function setupFriday({ store, organ }) {
  const $ = id => document.getElementById(id);
  let corner = readCorner(store.get('corner')), here = organ(), left = 'THE PARLOUR', next = performance.now() + RING_MS, calm;
  const save = () => store.set('corner', JSON.stringify(corner));
  const show = () => {
    $('complaints').replaceChildren(...[...corner.list].reverse().map(c => {
      const li = document.createElement('li');
      li.textContent = `No. ${c.no}. ${c.text}${c.forgiven ? ' FORGIVEN (BARELY)' : ''}`;
      li.classList.toggle('forgiven', c.forgiven);
      return li;
    }));
    $('room-sorry').disabled = corner.list.every(c => c.forgiven);
    $('complaint-count').textContent = corner.list.filter(c => !c.forgiven).length || '';
  };
  $('room-sorry').onclick = () => {
    if (apologise(corner) === 'panic') {
      $('corner-time').textContent = '1:52'; $('friday').classList.add('panic');
      clearTimeout(calm);
      calm = setTimeout(() => { $('corner-time').textContent = '1:51'; $('friday').classList.remove('panic'); }, 2500);
    }
    save(); show();
  };
  setInterval(() => {
    if (document.hidden || $('quiet').open) return;
    const now = organ();
    if (now !== here) { left = here; here = now; }
    if (performance.now() < next) return;
    next = performance.now() + RING_MS;
    ring(corner, left); save(); show();
    $('friday').classList.add('rung'); setTimeout(() => $('friday').classList.remove('rung'), 2000);
  }, 500);
  show();
  return { reset: () => { corner = readCorner(null); save(); show(); } };
}
