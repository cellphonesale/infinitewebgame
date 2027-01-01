// The 2:38 Sock Shredder eats a photocopy of your newest invoice. The original is fine. The Toad handles the paperwork.
export const EVERY_S = 158, FIRST = 2785, PEGS = 8, PRICE = 3n, GOAL = 8;
export const dry = () => ({ notices: 0, line: [], lefts: 0 });
export const ankle = n => (n === 1 ? 61 : 12 + (n * 37) % 87);
export const notice = (n, invoice) => `THE TOAD → YOU: Sock Notice ${FIRST + n - 1}. A photocopy of invoice ${invoice} has been eaten. Your invoice is now ${ankle(n)}% ankle.`;
export const shred = s => (s.line.length >= PEGS ? s : { ...s, notices: s.notices + 1, line: [...s.line, s.notices + 1] });
export const unpeg = (s, id) => (s.line.includes(id) ? { ...s, line: s.line.filter(x => x !== id), lefts: s.lefts + 1 } : s);
// The judge kept one. It is written off, and the line says so for good.
export const lose = (s, id) => (s.line.includes(id) ? { ...s, line: s.line.filter(x => x !== id), lost: (s.lost ?? 0) + 1 } : s);
export const solvent = s => s.lefts >= GOAL;
export function readLine(raw) {
  try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.notices) && n(s.lefts) && Array.isArray(s.line) && s.line.length <= PEGS && new Set(s.line).size === s.line.length && s.line.every(x => n(x) && x > 0 && x <= s.notices) && (s.lost === undefined || n(s.lost)) && s.lefts + s.line.length + (s.lost ?? 0) === s.notices) return { notices: s.notices, line: s.line, lefts: s.lefts, ...(s.lost ? { lost: s.lost } : {}) }; } catch {}
  return dry();
}
const COLOURS = [['#d3222a', '#ffe94d'], ['#3b5ba8', '#fff6e6'], ['#4c9a52', '#f2b3bd'], ['#8a4fb0', '#9fd37a'], ['#e07b1f', '#2a1f3d'], ['#2b8f8f', '#fff6e6'], ['#d96a8a', '#3b5ba8']];
export function drawSock(id) {
  const [a, b] = COLOURS[id % COLOURS.length], gap = 7 + (id * 5) % 6; let stripes = '';
  for (let y = 18; y < 52; y += gap) stripes += `<path stroke="${b}" stroke-width="${3 + id % 3}" d="M15 ${y}h27"/>`;
  return `<svg viewBox="0 0 64 84" aria-hidden="true"><path stroke="#2a1f3d" stroke-width="5" stroke-linecap="round" d="M28 0v12"/><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="${a}" d="M14 8h29v40l15 15q7 16-10 18-14 0-34-22z"/></g>${stripes}<path fill="none" stroke="#2a1f3d" stroke-width="3" d="M14 8h29v40l15 15q7 16-10 18-14 0-34-22z"/></svg>`;
}
export function setupShredder238({ store, say, burp, office, calm }) {
  const $ = id => document.getElementById(id), row = $('washing');
  let s = readLine(store.get('washing')), seconds = 0;
  const show = text => {
    row.replaceChildren(...s.line.map(id => { const b = document.createElement('button'); b.type = 'button'; b.className = 'peg-sock'; b.dataset.sock = id; b.setAttribute('aria-label', `Sock ${FIRST + id - 1}. Pay 3 Ralands.`); b.innerHTML = drawSock(id); return b; }));
    row.hidden = !s.line.length; $('washing-says').textContent = text ?? (s.notices ? `Left socks: ${s.lefts}${solvent(s) ? '' : ` of ${GOAL}`}. A sock costs 3 Ralands.${s.lost ? ` Kept by the judge: ${s.lost}.` : ''}` : 'The Toad’s washing line is empty. Print an invoice and wait.');
    $('solvency').hidden = !solvent(s);
  };
  const save = () => store.set('washing', JSON.stringify(s));
  const eat = () => { const was = s, invoice = office.newest(); if (!invoice) return; s = shred(s); if (s === was) return show('The line is full. The shredder is waiting politely.'); save(); office.post(notice(s.notices, invoice)); show(); say(`Sock Notice ${FIRST + s.notices - 1}. Your invoice is now ${ankle(s.notices)}% ankle.`); };
  row.onclick = e => {
    const id = Number(e.target.closest('[data-sock]')?.dataset.sock); if (!s.line.includes(id)) return;
    if (!office.pay(PRICE)) return show('That is 3 Ralands. You do not have 3 Ralands.');
    const was = solvent(s); s = unpeg(s, id); save(); burp(2);
    const text = solvent(s) && !was ? 'Eight left socks! The Toad has printed your certificate.' : `It came back as a LEFT sock. It is always left. Left socks: ${s.lefts}.`; show(text); say(text);
  };
  setInterval(() => { if (calm() || document.hidden || document.querySelector('dialog[open]') || !office.newest() || ++seconds < EVERY_S) return; seconds = 0; eat(); }, 1000);
  addEventListener('exhibit', e => { const was = s; s = lose(s, e.detail.id); if (s === was) return; e.detail.taken = true; save(); show(); });
  addEventListener('socked', e => { const was = s; s = unpeg(s, e.detail.id); if (s === was) return; save(); show(`The judge returned one. Left socks: ${s.lefts}.`); });
  show(); return { eat };
}
