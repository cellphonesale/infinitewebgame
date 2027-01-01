import { pivot } from './bigshow.js';
// Toad Ferry Act 879. Raland Vending Toad #1954 carries your lost socks until he cannot.
export const SOCK = 59, LIMIT = 879, FREIGHT = 59, RIGHT_MS = 30000;
export const ashore = () => ({ socks: 0, sinkings: 0 });
export const grams = s => s.socks * SOCK;
export const over = s => grams(s) > LIMIT;
export const stow = s => { if (over(s)) return s; const n = { ...s, socks: s.socks + 1 }; return over(n) ? { ...n, sinkings: n.sinkings + 1 } : n; };
export const bail = s => ({ ...s, socks: 0 });
export const union = d => d.getDay() === 5 && d.getHours() === 2 && d.getMinutes() === 59;
export function readFerry(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.socks) && s.socks * SOCK <= LIMIT && n(s.sinkings)) return { socks: s.socks, sinkings: s.sinkings }; } catch {} return ashore(); }
export function setupToadFerry({ store, say, burp, office, calm }) {
  const $ = id => document.getElementById(id), toad = $('toad'), game = $('game'), COLOURS = ['#d3222a', '#3b5ba8', '#4c9a52', '#8a4fb0', '#e07b1f'];
  let s = readFerry(store.get('ferry')), timer;
  const save = () => store.set('ferry', JSON.stringify(over(s) ? bail(s) : s));
  const show = text => { $('toad-says').textContent = text ?? (over(s) ? 'BAIL ME OUT' : `${grams(s)} of ${LIMIT} g`); $('toad-log').textContent = `Sunk: ${s.sinkings}`; $('toad-load').replaceChildren(...Array.from({ length: s.socks }, (_, i) => { const k = document.createElement('i'); k.style.background = COLOURS[i % 5]; return k; })); toad.classList.toggle('tf-sunk', over(s)); game.classList.toggle('capsized', over(s) && !calm()); pivot(); };
  const rescue = text => { clearTimeout(timer); s = bail(s); save(); show(); say(text); };
  const sink = () => {
    burp(6); office.fine(FREIGHT, `TOAD #1954 → YOU: moist freight, 5.9 Ralands. You were SIX GRAMS OVER.`); say('The Toad has capsized. Click him to bail him out.'); timer = setTimeout(() => rescue('The Toad has bailed himself out. He will remember this.'), RIGHT_MS);
    if (calm()) return; for (let i = 0; i < 10; i++) { const k = document.createElement('i'); k.className = 'tf-slide'; k.style.background = COLOURS[i % 5]; k.style.top = `${12 + i * 8}%`; k.style.animationDelay = `${i * 0.12}s`; document.body.append(k); setTimeout(() => k.remove(), 4200); }
  };
  addEventListener('click', e => {
    if (e.target.closest?.('#toad, #quiet')) return; if (union(new Date())) return show('UNION! No socks.');
    const was = s; s = stow(s); if (s === was) return; save(); show(); if (over(s)) sink();
  });
  toad.onclick = () => (over(s) ? rescue('Bailed out. The page is level.') : show('RIBBIT. Feed me socks.'));
  show();
}
