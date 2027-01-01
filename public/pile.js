// The Pile. Anything that used to float over everything else now waits its turn in a crooked stack.
export const label = (n, flat) => (flat ? `UNSQUASH THE PILE (${n})` : n > 3 ? `SQUASH THE PILE (${n}). PLEASE.` : `SQUASH THE PILE (${n})`);
export const overlaps = (a, b) => !!b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
// Where the puzzle is on screen, in the page's own direction, so that wandering things can avoid it.
export function rectOf(el) {
  const r = el.getBoundingClientRect(), flip = document.documentElement.classList.contains('left-handed');
  return { x: flip ? document.documentElement.clientWidth - r.right : r.left, y: r.top, w: r.width, h: r.height };
}
export const parlour = () => rectOf(document.getElementById('room'));
// How tall the stack may be before it would reach the puzzle. Too little room means it squashes itself.
export const headroom = (bottom, side, room) => (side.x < room.x + room.w && side.x + side.w > room.x && room.y < bottom ? bottom - Math.max(0, room.y + room.h) - 40 : Infinity);
export function setupPile() {
  const $ = id => document.getElementById(id), pile = $('pile'), stack = $('pile-stack'), button = $('squash');
  let choice = null, flat = false;   // choice: what the visitor asked for, if anything
  let was = null;
  // Keep clear of the puzzle, the telegrams people need to read, and the door to the quiet room.
  const room = () => Math.min(...[parlour(), rectOf(document.querySelector('.desk')), rectOf(document.querySelector('.quiet-pair'))].map(r => headroom(innerHeight - 120, rectOf(pile), r)));
  const show = () => {
    const n = [...stack.children].filter(c => !c.hidden).length;
    pile.hidden = !n; if (!n) return;   // it has to be on the page before it can be measured
    const space = room(), tight = space < 130;
    if (tight !== was) { was = tight; choice = null; }   // a new place on the page forgets the choice
    flat = choice ?? tight;
    stack.style.maxHeight = tight || space === Infinity ? '' : `min(36dvh, ${Math.floor(space)}px)`;
    pile.classList.toggle('squashed', flat); stack.inert = flat;
    const text = label(n, flat); if (button.textContent !== text) button.textContent = text;
    button.setAttribute('aria-expanded', String(!flat));
  };
  button.onclick = () => { choice = !flat; show(); };
  addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); setInterval(show, 1000);
  new MutationObserver(show).observe(stack, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
  show();
}
