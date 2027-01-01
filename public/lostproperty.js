// Policy 3946. Everything is in Row 19. Rows 1 to 18 are lost.
export const HELD = 3946;
export const ITEMS = ['Steve Crumbs’ left sock', 'one Flappy feather, damp', 'a burp, unclaimed', 'the other half of a door', 'a horse’s reading glasses', 'Row 7', 'a Tuesday, lightly used', 'somebody’s turn', 'the word for it', 'a spare corner', 'one soup, folded', 'the quiet part', 'a plaque about this hatch', 'your place in the queue', 'an umbrella for indoors', 'a smaller umbrella, pregnant', 'the clerk’s lunch', 'a very long receipt, asleep', 'Gerald’s alibi'];
export const readHeld = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= HELD ? n : HELD; };   // it never goes down
export const item = n => ITEMS[n % ITEMS.length];
export const brap = a => `BR${'A'.repeat(a)}P`;
// Three different BRAPs, one of them right.
export function claim(rnd = Math.random) {
  const first = 2 + Math.floor(rnd() * 5);
  return { options: [first, first + 1, first + 2], right: first + Math.floor(rnd() * 3) };
}
export const clerkAway = d => d.getDay() === 5 && d.getHours() % 12 === 2 && d.getMinutes() === 8;

export function setupLostProperty({ store, say, burp, now = () => new Date() }) {
  const $ = id => document.getElementById(id), hatch = $('hatch'), tag = $('item-tag');
  let n = readHeld(store.get('lost')), c = claim(), wanted = item(n);
  const count = () => { store.set('lost', n); $('held').textContent = `Row 19: ${n.toLocaleString('en')} items. Rows 1 to 18: lost.`; };
  const offer = () => {
    wanted = item(n); c = claim();
    $('lost-item').textContent = `On the counter: ${wanted}. When it was lost, it went ${brap(c.right)}.`;
    [...$('braps').children].forEach((b, i) => { b.textContent = brap(c.options[i]); });
  };
  const tell = text => { $('clerk').textContent = text; say(text); };
  const gone = () => { const away = clerkAway(now()); if (away) tell('The clerk is also in Row 19. Please wait for 2:09.'); return away; };
  [...$('braps').children].forEach((b, i) => { b.onclick = () => {
    if (gone()) return;
    n++; burp(c.options[i]);
    if (c.options[i] === c.right) { tag.hidden = true; tell(`Correct. Here is ${wanted}. It is lost again. It is in Row 19.`); }
    else { tag.hidden = false; tell('Wrong BRAP. You have been filed as item 3947. Please stay in Row 19.'); }
    count(); offer();
  }; });
  addEventListener('pointermove', e => { if (!tag.hidden) tag.style.transform = `translate(${Math.min(innerWidth - 104, e.clientX + 14)}px, ${Math.max(0, e.clientY - 44)}px)`; }, { passive: true });
  addEventListener('click', e => {
    if (hatch.hidden || e.target.closest?.('button, a, input, select, label, summary, dialog, canvas, .ministry, .nurse, .quiet-pair')) return;
    n++; count(); $('clerk').textContent = `You dropped something: ${item(n)}. It is in Row 19.`;
  });
  count(); offer(); $('clerk').textContent = 'Claim it by matching its BRAP. SIGN HERE.';
}
