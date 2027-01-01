import { scrolled } from './lefthand.js';
// Only one enormous thing crosses the screen at a time, never over the puzzle, a popup, or somebody who asked for calm.
let on = false;
export const stage = calm => { if (on || calm() || document.hidden || document.querySelector('dialog[open]') || !document.body.classList.contains('browsing')) return false; on = true; return true; };
export const curtain = () => { on = false; };
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// The page is very tall, so a tilt has to turn around what you are looking at, or the top slides off the side.
export function pivot() { const g = document.getElementById('game'); if (!g.classList.contains('capsized') && !g.classList.contains('stamped')) return; g.style.transformOrigin = `50% ${scrolled() + innerHeight / 2 - g.offsetTop}px`; }
