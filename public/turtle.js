// The Load-Bearing Turtle, Contract #2681. He holds up the map. Please do not help him.
export const TRIP = 447, LIMIT = 2681, HOLD_MS = 3260, PRAISE = 326, MOST = 6;
export const gary = n => 500 + 250 * n;
export const fresh = () => ({ trips: 0, garys: 0, praised: 0 });
export const weight = s => s.trips * TRIP + Array.from({ length: s.garys }, (_, i) => gary(i + 1)).reduce((a, b) => a + b, 0);
export const relief = s => weight(s) >= LIMIT;
export const visit = s => ({ ...s, trips: s.trips + 1 });
export const help = s => (relief(s) && s.garys < MOST ? { ...s, garys: s.garys + 1 } : s);
export const praise = s => ({ trips: 0, garys: 0, praised: s.praised + 1 });
export function readTurtle(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.trips) && n(s.garys) && s.garys <= MOST && n(s.praised)) return { trips: s.trips, garys: s.garys, praised: s.praised }; } catch {} return fresh(); }
export function setupTurtle({ store, say, burp, office }) {
  const $ = id => document.getElementById(id), him = $('turtle'), spot = $('turtle-gary');
  let s = readTurtle(store.get('turtle')), timer = null, drag = null;
  const save = () => store.set('turtle', JSON.stringify(s));
  const show = text => {
    const kg = weight(s), tired = relief(s); him.style.setProperty('--sag', Math.min(1, kg / 9000)); him.classList.toggle('tt-tired', tired);
    $('turtle-says').textContent = text ?? (tired ? `${kg.toLocaleString('en')} kg. He has filed for relief.` : `Holding up ${kg.toLocaleString('en')} kg of map. Contract #2681.`);
    spot.hidden = !tired || s.garys >= MOST; spot.textContent = `Gary, ${gary(s.garys + 1).toLocaleString('en')} kg`; $('turtle-under').textContent = s.garys ? `Under him: ${Array(s.garys).fill('Gary').join(', ')}.` : '';
    dispatchEvent(new CustomEvent('tired', { detail: tired }));
  };
  const add = () => { const was = s; s = help(s); if (s === was) return; save(); burp(2); show(`Gary helped. It is now ${weight(s).toLocaleString('en')} kg. WORSE.`); say('Gary helped. It is worse.'); };
  // Drag Gary under him, or just press Gary.
  spot.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; try { spot.setPointerCapture(e.pointerId); } catch {} });
  spot.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag.x, y = e.clientY - drag.y; if (Math.hypot(x, y) > 6) drag.moved = true; spot.style.translate = `${x}px ${y}px`; });
  const drop = e => { if (!drag) return; const moved = drag.moved; drag = null; spot.style.translate = ''; if (!moved) return; spot.dataset.dragged = '1'; setTimeout(() => delete spot.dataset.dragged); const r = him.getBoundingClientRect(); if (e.type === 'pointerup' && e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 30) add(); };
  spot.addEventListener('pointerup', drop); spot.addEventListener('pointercancel', drop); spot.addEventListener('click', () => { if (!spot.dataset.dragged) add(); });
  const start = () => { if (timer !== null) return; him.classList.add('tt-held'); timer = setTimeout(() => { timer = null; him.classList.remove('tt-held'); s = praise(s); save(); const friday = new Date().getDay() === 5; if (friday) office.fine(PRAISE, 'THE TURTLE → YOU: one compliment, 32.6 Ralands. Friday rate.'); show(`“Good turtle.” He is level again.${friday ? ' He has billed you 32.6 Ralands.' : ''}`); say('Good turtle.'); }, HOLD_MS); };
  const stop = () => { if (timer === null) return; clearTimeout(timer); timer = null; him.classList.remove('tt-held'); show('Almost. He needs 3.26 seconds of it.'); };
  him.addEventListener('pointerdown', e => { if (e.button) return; try { him.setPointerCapture(e.pointerId); } catch {} start(); }); for (const end of ['pointerup', 'pointercancel', 'blur']) him.addEventListener(end, stop);
  him.addEventListener('contextmenu', e => e.preventDefault()); him.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); } }); him.addEventListener('keyup', e => { if (e.key === ' ') stop(); });
  addEventListener('districtchange', () => { s = visit(s); save(); show(); });
  show();
}
