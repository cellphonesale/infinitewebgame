// Left-handed mode. It mirrors the entire page, including the words. It does not help left-handed people.
// While mirrored, the body scrolls instead of the window, which is what keeps the fixed things in place.
import { overlaps, parlour } from './pile.js';
export const scrolled = () => scrollY + document.body.scrollTop;
export const scrollRoom = () => Math.max(1, document.documentElement.scrollHeight - innerHeight, document.body.scrollHeight - innerHeight);
const PRAISE = ['LEFT-HANDED MODE', 'Are you left-handed?', 'Your left hand called', 'For lefties (untested)', 'TRY THE OTHER HAND'];
const REGRET = ['RIGHT-HANDED MODE', 'Give me my hands back', 'This has not helped', 'I was never left-handed', 'PUT IT BACK'];
export const offer = (on, n) => (on ? REGRET : PRAISE)[n % PRAISE.length];
// Somewhere on screen, but never under the pointer, so nobody presses it by accident.
export function spot(w, h, size, pointer, rnd = Math.random, avoid = null) {
  let p;
  for (let i = 0; i < 400; i++) {
    p = { x: 8 + rnd() * Math.max(0, w - size.w - 16), y: 8 + rnd() * Math.max(0, h - size.h - 90) };
    const dx = Math.max(p.x - pointer.x, 0, pointer.x - p.x - size.w), dy = Math.max(p.y - pointer.y, 0, pointer.y - p.y - size.h);
    if (Math.hypot(dx, dy) > 70 && !overlaps({ ...p, ...size }, avoid)) break;
  }
  return p;
}
export const wantsH = e => (e.key === 'h' || e.key === 'H') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target?.closest?.('textarea, select, [contenteditable], input:not([type=checkbox]):not([type=radio])');

export function setupLeftHand({ say }) {
  const $ = id => document.getElementById(id), root = document.documentElement, button = $('left-hand');
  let on = false, n = 0, pointer = { x: -999, y: -999 }, timer;
  const appear = () => {
    clearTimeout(timer);
    button.textContent = offer(on, n++); button.hidden = false;
    const at = spot(innerWidth, innerHeight, { w: button.offsetWidth, h: button.offsetHeight }, { x: on ? innerWidth - pointer.x : pointer.x, y: pointer.y }, Math.random, parlour());
    button.style.left = `${at.x}px`; button.style.top = `${at.y}px`;
    // Once it is on, the way back never leaves the screen. It only moves.
    timer = setTimeout(on ? appear : vanish, 9000);
  };
  const vanish = () => { button.hidden = true; timer = setTimeout(appear, 15000 + Math.random() * 25000); };
  const toggle = () => {
    if ($('quiet').open) return;
    const y = scrolled();
    on = !on; root.classList.toggle('left-handed', on);
    if (on) document.body.scrollTop = y; else { document.body.scrollTop = 0; scrollTo({ top: y, behavior: 'instant' }); }
    dispatchEvent(new Event('scroll')); dispatchEvent(new Event('resize'));
    say(on ? 'Left-handed mode is on. The whole page is backwards. Press H to undo it.' : 'Left-handed mode is off.');
    if (on) appear(); else { clearTimeout(timer); vanish(); }
  };
  document.body.addEventListener('scroll', () => dispatchEvent(new Event('scroll')), { passive: true });
  addEventListener('pointermove', e => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('keydown', e => { if (wantsH(e)) toggle(); });
  button.onclick = toggle;
  timer = setTimeout(appear, 8000);
}
