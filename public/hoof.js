// Horse Museum Policy 2687: a button that appears under a mouse that has not moved is a Resting Hoof.
// The museum only watches. It never presses, blocks or moves anything.
export const FIRST_EXHIBIT = 2688;
export const readMuseum = raw => {
  let m;
  try { m = JSON.parse(raw); } catch { /* eaten by an exhibit */ }
  return {
    total: Number.isSafeInteger(m?.total) && m.total > 0 ? m.total : 0,
    shelf: Array.isArray(m?.shelf) ? m.shelf.filter(s => typeof s === 'string').slice(-5) : [],
  };
};
export const isCuratorTime = d => d.getDay() === 5 && d.getHours() === 1 && d.getMinutes() === 47;
export function collect(museum, label, now = new Date()) {
  const signed = isCuratorTime(now) ? ' Signed, the night curator, who is also the hoof.' : '';
  const card = `Exhibit ${FIRST_EXHIBIT + museum.total}: Hoof, resting on '${label}'. Did not mean it.${signed}`;
  museum.total++;
  museum.shelf = [...museum.shelf, card].slice(-5);
  return { card, full: museum.total === 5 };
}
// Feed this the button under the pointer, and whether the pointer or page moved since last time.
export function hoofWatcher() {
  let last = null, resting = false;
  return (button, moved) => {
    let event = null;
    if (moved && resting) { resting = false; event = 'withdrawn'; }
    else if (!moved && button && button !== last && !resting) { resting = true; event = 'hoof'; }
    last = button;
    return event;
  };
}

export function setupHoof({ store }) {
  const $ = id => document.getElementById(id), watch = hoofWatcher();
  let x = -1, y = -1, moved = true, ends;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { x = -1; return; }
    if (e.clientX !== x || e.clientY !== y) { x = e.clientX; y = e.clientY; moved = true; }
  }, { passive: true });
  addEventListener('scroll', () => { moved = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { x = -1; });
  const show = (head, shelf = []) => {
    $('hoof-head').textContent = head;
    $('hoof-shelf').replaceChildren(...shelf.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('hoof').hidden = false;
    clearTimeout(ends); ends = setTimeout(() => { $('hoof').hidden = true; }, 6000);
  };
  setInterval(() => {
    if (document.hidden || $('quiet').open) { moved = true; return; }
    const button = x < 0 ? null : document.elementFromPoint(x, y)?.closest('button:not(#friday *)') ?? null;
    const event = watch(button, moved || x < 0);
    moved = false;
    if (event === 'hoof') {
      const museum = readMuseum(store.get('hoofs'));
      const label = (button.getAttribute('aria-label') || button.innerText || 'something').replace(/\s+/g, ' ').trim().slice(0, 48);
      const { card, full } = collect(museum, label);
      store.set('hoofs', JSON.stringify(museum));
      show(full ? `${card} WING FULL. One (1) horse may now be suspected.` : card, museum.shelf.slice(0, -1).reverse());
    } else if (event === 'withdrawn' && !$('hoof').hidden) show('Hoof withdrawn. The museum is devastated.');
  }, 120);
}
