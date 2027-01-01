import { shared } from './hooks.js';
import { scrolled, scrollRoom } from './lefthand.js';
// The page has a digestive system. Everything you click goes in one end.
const INK = '#2a1f3d';
export const ORGANS = ['THE MOUTH', 'THE THROAT', 'THE STOMACH', 'THE SMALL INTESTINE', 'THE LARGE INTESTINE', 'THE EXIT'];
export const organAt = depth => ORGANS[Math.min(ORGANS.length - 1, Math.max(0, Math.floor(depth * ORGANS.length)))];
export const FULL = 150;
export const savedCount = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0; };

const BROWNS = ['#7a4a26', '#8f5a2c', '#65391c', '#a06a35', '#7d5530'];
export function drawDeposit(i) {
  const fill = BROWNS[i % BROWNS.length], mood = i % 4;
  const mouth = ['M26 47q6 6 12 0', 'M27 49h10', 'M27 50q5-5 10 0', 'M29 46a3 4 0 006 0 3 4 0 00-6 0'][mood];
  const corn = i % 3 ? '' : '<g fill="#f4c542" stroke-width="1"><circle cx="15" cy="51" r="3"/><circle cx="43" cy="35" r="2.6"/><circle cx="48" cy="52" r="2.8"/></g>';
  return `<svg viewBox="0 0 64 62" aria-hidden="true"><g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${fill}" d="M8 59C-2 57 2 42 12 43 7 34 14 28 21 29 17 20 27 17 33 12 36 9 35 5 33 2 42 5 46 13 42 19 50 20 51 27 47 30 56 31 57 39 52 43 63 43 65 57 55 59z"/>
    <path fill="none" stroke-opacity=".45" d="M14 43q18 6 37 0M22 29q12 5 24 1"/>${corn}
    <circle cx="25" cy="39" r="5" fill="#fff6e6"/><circle cx="39" cy="39" r="5" fill="#fff6e6"/><circle cx="26" cy="40" r="1.8" fill="${INK}"/><circle cx="38" cy="40" r="1.8" fill="${INK}"/><path fill="none" d="${mouth}"/></g></svg>`;
}

// The pile is a row of columns. A deposit rolls to the lowest spot near where it lands.
export function settle(heights, wanted, reach = 2) {
  let best = Math.min(heights.length - 1, Math.max(0, wanted));
  for (let c = Math.max(0, best - reach); c <= Math.min(heights.length - 1, wanted + reach); c++) if (heights[c] < heights[best]) best = c;
  return best;
}

const MUTTERS = ['hold on', 'I should not have eaten the header', 'that one had corn', 'urp', 'do NOT look at the wallpaper', 'who put a ham in here', 'I am 70% website', 'this is normal', 'something is coming. I can feel it', 'I had a button for lunch', 'please stop clicking my insides', 'my doctor is a duck', 'excuse me', 'is it hot in here or is it bile', 'I can taste your cursor', 'the font is repeating on me', 'I was a normal page once', 'do not tell the other tabs', 'LOL', 'XD', 'more', 'one more thing', 'I have been mined', 'hit me. no, the card', 'there is a turd with WINGS in here'];

