import { NEVER, SPENDS } from './receipt.js';
import { DISTRICTS, districtOf } from './districts.js';
// Policy 1283. Your session has hatched. All money is pretend and counted in cents.
export const HATCH_MS = 12830, MEAL = 214, MEALS = 6, STARE_MS = 2140, ALLOWED = 1283;
export const deducted = meals => meals * MEAL;
export const dollars = cents => `$${(cents / 100).toFixed(2)}`;
export const overfed = meals => deducted(meals) - ALLOWED;
export const PATIENCE_S = 20;
export const SAYS = 'Feed me (deductible)';
// What it asks for depends on where you are. One room has its own line, and then the districts do.
export const DEMANDS = { casino: 'Bet on me (capital loss)', pipes: 'Flush me (home office)', sky: 'Look up (travel expense)', lost: 'Claim me (dependent)', invoices: 'Keep my receipt (7 years)', court: 'Object! (legal fees)' };
export const demand = room => (room === 'casino' ? DEMANDS.casino : DEMANDS[DISTRICTS[districtOf(room)]?.id] ?? SAYS);
// What it mutters when it walks in. Rooms without a remark of their own get the usual one.
export const ASIDES = { hole: 'I’ve claimed it as office space.', deposit: 'I deposit myself. No receipt.', booth: 'Blinking is a taxable event.', alarm: 'Is 1:18 a business expense?', warning: 'I know this desk. It knows me.', signin: 'Still a dependent.' };
export const aside = room => ASIDES[room] ?? 'I came too.';
// Puts the sign on one button at a time. Only the look and the spoken name change, and the button's real label becomes its description,
// so everybody hears what everybody sees and can still find out what it does. The label and the job underneath are never touched.
export function tagger(eaten) {
  const KEYS = ['aria-label', 'aria-description']; let on = null, was = {}, line = SAYS;
  const set = (b, k, v) => { if (v === null) b.removeAttribute(k); else if (b.getAttribute(k) !== v) b.setAttribute(k, v); };
  const speak = () => { set(on, 'aria-label', line); set(on, 'data-sign', line); set(on, 'aria-description', (was['aria-label'] ?? on.textContent ?? '').trim().replace(/\s+/g, ' ')); };
  const off = () => { if (!on) return; const b = on; on = null; b.classList.remove('tagged'); b.removeAttribute('data-sign'); b.removeEventListener('click', bite); if (b.getAttribute('aria-label') !== line) was['aria-label'] = b.getAttribute('aria-label'); for (const k of KEYS) set(b, k, was[k]); };
  function bite() { off(); eaten(); }
  const put = (b, text = SAYS) => { if (b === on) return; off(); if (!b) return; on = b; line = text; was = Object.fromEntries(KEYS.map(k => [k, b.getAttribute(k)])); speak(); b.classList.add('tagged'); b.addEventListener('click', bite); };
  // A button that redrew or renamed itself gets the sign back, and its newest name is the one it goes home with. A dead button loses the sign.
  const check = seen => {
    if (!on) return; if (!on.isConnected || on.disabled || !seen(on)) return off();
    if (!on.classList.contains('tagged')) on.classList.add('tagged'); const now = on.getAttribute('aria-label'); if (now !== line) was['aria-label'] = now; speak();
  };
  return { put, off, check, get on() { return on; } };
}
// How many lines the words need in that width, or Infinity if one word alone is too wide.
export const linesFor = (text, w, measure) => { let n = 1, now = ''; for (const word of text.split(' ')) { if (measure(word) > w) return Infinity; const next = now ? `${now} ${word}` : word; if (measure(next) > w) { n++; now = word; } else now = next; } return n; };
export const fits = (text, w, h, size, measure) => linesFor(text, w - 12, measure) * size * 1.1 <= h - 8;
// The next room's button: any but the one you just pressed, unless that is the only one. Null when there is nothing to eat.
export const choose = (buttons, pressed = null, rnd = Math.random) => { const fresh = buttons.filter(b => b !== pressed), pool = fresh.length ? fresh : buttons; return pool[Math.floor(rnd() * pool.length)] ?? null; };
export function setupDependent({ say, burp }) {
  const $ = id => document.getElementById(id), pet = $('hatchling'), rider = Object.assign(document.createElement('div'), { className: 'hitchhiker' });
  let meals = 0, awake = false, room = null, last = null, full = false, idle = 0, timer;
  const view = b => { const r = b.getBoundingClientRect(), bar = $('districts').getBoundingClientRect(), top = bar.top <= 1 && bar.bottom > 0 ? bar.bottom : 40; return { r, seen: Math.min(r.bottom, innerHeight - 70) - Math.max(r.top, top) }; };
  const seen = b => { const { r, seen } = view(b); return r.width > 0 && seen >= Math.min(40, r.height * 0.8) && Math.min(r.right, innerWidth) - Math.max(r.left, 0) >= r.width * 0.6; };
  const pen = document.createElement('canvas').getContext('2d'), lineAt = b => demand(b.closest('.shelf > [data-room]')?.dataset.room);
  const roomy = b => { const size = innerWidth <= 400 ? 11.52 : 13.6; pen.font = `700 ${size}px ${getComputedStyle(b).fontFamily}`; return fits(lineAt(b), b.offsetWidth, b.offsetHeight - (b.matches('.portrait') ? 22 : 0), size, t => pen.measureText(t).width); };
  // The sign has to fit, and it may not cover what neither hungry thing may cover.
  const edible = b => !b.disabled && !b.closest(`${NEVER}, .room`) && !b.matches(SPENDS) && ['static', 'relative'].includes(getComputedStyle(b).position) && roomy(b) && seen(b);
  const tell = text => { $('hatchling-says').textContent = text; };
  const sign = tagger(() => {
    meals++; full = true; idle = 0; tell(`Meal ${meals}. ${dollars(deducted(meals))} deducted.`);
    if (meals < MEALS) return;
    awake = false; clearInterval(timer); pet.classList.add('staring'); tell('. . .'); burp(2);
    setTimeout(() => {
      tell('Form 1283 filed. I have claimed YOU as my dependent.'); pet.classList.replace('staring', 'leaving'); rider.remove();
      $('audit').hidden = false; say('Form 1283 filed. Overfed by one cent. Audit pending.');
      setTimeout(() => { pet.hidden = true; }, 5000); setTimeout(() => { $('audit').hidden = true; }, 14000);
    }, STARE_MS);
  });
  // With two hungry things in town, only one button is ever renamed.
  const look = (where, pressed) => { if (!$('feed-me').hidden) return; const b = choose([...where.querySelectorAll('button')].filter(edible), pressed); sign.put(b, b ? lineAt(b) : SAYS); };
  const arrive = pressed => { full = false; idle = 0; sign.off(); if (!awake || !room) return; room.append(rider); look(room, pressed); const mine = aside(room.dataset.room); tell(sign.on ? `${mine} ${lineAt(sign.on)}` : [...room.querySelectorAll('button')].some(b => b.offsetParent) ? mine : `${mine} There is nothing to eat in here. I will wait.`); };
  addEventListener('roomopen', e => { if (e.detail === room) return; room = e.detail; last = null; arrive(null); });
  addEventListener('click', e => {
    const to = e.target.closest?.('.shelf > [data-room]'); if (!to || to === room || to.matches('.quiet-pair')) return;
    room = to; last = e.target.closest('button'); arrive(last);
  });
  addEventListener('districtchange', () => { room = null; full = false; idle = PATIENCE_S; sign.off(); rider.remove(); });
  setTimeout(() => {
    awake = true; pet.hidden = false; tell('I am your session. I have hatched.'); rider.innerHTML = pet.querySelector('svg').outerHTML; if (room) arrive(last); else look(document.querySelector('main'));
    timer = setInterval(() => {
      if (document.hidden || document.querySelector('dialog[open]')) return; sign.check(seen); if (sign.on) return;
      // It waits for the next room. If you never go anywhere, it settles for whatever is in sight.
      if (++idle > PATIENCE_S || !room) { full = false; idle = 0; look(document.querySelector('main')); } else if (!full) look(room, last);
    }, 1000);
  }, HATCH_MS);
}
