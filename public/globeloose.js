import { NAMES } from './visits.js';
import { stage, curtain, still } from './bigshow.js';
// Globe Liability Act 3305. Nobody built it, so nobody can stop it. Its invoices are paper only.
export const EVERY_S = 302, FLAT_MS = 3020, FEE = 3305, GROW = 1.3305, TURNS = 4;
export const fee = room => (room === 'busy' ? FEE * 2.38 : FEE);
export const invoice = room => `${room === 'busy' ? 'SOCK SHREDDER' : NAMES[room] ?? room.toUpperCase()} → YOU: BEING ROLLED, ${fee(room).toLocaleString('en')} RALANDS. Paper only.`;
export const turn = g => (g.turns >= TURNS ? g : { ...g, dir: -g.dir, size: g.size * GROW, turns: g.turns + 1 });
export const touches = (x, y, r, b) => Math.hypot(x - Math.max(b.left, Math.min(x, b.right)), y - Math.max(b.top, Math.min(y, b.bottom))) < r;
export function setupGlobeLoose({ say, burp, office, calm }) {
  const $ = id => document.getElementById(id), ball = $('loose');
  let seconds = 0, g = null, last = 0, x = 0, victims = [];
  const finish = () => { ball.hidden = true; g = null; curtain(); $('globe-rolled').textContent = victims.length ? `The Globe got out. Rolled flat: ${victims.length}. Everybody is fine and has invoiced you.` : 'The Globe got out and missed everybody.'; };
  const step = now => {
    if (!g) return; if (document.querySelector('dialog[open]') || document.hidden) { last = now; return requestAnimationFrame(step); }
    x += g.dir * Math.min(250, now - last) / 1000 * 170; last = now; const r = g.size / 2, y = innerHeight * 0.58;
    ball.style.width = ball.style.height = `${g.size}px`; ball.style.left = `${x - r}px`; ball.style.top = `${y - r}px`; ball.firstElementChild.style.rotate = `${x / r * 57}deg`;
    for (const el of document.querySelectorAll('.shelf > .pair:not(.quiet-pair)')) {
      const room = el.dataset.room; if (!el.offsetParent || victims.includes(room) || !touches(x, y, r, el.getBoundingClientRect())) continue;
      victims.push(room); el.classList.add('gl-flat'); setTimeout(() => { el.classList.remove('gl-flat'); el.classList.add('gl-boing'); setTimeout(() => el.classList.remove('gl-boing'), 700); }, FLAT_MS);
      $('loose-print').textContent = NAMES[room] ?? room.toUpperCase(); office.post(invoice(room));
    }
    if (x < -r - 10 || x > innerWidth + r + 10) return finish(); requestAnimationFrame(step);
  };
  const roll = () => { if (still() || !stage(calm)) return false; seconds = 0; victims = []; g = { dir: 1, size: Math.min(190, innerWidth * 0.42), turns: 0 }; x = -g.size / 2; last = performance.now(); ball.hidden = false; burp(5); say('The Globe has escaped. It is not your globe.'); requestAnimationFrame(step); return true; };
  ball.onclick = () => { if (!g) return; const was = g; g = turn(g); say(g === was ? 'It is as large as the law allows.' : 'It grew, and turned around.'); };
  setInterval(() => { if (document.hidden || document.querySelector('dialog[open]')) return; if (++seconds >= EVERY_S) roll(); }, 1000);
  return { roll };
}
