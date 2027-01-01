// Policy 1243. The receipt is alive, hungry and deductible. Drawn at a scale of 1:4 so the game stays visible.
export const START_CM = 12, MEALS = 12, EVERY = 43, PATIENCE = 30;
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

// Two hungry things stick signs on buttons. Neither may cover these: choices you have to see, the tabs, and the quiet room.
export const NEVER = '.sp-hook button, .copies, .quiet-pair, .tally-pair, .ring, .wait-row, #districts, .atlas, .nurse, .town, .doors, .wire-bar, .tabview, .tabbar, dialog';
// Buttons that bet, pay, spend or cost you something. A joke on one of these could make somebody do it by accident, so neither hungry thing signs them.
export const SPENDS = '#bet-final, #bet-not, #pay-sock, #np-lump, #b362, #b362-pay, #print, #print-all, #settle, #bath-hold, #pay, .tal-half, .tal-burn';
// True when the sign would touch something it must never cover.
export const blocked = (r, others) => others.some(o => r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom);

export function setupReceipt({ store, say, burp }) {
  const $ = id => document.getElementById(id), pet = $('paper-pet'), sticker = $('feed-me');
  let fed = readReceipt(store.get('receipt')), at = { x: innerWidth * 0.5, y: innerHeight * 0.5 }, seconds = 0, target = null, stuck = 0, room = null;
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
    if (!target.isConnected || target.disabled || !r.width || r.bottom < 0 || r.top > innerHeight) return peel();
    Object.assign(sticker.style, { minWidth: `${Math.min(r.width, 220)}px`, minHeight: `${Math.min(r.height, 120)}px` });
    // Look at where the sticker landed and shift it by the difference. This works even when the page is mirrored.
    const s = sticker.getBoundingClientRect(), way = document.documentElement.classList.contains('left-handed') ? -1 : 1;
    sticker.style.left = `${(parseFloat(sticker.style.left) || 0) + way * (r.left + r.width / 2 - s.left - s.width / 2)}px`;
    sticker.style.top = `${(parseFloat(sticker.style.top) || 0) + r.top + r.height / 2 - s.top - s.height / 2}px`;
    if (blocked(sticker.getBoundingClientRect(), [...document.querySelectorAll('#districts, .nurse, .quiet-pair, .tal-halves')].map(e => e.getBoundingClientRect()))) peel();
  };
  // Only the buttons of a room. Never the district tabs, a close button, the puzzle, or a choice you have to see.
  const stick = b => { if (document.querySelector('.tagged')) return false; target = b; stuck = 0; sticker.hidden = false; place(); return target !== null; };
  const seen = r => r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  const resting = () => fed === null || document.hidden || document.body.classList.contains('sedated') || document.querySelector('dialog[open]');
  const print = () => { if (fed === null) { fed = 0; store.set('receipt', 0); seconds = 0; show('I am a receipt. I am alive.'); follow(); say('The Sock Casino printed a receipt, and it is alive.'); } };
  for (const e of ['pointermove', 'pointerdown']) addEventListener(e, ev => { at = { x: ev.clientX, y: ev.clientY }; if (fed !== null) follow(); }, { passive: true });
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
  $('pay-sock').addEventListener('click', print); $('loan').addEventListener('click', print);
  const allowed = b => !b.disabled && b.closest('.shelf > .pair') && !b.closest(NEVER) && !b.matches(SPENDS) && !b.classList.contains('tagged');
  // When it is hungry it waits for you to walk into another room, and gets there first. A room with no button leaves it hungry.
  addEventListener('click', e => {
    const to = e.target.closest?.('.shelf > [data-room]'), pressed = e.target.closest?.('button'); if (!to || to.dataset.room === room || e.target === sticker) return;
    room = to.dataset.room; peel(); if (seconds < EVERY || resting()) return;
    const all = [...to.querySelectorAll('button')].filter(b => allowed(b) && seen(b.getBoundingClientRect())); all.sort((a, b) => (a === pressed) - (b === pressed));
    if (all.some(stick)) { seconds = 0; show('I got here first. FEED ME.'); }
  });
  addEventListener('districtchange', peel);
  setInterval(() => {
    if (resting()) return peel();
    if (target) { if (++stuck > 12) { peel(); show('It fell off. I am still hungry.'); } else place(); return; }
    if (++seconds < EVERY + PATIENCE) return;
    seconds = 0;
    const found = [...document.querySelectorAll('button')].filter(allowed).map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => seen(r));
    const i = nearest(found.map(f => f[1]), at);
    if (i < 0) return;
    if (stick(found[i][0])) show('FEED ME.');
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
