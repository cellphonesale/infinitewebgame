// Policy 127. A sock from the casino is in witness protection. Suspicion is counted in tenths.
import { overlaps, parlour } from './pile.js';
export const STEP = 127, BLOWN = 1270, HOP = 127, AWAY_MS = 12700;
export const ALIASES = ['DEFINITELY A BUTTON', 'Gary', 'Invoice', 'Legally Tuesday', 'Submit?', 'A Different Gary', 'Button (retired)', 'Mr. Click', 'Not A Foot Thing', 'OK'];
export const alias = clicks => ALIASES[clicks % ALIASES.length];
// Scoot exactly 127 pixels in a direction that stays on screen; if nowhere fits, stop at the edge.
export function scoot(p, box, rnd = Math.random, size = { w: 0, h: 0 }, avoid = null) {
  const start = rnd() * Math.PI * 2;
  for (let i = 0; i < 48; i++) {
    const a = start + i * Math.PI / 24, q = { x: p.x + Math.cos(a) * HOP, y: p.y + Math.sin(a) * HOP };
    if (q.x >= 0 && q.y >= 0 && q.x <= box.w && q.y <= box.h && !overlaps({ ...q, ...size }, avoid)) return q;
  }
  // Boxed in. Jump straight to any clear place.
  for (let i = 0; avoid && i < 400; i++) { const q = { x: rnd() * box.w, y: rnd() * box.h }; if (!overlaps({ ...q, ...size }, avoid)) return q; }
  return { x: Math.max(0, Math.min(box.w, p.x)), y: Math.max(0, Math.min(box.h, p.y)) };
}
export function setupWitness({ say, burp }) {
  const $ = id => document.getElementById(id), sock = $('witness'), label = $('alias');
  let clicks = 0, met = false, p = { x: 12, y: 0 };
  const box = () => ({ w: Math.max(0, document.documentElement.clientWidth - sock.offsetWidth - 8), h: Math.max(0, innerHeight - sock.offsetHeight - 70) });
  const size = () => ({ w: sock.offsetWidth, h: sock.offsetHeight });
  // The puzzle moves as you scroll, so step off it if it has arrived underneath.
  const clear = () => { if (!sock.hidden && !sock.disabled && overlaps({ ...p, ...size() }, parlour())) { p = scoot(p, box(), Math.random, size(), parlour()); put(); } };
  setInterval(clear, 1000);
  const put = () => { const b = box(); p = { x: Math.min(p.x, b.w), y: Math.min(p.y, b.h) }; sock.style.left = `${p.x}px`; sock.style.top = `${p.y}px`; };
  // It follows you out of the casino.
  const leaves = () => { if (met || !$('lobby').classList.contains('lobby-casino')) return; met = true; sock.hidden = false; p.y = innerHeight; put(); };
  $('lobby').addEventListener('close', leaves); $('lobby-leave').addEventListener('click', leaves);
  sock.onclick = () => {
    clicks++;
    if (clicks * STEP >= BLOWN) {
      clicks = 0; sock.disabled = true; label.textContent = 'COVER BLOWN! RELOCATED'; put(); burp(4); say('Cover blown. The sock has been relocated.');
      setTimeout(() => { sock.hidden = true; }, 2000);
      setTimeout(() => { sock.disabled = false; sock.hidden = false; $('moustache').hidden = false; label.textContent = 'I have never met a foot'; p = { x: Math.random() * box().w, y: Math.random() * box().h }; put(); clear(); }, AWAY_MS);
      return;
    }
    label.textContent = alias(clicks); sock.title = `Suspicion: ${(clicks * STEP / 10).toFixed(1)}`;
    p = scoot(p, box(), Math.random, size(), parlour()); put();
  };
  addEventListener('resize', () => { if (!sock.hidden) put(); });
}
