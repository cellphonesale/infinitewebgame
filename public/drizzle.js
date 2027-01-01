import { overlaps, parlour, rectOf } from './pile.js';
// Policy 1916. The One Horse is the weather authority. The jar is counted in tenths of a millilitre.
export const EVERY_MS = 19160, APPEAL = 1916, FULL = 19160;
export const ml = tenths => `${(tenths / 10).toFixed(1).replace('.0', '')} ml`;
export const pour = jar => Math.min(FULL, jar + APPEAL);
export function setupDrizzle({ say }) {
  const $ = id => document.getElementById(id), cloud = $('cloud');
  let jar = 0, target = null;
  const box = b => { const r = rectOf(b); return { x: r.x + r.w / 2 - 32, y: r.y - 44, w: 64, h: 50 }; };   // above the button, so the button still works
  const good = b => { const r = b.getBoundingClientRect(), c = box(b); return r.width > 0 && c.y > 4 && r.bottom < innerHeight - 70 && c.x >= 0 && c.x + 64 <= document.documentElement.clientWidth && !overlaps(c, parlour()) && ![...document.querySelectorAll('main button')].some(o => o !== b && o.getClientRects().length && overlaps(c, rectOf(o))); };   // and never on somebody else's
  const place = () => { if (!target) return; if (!good(target)) return dry(); const c = box(target); cloud.style.left = `${c.x}px`; cloud.style.top = `${c.y}px`; };
  const dry = () => { target?.classList.remove('damp'); target = null; cloud.hidden = true; };
  setInterval(() => {
    dry();
    if (document.hidden || document.querySelector('dialog[open]') || document.body.classList.contains('sedated')) return;
    const all = [...document.querySelectorAll('main button')].filter(b => !b.disabled && !b.closest('dialog, .room, .quiet-pair') && good(b));
    if (!all.length) return;
    target = all[Math.floor(Math.random() * all.length)]; target.classList.add('damp'); cloud.hidden = false; place();
  }, EVERY_MS);
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); setInterval(place, 1000);
  cloud.onclick = () => {
    jar = pour(jar); $('jar').hidden = false;
    $('jar-says').textContent = `One Horse rules: NEIGH. WETTER. Jar: ${ml(jar)}. PROPERTY OF NOBODY (WHO BUILT THE GLOBE).`;
    if (jar >= FULL && $('lake').hidden) { $('lake').hidden = false; $('lake-sign').hidden = false; say('The bottom of the page is now Lake Friday. Population: one horse.'); } else say(`Neigh. Wetter. ${ml(jar)}.`);
  };
}
