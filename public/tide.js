import { NAMES, croutons } from './visits.js';
// The map has a soup tide. It has since 1821. Levels are in hundredths of a percent.
export const RISE = 1158, STEP_S = 18.21, FULL = 10000, BOWL_S = 36;
export const fresh = () => ({ level: 0, clock: 0, bowl: false });
// One second of weather at a time.
export function pass(s, seconds) {
  let { level, clock, bowl } = s; clock += seconds;
  if (bowl) { if (clock >= BOWL_S) return fresh(); return { level, clock, bowl }; }
  while (clock >= STEP_S && !bowl) { clock -= STEP_S; level = Math.min(FULL, level + RISE); if (level === FULL) { bowl = true; clock = 0; } }
  return { level, clock, bowl };
}
const STATE = ['damp, becoming minestrone', 'croutons, moderate or poor', 'chowder, rising slowly', 'noodles, backing northwest', 'bisque, good, occasionally thick', 'broth, losing its identity', 'spoons, later', 'gazpacho, apologising'];
export const forecast = n => { const rooms = Object.keys(NAMES); return `${NAMES[rooms[(n * 7) % rooms.length]]}: ${STATE[n % STATE.length]}.`; };
export function setupTide({ store, say, calm }) {
  const $ = id => document.getElementById(id), soup = $('tide');
  let on = store.get('radio') !== '0', s = fresh(), n = 0, last = Date.now();
  const names = () => { const rooms = Object.keys(NAMES); $('tide-names').replaceChildren(...[0, 1, 2].map(i => { const b = document.createElement('b'); b.textContent = NAMES[rooms[(n * 3 + i * 8) % rooms.length]]; b.style.left = `${4 + i * 33}%`; b.style.animationDelay = `${-i * 0.9}s`; return b; })); };
  const show = () => {
    soup.hidden = !on || !s.level || calm(); soup.style.height = `${s.level / 100}%`; croutons(on && s.bowl);
    $('radio').textContent = on ? 'Switch off 1158 AM CRUMB' : 'Switch on 1158 AM CRUMB';
    $('forecast').textContent = !on ? 'Silence. The soup has gone home.' : s.bowl ? 'THE TOWN IS LEGALLY A BOWL.' : forecast(n);
    $('tide-level').textContent = on ? `Friday, 2:36 AM. Soup: ${(s.level / 100).toFixed(2)}%` : 'Friday, 2:36 AM.';
  };
  setInterval(() => {
    const now = Date.now(), dt = Math.min(5, (now - last) / 1000); last = now;
    if (!on || calm() || document.hidden || document.querySelector('dialog[open]')) return;
    const was = s; s = pass(s, dt); if (s.level === was.level && s.bowl === was.bowl) return;
    n++; names(); show(); if (s.bowl) say('The town is legally a bowl. Every room is now a crouton.');
  }, 1000);
  $('radio').onclick = () => { on = !on; store.set('radio', on ? '1' : '0'); s = fresh(); show(); };
  names(); show();
}