export function setupGut({ store, say, flushPage, isSedated }) {
  const $ = id => document.getElementById(id), body = document.body;
  let heights = [], pile = [], made = savedCount(store.get('deposits')), flushes = savedCount(store.get('flushes')), mutterDeck = [];
  const WIDE = 38, TALL = 27;
  const columns = () => Math.max(4, Math.floor(innerWidth / WIDE));
  const tally = () => {
    $('deposits').textContent = `${made} deposits. ${flushes} ${flushes === 1 ? 'flush' : 'flushes'}.`;
    $('gut-gauge').textContent = pile.length >= FULL ? 'FULL' : `${Math.round(pile.length / FULL * 100)}% full`;
    body.classList.toggle('clogged', pile.length >= FULL);
  };
  const deposit = (x, y) => {
    made++; store.set('deposits', made);
    if (pile.length >= FULL) return tally();
    if (heights.length !== columns()) heights = Array.from({ length: columns() }, (_, i) => heights[i] || 0);
    const c = settle(heights, Math.floor(x / WIDE)), el = document.createElement('div'), bottom = heights[c]++ * TALL - 4;
    el.className = 'deposit'; el.innerHTML = drawDeposit(made);
    el.style.left = `${c * WIDE - 8 + (made * 7) % 9}px`; el.style.bottom = `${bottom}px`;
    el.style.setProperty('--tilt', `${(made * 37) % 31 - 15}deg`);
    body.append(el); pile.push(el);
    const fall = innerHeight - y - bottom - 40;
    el.animate([
      { transform: `translate(${x - c * WIDE - 20}px, ${-fall}px) rotate(-200deg) scale(.4)`, easing: 'cubic-bezier(.5, 0, .9, .6)' },
      { transform: 'scale(1.35, .6)', offset: 0.75 }, { transform: 'scale(.85, 1.2)', offset: 0.88 }, { transform: 'none' },
    ], { duration: 900 });
    tally();
  };
  const clear = () => {
    const going = pile; pile = []; heights = [];
    going.forEach((el, i) => {
      const b = el.getBoundingClientRect(), dx = innerWidth / 2 - b.x - 24, dy = innerHeight / 2 - b.y - 24;
      el.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.3 + 160}px, ${dy * 0.7}px) rotate(400deg)`, offset: 0.45 }, { transform: `translate(${dx - 60}px, ${dy + 50}px) rotate(900deg) scale(.5)`, offset: 0.75 }, { transform: `translate(${dx}px, ${dy}px) rotate(1500deg) scale(0)` }], { duration: 1700 + (i % 9) * 60, fill: 'forwards' });
      setTimeout(() => el.remove(), 2300);
    });
  };
  const flush = () => {
    if (body.classList.contains('episode-flush')) return;
    flushes++; store.set('flushes', flushes);
    clear(); tally();
    if (isSedated()) say('Flushed, politely.'); else flushPage();
  };
  $('flush').onclick = $('big-flush').onclick = flush;

  addEventListener('pointerdown', e => { if (!isSedated() && !e.target.closest?.('#flush, #big-flush, #sedate, #quiet, #quiet-door')) deposit(e.clientX, e.clientY); }, { passive: true });
  // It also does this on its own.
  setInterval(() => { if (!document.hidden && !isSedated() && !$('quiet').open && pile.length < FULL * 0.7 && !body.classList.contains('episode-flush')) deposit(Math.random() * innerWidth, innerHeight * 0.4); }, 4000);
  setInterval(() => {
    if (document.hidden || isSedated() || document.querySelector('dialog[open]')) return;
    if (!mutterDeck.length) mutterDeck = [...MUTTERS].sort(() => Math.random() - 0.5);
    const m = $('mutter');
    m.textContent = mutterDeck.pop();
    m.style.left = `${4 + Math.random() * 52}vw`; m.style.top = `${10 + Math.random() * 62}vh`; m.style.setProperty('--tilt', `${Math.random() * 24 - 12}deg`);
    m.hidden = false;
    setTimeout(() => { m.hidden = true; }, 3200);
  }, 9500);

  const depth = () => scrolled() / scrollRoom();
  const where = () => { const text = `YOU ARE IN ${organAt(depth())}`; if ($('organ').textContent !== text) $('organ').textContent = text; };
  addEventListener('scroll', where, { passive: true }); addEventListener('resize', where);
  // It counts by itself every few seconds, so another tab follows the count instead of loading again for it.
  shared('deposits', v => { made = savedCount(v); tally(); }); shared('flushes', v => { flushes = savedCount(v); tally(); });
  where(); tally();
  return { depth, deposit, hide: () => { pile.forEach(el => el.remove()); pile = []; heights = []; $('mutter').hidden = true; tally(); } };
}
