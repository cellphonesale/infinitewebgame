import { scrolled } from './lefthand.js';
// Only one enormous thing crosses the screen at a time, never over the puzzle, a popup, or somebody who asked for calm.
let on = false;
// You are in the middle of something: holding a wire, choosing what to pin, or reading the pins.
let down = 0, tapped = 0;
if (typeof addEventListener === 'function' && typeof document !== 'undefined') { const up = () => { down = 0; tapped = Date.now(); }; addEventListener('pointerdown', () => { down = Date.now(); }, true); for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, up, true); }
export const handsFull = () => document.body.classList.contains('wiring') || document.body.classList.contains('pinning') || document.body.classList.contains('squaring') || document.body.classList.contains('crafting') || document.body.classList.contains('cr-carrying') || document.getElementById('wire-panel')?.hidden === false;
// Something that covers the whole page also waits for your finger to come off it, and for three quiet seconds after that.
export const QUIET_MS = 3000, settledDown = (now, d, t) => (!d || now - d > 20000) && now - t > QUIET_MS, interrupting = () => on || handsFull() || !settledDown(Date.now(), down, tapped);
// Most shows need the street. One that touches nothing, and can be pressed through, may happen anywhere.
export const stage = (calm, anywhere = false) => { if (on || handsFull() || calm() || document.hidden || document.querySelector('dialog[open]') || !(anywhere || document.body.classList.contains('browsing'))) return false; on = true; return true; };
export const curtain = () => { on = false; };
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// The page is very tall, so a tilt has to turn around what you are looking at, or the top slides off the side.
export function pivot() { const g = document.getElementById('game'); if (!g.classList.contains('capsized') && !g.classList.contains('stamped')) return; g.style.transformOrigin = `50% ${scrolled() + innerHeight / 2 - g.offsetTop}px`; }
// Nothing enormous goes over the quiet room. Wherever its door is on the screen, whatever is passing has a hole in it, to see and to press through.
export const holes = (b, rs) => rs.filter(r => r.width && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top).map(r => `M${r.left - b.left - 6} ${r.top - b.top - 6}h${r.width + 12}v${r.height + 12}h${-r.width - 12}z`).join('');
export function spare(el) { const b = el.getBoundingClientRect(), h = holes(b, [...document.querySelectorAll('.quiet-pair, .to-quiet')].map(x => x.getBoundingClientRect())), want = h ? `path(evenodd, "M-400 -400h${Math.round(b.width + 800)}v${Math.round(b.height + 800)}h${-Math.round(b.width + 800)}z${h}")` : ''; if (el.style.clipPath !== want) el.style.clipPath = want; }
// The same for everything that drifts: bubbles, burps, socks and soup. The quiet room is on top of them anyway, but not while the whole page is tilted.
export function guardQuiet() { const loose = () => [...document.body.children].filter(e => !e.matches('#game, .tabbar, .wire-bar, .cr-open, dialog, script, main, section, .sr') && (e.style.clipPath || e.getClientRects().length)); setInterval(() => { if (!document.hidden && !document.querySelector('dialog[open]')) loose().forEach(spare); }, 60); new MutationObserver(ms => { for (const m of ms) for (const e of m.addedNodes) if (e.nodeType === 1 && !e.matches('dialog, script')) spare(e); }).observe(document.body, { childList: true }); }
