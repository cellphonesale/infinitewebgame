import { NAMES, onVisit } from './visits.js';
// Sleepwalking Ordinance 2081. Any building you have not visited goes looking for the Globe that nobody built.
export const EVERY_S = 252, STEP = 20.81, SHUFFLES = 8;
export const readVisited = raw => { try { const l = JSON.parse(raw); if (Array.isArray(l) && l.every(r => typeof r === 'string' && Object.hasOwn(NAMES, r)) && new Set(l).size === l.length) return l; } catch {} return []; };
// Steps go 1 to 8. The one after that is the walk home.
export const nextStep = n => (n >= SHUFFLES ? 0 : n + 1);
// gap is how far the Globe is to the right (negative: left). Nobody walks past it, or further than there is room.
export const offset = (gap, steps, room) => Math.sign(gap) * Math.min(Math.abs(gap), steps * STEP, room);
const LEGS = '<svg viewBox="0 0 90 30" aria-hidden="true"><g fill="#f2b3bd" stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path d="M14 0h13v17h12v10H14zM54 0h13v17h12v10H54z"/></g></svg>';
export function setupSleepwalk({ store, say, calm }) {
  const $ = id => document.getElementById(id), at = r => document.querySelector(`.shelf [data-room="${r}"]`), globe = document.querySelector('.nobody-pair'), root = document.documentElement;
  let visited = readVisited(store.get('visited')), steps = 0, seconds = 0;
  const asleep = () => Object.keys(NAMES).filter(r => at(r) && !at(r).hidden && !visited.includes(r));
  const home = el => { el.style.translate = ''; el.querySelector(':scope > .stubby')?.remove(); };
  const place = () => {
    const middle = globe.offsetLeft + globe.offsetWidth / 2, wide = globe.parentElement.clientWidth;
    for (const r of asleep()) {
      const el = at(r); if (!steps) { home(el); continue; }
      const gap = middle - el.offsetLeft - el.offsetWidth / 2, spare = gap < 0 ? el.offsetLeft : wide - el.offsetLeft - el.offsetWidth, tight = root.dataset.world === 'blocks' || innerWidth <= 760;
      el.style.translate = `${offset(gap || STEP, steps, tight ? 8 : Math.min(24, Math.max(8, spare)))}px 0`;
      if (!el.querySelector(':scope > .stubby')) { const d = document.createElement('div'); d.className = 'stubby'; d.innerHTML = LEGS; el.append(d); }
    }
  };
  const show = text => { const n = asleep().length; $('nobody-says').textContent = text ?? (n ? `${n} buildings are asleep. Shuffles taken: ${steps} of ${SHUFFLES}.` : 'Every building is awake. It is very quiet here now.'); };
  const shuffle = () => {
    steps = nextStep(steps); place(); show();
    if (steps === SHUFFLES && asleep().length) { show('NOBODY INVITED YOU.'); say('The Globe says: nobody invited you.'); setTimeout(() => { steps = 0; place(); show('NOBODY INVITED YOU. They are all trudging home.'); }, 6000); }
  };
  onVisit(room => {
    if (visited.includes(room)) return;
    const el = at(room), walking = el?.querySelector(':scope > .stubby'); visited = [...visited, room]; store.set('visited', JSON.stringify(visited));
    if (walking) { const b = Object.assign(document.createElement('b'), { className: 'suit-bubble', textContent: 'I WAS NEVER HERE' }); el.classList.add('moonwalk'); el.append(b); home(el); setTimeout(() => { b.remove(); el.classList.remove('moonwalk'); }, 3000); say('I was never here.'); }
    show();
  });
  addEventListener('resize', () => { if (steps) place(); });
  setInterval(() => { if (calm() || document.hidden || document.querySelector('dialog[open]') || ++seconds < EVERY_S) return; seconds = 0; shuffle(); }, 1000);
  show(); return { shuffle };
}
