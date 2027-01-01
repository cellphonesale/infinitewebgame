import { NEVER } from './receipt.js';
// Policy 1283. Your session has hatched. All money is pretend and counted in cents.
export const HATCH_MS = 12830, MEAL = 214, MEALS = 6, STARE_MS = 2140, ALLOWED = 1283;
export const deducted = meals => meals * MEAL;
export const dollars = cents => `$${(cents / 100).toFixed(2)}`;
export const overfed = meals => deducted(meals) - ALLOWED;
export function setupDependent({ say, burp }) {
  const $ = id => document.getElementById(id), pet = $('hatchling');
  let meals = 0, target = null, timer;
  // Only the look changes (see .tagged in the CSS), so the button keeps its own label and its own job.
  const untag = () => { target?.classList.remove('tagged'); target?.removeEventListener('click', eat); target = null; };
  const seen = b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.top > 40 && r.bottom < innerHeight - 70 && r.left >= 0 && r.right <= innerWidth; };
  const tag = last => {
    const all = [...document.querySelectorAll('main button')].filter(b => !b.disabled && !b.closest(`${NEVER}, .room`) && getComputedStyle(b).position === 'static' && seen(b)), fresh = all.filter(b => b !== last), pool = fresh.length ? fresh : all;
    if (!pool.length) return;
    target = pool[Math.floor(Math.random() * pool.length)]; target.classList.add('tagged'); target.addEventListener('click', eat);
  };
  const tell = text => { $('hatchling-says').textContent = text; };
  function eat() {
    const last = target; untag(); meals++;
    tell(`Meal ${meals}. ${dollars(deducted(meals))} deducted.`);
    if (meals < MEALS) return tag(last);
    clearInterval(timer); pet.classList.add('staring'); tell('. . .'); burp(2);
    setTimeout(() => {
      tell('Form 1283 filed. I have claimed YOU as my dependent.'); pet.classList.replace('staring', 'leaving');
      $('audit').hidden = false; say('Form 1283 filed. Overfed by one cent. Audit pending.');
      setTimeout(() => { pet.hidden = true; }, 5000); setTimeout(() => { $('audit').hidden = true; }, 14000);
    }, STARE_MS);
  }
  setTimeout(() => {
    pet.hidden = false; tell('I am your session. I have hatched.'); tag();
    timer = setInterval(() => { if (document.querySelector('dialog[open]')) return; if (target && (target.disabled || !seen(target))) untag(); if (!target) tag(); }, 1000);
  }, HATCH_MS);
}
