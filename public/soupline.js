import { NAMES, onVisit } from './visits.js';
// 555-BURP Hotline. You remembered the soup. Please do not.
export const CODE = '2412', RING_S = 27, MOST = 12, EMPTY = 24;
export const full = () => ({ forgot: 0, soup: 0 });
export const press = (typed, key) => { const t = (typed + key).slice(-4); return { typed: t, done: t === CODE }; };
export const forget = s => ({ ...s, forgot: s.forgot + 1 });
export const miss = s => ({ ...s, soup: Math.min(MOST, s.soup + 1) });
export const certified = s => s.forgot >= EMPTY;
export function readSoup(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.forgot) && n(s.soup) && s.soup <= MOST) return { forgot: s.forgot, soup: s.soup }; } catch {} return full(); }
const BOWL = '<svg viewBox="0 0 30 24" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="2" stroke-linejoin="round"><path fill="#e8862e" d="M3 9q12-7 24 0z"/><path fill="#fff" d="M2 9h26q-2 13-13 13T2 9z"/></g><circle cx="11" cy="14" r="1.6"/><circle cx="19" cy="14" r="1.6"/></svg>';
export function setupSoupLine({ store, say, burp }) {
  const $ = id => document.getElementById(id), riders = Object.assign(document.createElement('div'), { className: 'sl-riders' });
  let s = readSoup(store.get('soupline')), typed = '', left = 0, room = null;
  const save = () => store.set('soupline', JSON.stringify(s));
  const show = text => {
    $('soupline').hidden = !left && !s.forgot && !s.soup; $('soupline').classList.toggle('sl-ringing', left > 0); $('sl-keys').hidden = !left;
    $('sl-says').textContent = text ?? (left ? `YOU REMEMBERED ${NAMES[room]}. Dial 2-4-1-2. ${left} s` : 'The line is quiet. Think of nothing.');
    $('sl-count').textContent = `${left ? `[${typed.padEnd(4, '_')}] ` : ''}Forgotten: ${s.forgot} of ${EMPTY}. Soup aboard: ${s.soup} of ${MOST}.`; $('sl-form').hidden = !certified(s);
    riders.innerHTML = BOWL.repeat(s.soup);
  };
  onVisit((now, before) => { if (s.soup) { document.querySelector(`.shelf [data-room="${now}"] > .ministry`)?.append(riders); show(); } if (before && !left) { room = before; left = RING_S; typed = ''; show(); } });
  $('sl-keys').onclick = e => {
    const key = e.target.closest('[data-key]')?.dataset.key; if (!key || !left) return;
    const r = press(typed, key); typed = r.typed; if (!r.done) return show();
    const was = certified(s); s = forget(s); left = 0; typed = ''; save(); burp(2); show(`${NAMES[room]} has been legally forgotten.`); if (certified(s) && !was) say('You are Certified Empty. Form 2412-B. Signed, a ladle.');
  };
  setInterval(() => { if (!left || document.hidden || document.querySelector('dialog[open]')) return; if (--left) return show(); s = miss(s); save(); show(`You missed it. A Soup Stowaway is riding to your next room.`); }, 1000);
  show();
}
