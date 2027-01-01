import { NAMES, onVisit } from './visits.js';
// Night Shift Bread Act. Every room is bread if you visit it enough.
export const BURNT = 5, FIRST = 3342, SHOWN = 8;
export const SHADES = ['BREAD', 'WARM BREAD', 'TOAST', 'VERY TOAST', 'I AM CRUNCH.'];
export function toast(s, room) {
  const { [room]: n = 0, ...rest } = s.slices, shade = Math.min(BURNT, n + 1);
  return { slices: { ...rest, [room]: shade }, filed: shade === BURNT && !s.filed.includes(room) ? [...s.filed, room] : s.filed };
}
export const complaint = (s, room) => (s.filed.includes(room) ? FIRST + s.filed.indexOf(room) : null);
export function readToast(raw) {
  try {
    const s = JSON.parse(raw), ok = r => typeof r === 'string' && Object.hasOwn(NAMES, r);
    if (s.slices && typeof s.slices === 'object' && !Array.isArray(s.slices) && Object.entries(s.slices).every(([r, n]) => ok(r) && Number.isInteger(n) && n > 0 && n <= BURNT) && Array.isArray(s.filed) && s.filed.every(ok) && new Set(s.filed).size === s.filed.length && Object.keys(s.slices).every(r => (s.slices[r] === BURNT) === s.filed.includes(r)) && s.filed.every(r => r in s.slices)) return { slices: s.slices, filed: s.filed };
  } catch {}
  return { slices: {}, filed: [] };
}
export function setupToaster({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), rack = $('slices');
  let s = readToast(store.get('toast')), landing;
  const show = () => {
    const all = Object.entries(s.slices);
    rack.replaceChildren(...all.slice(-SHOWN).map(([room, n]) => {
      const el = document.createElement('div'), no = complaint(s, room); el.className = 'slice'; el.dataset.shade = n;
      el.append(Object.assign(document.createElement('b'), { textContent: NAMES[room] }), Object.assign(document.createElement('span'), { textContent: no ? `“${SHADES[4]}” Complaint ${no}` : SHADES[n - 1] })); return el;
    }));
    $('toast-says').textContent = all.length ? `Slices: ${all.length}. Complaints filed: ${s.filed.length}.` : 'Empty. Visit a room and it becomes bread.';
  };
  onVisit(room => { const was = s.filed.length; s = toast(s, room); store.set('toast', JSON.stringify(s)); show(); if (s.filed.length > was) say(`${NAMES[room]} has complained to the Night Shift Complaint Office. I am crunch.`); return `Toast shade ${s.slices[room]} of ${BURNT}.`; });
  $('pop').onclick = () => {
    const any = rack.childElementCount; burp(4); clearTimeout(landing);
    $('toast-says').textContent = any ? 'POP! Every slice has landed. Totally unharmed.' : 'POP! Nothing came out. It was proud anyway.'; say($('toast-says').textContent);
    if (!calm()) { rack.classList.remove('popping'); void rack.offsetWidth; rack.classList.add('popping'); landing = setTimeout(() => rack.classList.remove('popping'), 1500); }
  };
  show();
}
