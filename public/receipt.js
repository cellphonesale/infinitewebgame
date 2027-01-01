// Policy 1243. The receipt is alive, hungry and deductible. Drawn at a scale of 1:4 so the game stays visible.
export const START_CM = 12, MEALS = 12, EVERY = 43;
export const readReceipt = raw => { const n = Number(raw); return raw != null && raw !== '' && Number.isInteger(n) && n >= 0 && n < MEALS ? n : null; };   // null: not printed yet
export const lengthCm = fed => START_CM + fed;
export const feed = fed => (fed + 1 >= MEALS ? { fed: 0, filed: true } : { fed: fed + 1, filed: false });
export function nearest(boxes, p) {
  let best = -1, least = Infinity;
  boxes.forEach((b, i) => {
    const d = Math.hypot(Math.max(b.left - p.x, 0, p.x - b.right), Math.max(b.top - p.y, 0, p.y - b.bottom));
    if (d < least) { least = d; best = i; }
  });
  return best;
}

export function setupReceipt({ store, say, burp }) {
  const $ = id => document.getElementById(id), pet = $('paper-pet'), sticker = $('feed-me');
  let fed = readReceipt(store.get('receipt')), at = { x: innerWidth * 0.5, y: innerHeight * 0.5 }, seconds = 0, target = null, stuck = 0;
  const show = text => {
    pet.hidden = fed === null;
    if (fed === null) return;
    // No cursor to follow on a phone, so it joins the Pile.
    if (matchMedia('(max-width: 760px)').matches && pet.parentElement !== $('pile-stack')) $('pile-stack').append(pet);
    pet.style.height = `${lengthCm(fed) / 4}cm`;
    $('receipt-size').textContent = `${lengthCm(fed)} cm`;
    if (text) $('receipt-says').textContent = text;
  };
  const follow = () => { pet.style.transform = `translate(${Math.min(innerWidth - 96, at.x + 26)}px, ${Math.max(4, Math.min(innerHeight - pet.offsetHeight - 70, at.y + 20))}px)`; };
  const peel = () => { target = null; sticker.hidden = true; };
  const place = () => {
    if (!target) return;
    const r = target.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return peel();
    Object.assign(sticker.style, { minWidth: `${Math.min(r.width, 220)}px`, minHeight: `${Math.min(r.height, 120)}px` });
    // Look at where the sticker landed and shift it by the difference. This works even when the page is mirrored.
    const s = sticker.getBoundingClientRect(), way = document.documentElement.classList.contains('left-handed') ? -1 : 1;
    sticker.style.left = `${(parseFloat(sticker.style.left) || 0) + way * (r.left + r.width / 2 - s.left - s.width / 2)}px`;
    sticker.style.top = `${(parseFloat(sticker.style.top) || 0) + r.top + r.height / 2 - s.top - s.height / 2}px`;
  };
  const print = () => { if (fed === null) { fed = 0; store.set('receipt', 0); seconds = 0; show('I am a receipt. I am alive.'); follow(); say('The Sock Casino printed a receipt, and it is alive.'); } };
  for (const e of ['pointermove', 'pointerdown']) addEventListener(e, ev => { at = { x: ev.clientX, y: ev.clientY }; if (fed !== null) follow(); }, { passive: true });
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
  $('pay-sock').addEventListener('click', print); $('loan').addEventListener('click', print);
  // The quiet room's door and the calming controls are never covered.
  const allowed = b => !b.disabled && !b.closest('dialog, .tal-halves, .nurse, .quiet-pair, .tannoy') && b !== sticker;
  setInterval(() => {
    if (fed === null || document.hidden || document.body.classList.contains('sedated') || document.querySelector('dialog[open]')) return peel();
    if (target) { if (++stuck > 12) { peel(); show('It fell off. I am still hungry.'); } else place(); return; }
    if (++seconds < EVERY) return;
    seconds = 0;
    const found = [...document.querySelectorAll('button')].filter(allowed).map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth);
    const i = nearest(found.map(f => f[1]), at);
    if (i < 0) return;
    target = found[i][0]; stuck = 0; sticker.hidden = false; place(); show('FEED ME.');
  }, 1000);
  sticker.onclick = () => {
    peel(); const r = feed(fed); fed = r.fed; store.set('receipt', fed); burp(r.filed ? 7 : 3);
    $('rejected').hidden = !r.filed;
    show(r.filed ? 'I claimed 3,290 burps as dependants. Steve Crumbs rejected it. *sob*' : 'Delicious. Deductible.');
    say(r.filed ? 'Tax return rejected. One more thing.' : `Fed. The receipt is ${lengthCm(fed)} centimetres long.`);
    if (r.filed) setTimeout(() => { $('rejected').hidden = true; }, 6000);
  };
  show('I am still hungry.'); if (fed !== null) follow();
}
