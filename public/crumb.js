import { send } from './hooks.js';
import { pick } from './endless.js';
// Policy 202. A crumb fell out of the keynote. It takes 59 presses, and then there are two.
export const SPLIT = 59, LARGE = 2367, SEATS = 8;
export const BOASTS = ['I AM MOSTLY TOAST', 'I HAVE RETAINED COUNSEL', 'MY COUNSEL IS ALSO TOAST', 'I INVENTED THE FLOOR', 'PLEASE HOLD MY CALLS. AND MY BUTTER', 'I WAS THINNER BEFORE YOU WERE BORN', 'I HAVE ONE MORE THING. IT IS ME', 'THE TURTLENECK IS LOAD-BEARING', 'I HAVE ACQUIRED THE TOASTER', 'THE TOASTER HAS RESIGNED', 'I AM THE BOARD NOW'];
export const boast = n => (n && n % 5 === 0 ? BOASTS[n / 5 - 1] ?? null : null);
// What a crumb says when it is not boasting. Never the same thing twice running.
const MUTTER = ['Ow. My collar.', 'That was my good side.', 'One more press and I call the toaster.', 'I felt that in my butter.', 'Is this a product demo?', 'You press like a pigeon.', 'I was about to announce something.'];
export const mutter = n => MUTTER[n % MUTTER.length];
export const fresh = () => ({ seats: [0], over: 0 });
export const atLarge = s => s.seats.length + s.over;
export function addCrumb(s) {
  if (atLarge(s) >= LARGE) return s;
  return s.seats.length < SEATS ? { seats: [...s.seats, 0], over: s.over } : { seats: s.seats, over: s.over + 1 };
}
export function press(s, i) {
  const seats = s.seats.slice(), split = ++seats[i] >= SPLIT;
  if (split) seats[i] = 0;
  const next = { seats, over: s.over };
  return { state: split ? addCrumb(next) : next, split, says: split ? null : boast(seats[i]) };
}
export function readCrumbs(raw) {
  try {
    const s = JSON.parse(raw), whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
    if (Array.isArray(s.seats) && s.seats.length >= 1 && s.seats.length <= SEATS && s.seats.every(n => whole(n, SPLIT - 1)) && whole(s.over, LARGE - SEATS) && (s.over === 0 || s.seats.length === SEATS)) return { seats: s.seats, over: s.over };
  } catch {}
  return fresh();
}
const ART = '<svg viewBox="0 0 60 66" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round"><path fill="#1b1b22" stroke="#777" d="M12 64q0-20 18-20t18 20zM21 46v-8h18v8z"/><path fill="#d99a52" d="M14 26q-4-14 9-18 14-7 22 3 8 8 1 18-8 11-21 8-9-1-11-11z"/><circle cx="25" cy="22" r="5" fill="#fff6e6"/><circle cx="37" cy="22" r="5" fill="#fff6e6"/><path fill="none" d="M26 32q4 2 8 0"/></g></svg>';

export function setupCrumb({ store, say, burp, company, office }) {
  const $ = id => document.getElementById(id), row = $('crumb-row');
  let s = readCrumbs(store.get('crumbs'));
  const save = () => store.set('crumbs', JSON.stringify(s));
  const show = text => {
    while (row.children.length < s.seats.length) {
      const i = row.children.length, b = document.createElement('button');
      b.type = 'button'; b.className = 'crumb'; b.innerHTML = `${ART}<span></span>`;
      b.onclick = () => {
        const r = press(s, i); s = r.state; save();
        if (r.split) { burp(8); office.earn(1n, 'THE CRUMBS → YOU: for the birth of one (1) crumb. 1 Raland.'); } company.gift(r.split ? 60 : 1);
        show(r.split ? 'BURRRP. It has split. There are two, and each one wants 59.' : `The crumb: “${r.says ?? mutter(s.seats[i])}”`);
        if (r.split || r.says) say($('crumb-says').textContent);
        send('crumb');
      };
      row.append(b);
    }
    s.seats.forEach((n, i) => { row.children[i].lastChild.textContent = `${n} of ${SPLIT}`; row.children[i].setAttribute('aria-label', `Press crumb ${i + 1}, ${n} of ${SPLIT}`); });
    $('crumb-sign').textContent = `CRUMBS AT LARGE: ${atLarge(s)} OF ${LARGE}`;
    $('crumb-over').textContent = s.over ? `Crumb overflow: ${s.over}` : '';
    if (text) $('crumb-says').textContent = text;
  };
  show('It fell out of the keynote. It is wearing the turtleneck. It is waiting.');
  addEventListener('scatter', () => { for (let i = 0; i < 3; i++) s = addCrumb(s); save(); show('Three crumbs fell off a wedding cake. They are wearing tiny ties.'); });
  // The madder the page gets, the more of them: one extra for every third visitor.
  return { arrive: visitors => { if (visitors % 3 === 0) { s = addCrumb(s); save(); show('Another crumb has walked in. It says it was invited.'); } } };
}
