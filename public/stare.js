// The Staring Booth. You owe 3172 stares. Nobody remembers borrowing them.
export const OPENING_DEBT = 3172, DUE_MS = 3172, LENT_MS = 5000;
// debt above zero is yours; below zero the eye owes you. It is never settled, so it is never zero.
export function readDebt(raw) {
  let d;
  try { d = JSON.parse(raw); } catch { /* blinked */ }
  return { debt: Number.isSafeInteger(d?.debt) && d.debt !== 0 ? d.debt : OPENING_DEBT, ious: Number.isSafeInteger(d?.ious) && d.ious > 0 ? d.ious : 0 };
}
export function release(book, ms) {
  if (ms > LENT_MS) { book.ious++; return 'lent'; }
  if (ms < DUE_MS) { book.debt += 2; if (book.debt === 0) book.debt = 1; return 'late'; }
  if (--book.debt === 0) { book.debt = -1; return 'settled'; }
  return 'repaid';
}

export function setupStare({ store, say }) {
  const $ = id => document.getElementById(id), button = $('repay'), booth = $('booth');
  let book = readDebt(store.get('stares')), since = 0, tick;
  const show = text => {
    $('stare-debt').textContent = book.debt > 0 ? `Stares owed: ${book.debt}` : `The eye owes YOU: ${-book.debt}`;
    $('iou').hidden = !book.ious;
    $('iou').textContent = `I.O.U. ${book.ious} ${book.ious === 1 ? 'stare' : 'stares'}. Friday, 1:50 AM.`;
    $('stare-says').textContent = text;
  };
  const begin = () => {
    if (since) return;
    since = performance.now();
    booth.classList.remove('shut'); booth.classList.add('staring');
    tick = setInterval(() => {
      const ms = performance.now() - since;
      booth.classList.toggle('sweating', ms > LENT_MS);
      $('stare-says').textContent = `${(ms / 1000).toFixed(1)} seconds. ${ms < DUE_MS ? 'Do not blink.' : ms <= LENT_MS ? 'NOW. LET GO.' : 'This is too much. It is sweating.'}`;
    }, 50);
  };
  const end = counts => {
    if (!since) return;
    const ms = performance.now() - since;
    since = 0; clearInterval(tick);
    booth.classList.remove('staring', 'sweating');
    if (!counts) return show('The stare was interrupted. The bailiffs will overlook it.');
    book = readDebt(store.get('stares') ?? JSON.stringify(book));
    const result = release(book, ms);
    store.set('stares', JSON.stringify(book));
    if (result === 'settled') { booth.classList.add('shut'); setTimeout(() => booth.classList.remove('shut'), 1800); }
    show({ repaid: 'One stare repaid. The bailiffs nodded, which is all they can do.', late: 'LATE BLINK. Two stares have been added.', lent: 'You have LENT a stare. The eye has signed for it.', settled: 'PAID IN FULL. The eye has closed. The eye has opened. It owes YOU.' }[result]);
    say($('stare-says').textContent);
  };
  button.addEventListener('pointerdown', e => { if (!e.button) { button.setPointerCapture?.(e.pointerId); begin(); } });
  button.addEventListener('pointerup', () => end(true));
  button.addEventListener('pointercancel', () => end(false));
  button.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) begin(); } });
  button.addEventListener('keyup', e => { if (e.key === ' ') end(true); });
  button.addEventListener('blur', () => end(false));
  button.addEventListener('contextmenu', e => e.preventDefault());   // a long press is the whole point
  document.addEventListener('visibilitychange', () => { if (document.hidden) end(false); });
  show('Hold for 3.172 seconds, then let go. Mouse, finger or spacebar.');
}
