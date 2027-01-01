import { stage, curtain, still, pivot } from './bigshow.js';
// Rail Ordinance 978. The 1878 Nothing Express. It derails on time.
export const EVERY_S = 978, CARS = 9, CROSS_MS = 24000;
export const stamp = (done, car) => (done.includes(car) || car < 0 || car >= CARS ? done : [...done, car]);
export const readReceipts = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n : 0; };
const LOCO = '<svg viewBox="0 0 96 70" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#8f2b33" d="M4 26h52v28H4z"/><path fill="#d3222a" d="M50 8h34v46H50z"/><path fill="#8fd0ee" d="M58 15h18v14H58z"/><path fill="#2a1f3d" d="M12 10h12v16H12z"/><circle cx="20" cy="58" r="9" fill="#f2c230"/><circle cx="44" cy="58" r="9" fill="#f2c230"/><circle cx="72" cy="58" r="9" fill="#f2c230"/></g></svg>';
export function setupTrain({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), train = $('train'), game = $('game');
  let seconds = 0, done = [], receipts = readReceipts(store.get('receipts')), timer, lines = [];
  const shelf = text => { $('train-says').textContent = text ?? `The 1878 Nothing Express. Receipts: ${receipts}.`; };
  const level = () => { game.style.removeProperty('--stamps'); game.classList.remove('stamped'); };
  const leave = text => { clearTimeout(timer); lines.forEach(clearTimeout); lines = []; train.hidden = true; $('train-horse').hidden = true; level(); curtain(); shelf(text); };
  const run = () => {
    if (!stage(calm)) return false; seconds = 0; done = []; train.hidden = false; train.classList.toggle('tr-still', still());
    train.firstElementChild.innerHTML = LOCO + Array.from({ length: CARS }, (_, i) => `<button type="button" data-car="${i}" aria-label="Stamp boxcar ${i + 1}">INVOICE<b>${i + 1}</b></button>`).join('');
    say('The Nothing Express is derailing across the map.'); burp(4); shelf('It is derailing now. STAMP THE BOXCARS.');
    timer = setTimeout(() => { const n = done.length; leave(`${n} of ${CARS} stamped. The train apologised to NOBODY.`); }, CROSS_MS); return true;
  };
  train.onclick = e => {
    const b = e.target.closest('[data-car]'); if (!b) return; const was = done; done = stamp(done, Number(b.dataset.car)); if (done === was) return;
    b.classList.add('tr-stamped'); b.textContent = 'DUE FRIDAY'; game.classList.add('stamped'); game.style.setProperty('--stamps', done.length); pivot();
    if (done.length < CARS) return;
    clearTimeout(timer); $('train-horse').hidden = false; $('train-horse').textContent = 'THE CONDUCTOR, A HORSE: “PARTLY INVOICED, CHANCE OF TOWEL.”'; say('Partly invoiced, chance of towel.');
    lines.push(setTimeout(level, 2200), setTimeout(() => { receipts++; store.set('receipts', receipts); leave(`RECEIPT #3:01. DUE FRIDAY, FOREVER. Receipts: ${receipts}.`); }, 4200));
  };
  $('train-flag').onclick = () => { if (!run()) shelf('It cannot stop here right now.'); };
  setInterval(() => { if (document.hidden || document.querySelector('dialog[open]')) return; if (++seconds >= EVERY_S) run(); }, 1000);
  addEventListener('scroll', pivot, { passive: true });
  shelf();
}
