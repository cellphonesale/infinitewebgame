import { labelOf } from './ubend.js';
// FORM 1732. The sentence was never finished, so you finish it, and then it applies to you.
export const FIRST = 1732, FINE = 59, PINNED = 5;
export const VERBS = ['LICK', 'ADDRESS', 'PROMOTE', 'BUTTER', 'WAKE', 'INSURE', 'SMELL', 'OUTRANK', 'FORGIVE', 'LAMINATE'];
export const NOUNS = ['HORSE', 'CRUMB', 'SOCK', 'DOOR', 'PAGE', 'PILE', 'PLAQUE', 'ALARM', 'BOOTH', 'BURP', 'CHAIN', 'GRAVITY'];
export const order = o => `Standing Order ${o.no}: PLEASE DO NOT ${o.verb} THE ${o.noun}.`;
export function sign(s, verb, noun) { return { ...s, next: s.next + 1, orders: [...s.orders, { no: s.next, verb, noun }].slice(-PINNED) }; }
// Only orders still on the board are enforced, and only whole words count.
export const broken = (s, label) => s.orders.findLast(o => new RegExp(`(^|[^\\p{L}])${o.noun}S?($|[^\\p{L}])`, 'iu').test(label)) ?? null;
export const fresh = () => ({ next: FIRST, orders: [], offences: 0 });
export function readOrders(raw) {
  try { const s = JSON.parse(raw); if (Number.isSafeInteger(s.next) && s.next >= FIRST && Number.isSafeInteger(s.offences) && s.offences >= 0 && Array.isArray(s.orders) && s.orders.length <= PINNED && s.orders.every(o => Number.isInteger(o.no) && o.no >= FIRST && o.no < s.next && VERBS.includes(o.verb) && NOUNS.includes(o.noun))) return { next: s.next, orders: s.orders, offences: s.offences }; } catch {}
  return fresh();
}
export function setupReset({ store, say }) {
  const $ = id => document.getElementById(id);
  let s = readOrders(store.get('orders'));
  const fill = (el, words, the) => el.append(...words.map(w => Object.assign(document.createElement('option'), { value: w, textContent: the + w })));
  fill($('order-verb'), VERBS, ''); fill($('order-noun'), NOUNS, 'THE ');
  const save = () => store.set('orders', JSON.stringify(s));
  const show = () => {
    $('orders').replaceChildren(...[...s.orders].reverse().map(o => Object.assign(document.createElement('li'), { textContent: order(o) })));
    $('orders-mood').hidden = s.offences < 3;
  };
  $('order-sign').onclick = () => { s = sign(s, $('order-verb').value, $('order-noun').value); save(); show(); say(order(s.orders.at(-1))); };
  addEventListener('click', e => {
    const b = e.target.closest?.('button');
    if (!b || b.closest('#quiet, .quiet-pair, #lectern')) return;
    const o = broken(s, labelOf(b)); if (!o) return;
    s = { ...s, offences: s.offences + 1 }; save(); show();
    $('violation').hidden = false; $('violation').textContent = `VIOLATION of Order ${o.no}. You pressed THE ${o.noun}. Fine: ${FINE} crumbs, payable to the Horse Museum. Owed so far: ${(s.offences * FINE).toLocaleString('en')}.`;
    say($('violation').textContent);
  }, true);
  const open = () => { if (Number(store.get('arrivals')) > 0) $('lectern').hidden = false; };
  open(); setInterval(open, 2000); show();
}
