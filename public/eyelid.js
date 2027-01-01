// Gerald's Eyelid settles the weather. It has exactly 3,338 lashes. Somebody counted.
export const LASHES = 3338, SHUT_MS = 33380, TUG = 25;
export const tug = open => Math.min(100, open + TUG);
export const droop = (open, ms) => Math.max(0, open - ms / SHUT_MS * 100);
export const weather = open => (open < 25 ? 'HORSE DRIZZLE' : open < 75 ? 'SOUP FOG' : 'STARING HAIL');
export const refuses = d => d.getDay() === 5 && d.getHours() === 3 && d.getMinutes() === 32;
// Where each lash starts and ends, along the edge of a lid w wide.
export const lashes = (w, h) => Array.from({ length: LASHES }, (_, i) => { const t = i / (LASHES - 1), x = 4 + t * (w - 8), y = h * 0.62 + Math.sin(t * Math.PI) * h * 0.14, lean = (t - 0.5) * 26 + ((i * 37) % 11 - 5) * 0.6; return [x, y, x + lean, y + 10 + (i * 53) % 9]; });
export function setupEyelid({ say, calm }) {
  const $ = id => document.getElementById(id), lid = $('ey-lid'), lever = $('ey-lever'), sky = $('ey-sky');
  let wide = false, open = 0, last = 0, timer = null, drawn = null, after = 0;
  const c = lid.getContext('2d'); c.fillStyle = '#d99a86'; c.strokeStyle = '#2a1f3d'; c.lineWidth = 3; c.beginPath(); c.moveTo(3, 0); c.lineTo(237, 0); c.lineTo(237, 62); c.quadraticCurveTo(120, 90, 3, 62); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 1.5; for (const y of [22, 38]) { c.beginPath(); c.moveTo(10, y); c.quadraticCurveTo(120, y + 18, 230, y); c.stroke(); } c.lineWidth = 0.5; c.beginPath(); for (const [x, y, x2, y2] of lashes(240, 100)) { c.moveTo(x, y); c.lineTo(x2, y2); } c.stroke();
  const ART = { 'HORSE DRIZZLE': '<svg viewBox="0 0 40 34"><path fill="#8a5a3c" stroke="#2a1f3d" stroke-width="2" stroke-linejoin="round" d="M4 32V16L12 6l3-5 3 5q10 2 18 12 3 6-2 8-8 1-12-4l-2 10z"/></svg>', 'SOUP FOG': '<svg viewBox="0 0 80 40"><path fill="#f2a445" d="M8 32q-10-12 6-16 4-14 20-10 14-8 22 6 20 0 16 16-6 8-30 7T8 32z"/></svg>', 'STARING HAIL': '<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="#fff" stroke="#2a1f3d" stroke-width="2"/><circle cx="17" cy="19" r="6"/></svg>' };
  const paint = kind => { if (drawn === kind) return; drawn = kind; sky.hidden = !kind; sky.className = `ey-sky ${kind === 'SOUP FOG' ? 'ey-fog' : ''}`; sky.innerHTML = kind ? ART[kind].repeat(9) : ''; };
  const show = () => { if (open >= 100 && !wide) { wide = true; dispatchEvent(new CustomEvent('wideopen')); } else if (open < 75) wide = false; lid.style.transform = `translateY(${-open * 0.66}%)`; lever.value = Math.round(open); $('ey-says').textContent = `Open ${Math.round(open)}%. Forecast: ${weather(open)}.`; };
  const tick = () => {
    const now = performance.now(), dt = now - last; last = now; const stuck = refuses(new Date()); $('ey-invoice').hidden = !stuck; if (stuck) open = 100; else if (document.activeElement !== lever || !lever.matches(':active')) open = droop(open, dt);
    after = open > 0 ? 8000 : after - dt; show(); paint(calm() || document.querySelector('dialog[open]') || after <= 0 ? null : weather(open)); if (after <= 0 && !stuck) { clearInterval(timer); timer = null; }
  };
  const wake = () => { after = 8000; if (timer === null) { last = performance.now(); timer = setInterval(tick, 250); } show(); };
  $('ey-tug').onclick = () => { open = tug(open); wake(); say(`Gerald’s eyelid is ${Math.round(open)}% open. ${weather(open)}.`); };
  lever.oninput = () => { open = Number(lever.value); wake(); };
  setInterval(() => { if (refuses(new Date())) wake(); }, 20000); show();
}
