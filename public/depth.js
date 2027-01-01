import { combine, pick, rnd } from './endless.js';
import { send, shared } from './hooks.js';
import { jobAt } from './jobs.js';
import { stable } from './casino.js';
import { burpGood, goodName, readWorld, POCKETS } from './globeworld.js';
// What the names in the five systems do when you touch them. A horse complains, a winner gets printed, a burp gets bottled,
// and everything anybody argues about ends up under one gavel.
export const FULL = 12, PRINTS = 6, SWING_MS = 1600;
export const fresh = () => ({ docket: [], heard: 0, last: '', bottled: 0, horses: {}, prints: [], lean: '' });
const n = x => Number.isSafeInteger(x) && x >= 0, t = x => typeof x === 'string' && x.length > 0 && x.length < 60;
export function readDepth(raw) {
  const f = fresh(); try { const s = JSON.parse(raw); if (n(s.heard)) f.heard = s.heard; if (n(s.bottled)) f.bottled = s.bottled; if (['yes', 'no'].includes(s.lean)) f.lean = s.lean; if (typeof s.last === 'string') f.last = s.last.slice(0, 160);
    if (Array.isArray(s.docket)) f.docket = s.docket.filter(c => (c?.kind === 'invoice' && n(c.no) && t(c.who)) || (['horse', 'appeal'].includes(c?.kind) && t(c.who) && t(c.by))).slice(0, FULL);
    if (s.horses && typeof s.horses === 'object') for (const [k, h] of Object.entries(s.horses)) if (t(k) && n(h?.ran) && n(h.won) && h.won <= h.ran) f.horses[k] = { ran: h.ran, won: h.won, title: TITLES.includes(h.title) ? h.title : '' };
    if (Array.isArray(s.prints)) f.prints = s.prints.filter(p => t(p?.who) && n(p.laps)).slice(0, PRINTS); } catch {} return f;
}
const same = (a, b) => a.kind === b.kind && a.no === b.no && a.who === b.who;
// Each argument is on the list once. A full list takes no more until something has been heard.
export const file = (s, c) => (s.docket.some(x => same(x, c)) || s.docket.length >= FULL ? s : { ...s, docket: [...s.docket, c] });
export const TITLES = ['Moral Winner', 'Sore Loser'];
export const raced = (s, names, winner) => ({ ...s, horses: { ...s.horses, ...Object.fromEntries(names.map(k => { const h = s.horses[k] ?? { ran: 0, won: 0, title: '' }; return [k, { ...h, ran: h.ran + 1, won: h.won + (k === winner ? 1 : 0) }]; })) } });
// Where the gavel hangs, from 0 on the left to 1 on the right. Left is YES, right is NO.
export const swing = (ms, calm) => { const k = (ms % (SWING_MS * 2)) / SWING_MS; return calm ? (k < 1 ? 0.2 : 0.8) : k < 1 ? k : 2 - k; };
export const share = lean => ({ yes: 0.75, no: 0.25 })[lean] ?? 0.5, side = (pos, lean = '') => pos < share(lean);
const WHY = ['for winning on purpose', 'for having a longer face', 'for knowing where the end was', 'for running in a straight line', 'for breathing first', 'for looking back, kindly', 'for using all four legs'];
export const title = (c, heard) => (c.kind === 'invoice' ? `You v. Invoice ${c.no}, from ${c.who}` : c.kind === 'appeal' ? `${c.who} v. the gavel, for landing on it` : `${c.who} v. ${c.by}, ${pick(WHY, heard, 501)}`);
export const asks = c => (c.kind === 'invoice' ? 'Is this invoice made up?' : c.kind === 'appeal' ? 'Should it be stood up straight?' : 'Was the race unfair?');
export function rule(s, yes) {
  const [c, ...docket] = s.docket; if (!c) return [s, null, '']; let next = { ...s, docket, heard: s.heard + 1, lean: '' }, words;
  if (c.kind === 'invoice') words = yes ? `YES. Invoice ${c.no} was made up. Two Ralands back.` : `NO. Invoice ${c.no} is real. It is now owed twice.`;
  else if (c.kind === 'appeal') words = yes ? `YES. ${c.who} is to stand up straight.` : `NO. ${c.who} looks better like that.`;
  else { const h = s.horses[c.who] ?? { ran: 0, won: 0, title: '' }; next = { ...next, horses: { ...s.horses, [c.who]: { ...h, title: TITLES[yes ? 0 : 1] } } }; words = yes ? `YES. ${c.who} is the Moral Winner. ${c.by} keeps the socks.` : `NO. ${c.who} is a Sore Loser. It is on the card.`; }
  return [{ ...next, last: words }, c, words];
}
const FORM = [['I run best', 'I have never run', 'I only run', 'I mostly run', 'I was told to run'], ['downhill', 'towards soup', 'away from the finish', 'on the inside of my coat', 'when nobody claps', 'for legal reasons', 'in a circle, but proudly']];
export const chat = k => combine(k, FORM, p => `${p.join(' ')}.`, lap => ` I have said this ${lap + 1} times.`);
export const card = (k, h) => (h ? `${k}. Won ${h.won} of ${h.ran}.${h.title ? ` ${h.title}.` : ''}` : k);
export const print = (s, who) => (s.prints.some(p => p.who === who) ? s : { ...s, prints: [{ who, laps: 0 }, ...s.prints].slice(0, PRINTS) });
export const laps = k => `${k.toLocaleString('en')} ${k === 1 ? 'lap' : 'laps'}`;
export const waiting = (calls, bottled) => Math.max(0, calls - bottled);
const HORSE = '<svg viewBox="0 0 70 50" aria-hidden="true"><path fill="#fff" stroke="#17121f" stroke-width="3" stroke-linejoin="round" d="M8 46l4-22q10-8 26-4L46 6l6 1 1-5 4 6 9 10-5 5-9-3-3 10 2 16h-7l-3-12H21l-4 12z"/><path fill="none" stroke="#17121f" stroke-width="2" d="M20 26h16M20 31h12"/><circle cx="55" cy="12" r="1.800"/></svg>';
const BURP = '<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#b9e35c" stroke="#17121f" stroke-width="3" stroke-linejoin="round" d="M12 38q-10-4-6-14 0-10 11-10 5-10 16-5 12 0 10 12 6 10-4 15-12 8-27 2z"/><circle cx="19" cy="24" r="2.500"/><circle cx="31" cy="24" r="2.500"/><ellipse cx="25" cy="32" rx="4" ry="3.500" fill="#4d1030"/></svg>';
export function setupDepth({ store, say, burp, office, burpLine, calm, goTo }) {
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)'); let s = readDepth(store.get('depth')), pos = 0, last = null;
  const put = next => { s = next; store.set('depth', JSON.stringify(s)); draw(); }, tile = (pic, words, tap) => { const li = document.createElement('li'), b = document.createElement('button'), w = document.createElement('span'); b.type = 'button'; b.className = 'dp-act'; b.innerHTML = pic; w.textContent = words; b.append(w); b.onclick = () => tap(b); li.append(b); return li; };
  function draw() {
    const c = s.docket[0], court = $('dp-court'); court.hidden = !c && !s.heard; $('dp-case').textContent = c ? title(c, s.heard) : 'The gavel is resting'; $('dp-ask').textContent = c ? `${asks(c)}${s.docket.length > 1 ? ` ${s.docket.length - 1} more waiting.` : ''}` : s.last; $('dp-swing').hidden = $('dp-bang').hidden = !c; $('dp-swing').style.gridTemplateColumns = `${share(s.lean)}fr ${1 - share(s.lean)}fr`;
    const calls = waiting(burpLine.calls(), s.bottled), b = $('dp-burps'); b.hidden = !calls && !s.bottled; $('dp-burp-says').textContent = `${calls.toLocaleString('en')} ${calls === 1 ? 'burp is' : 'burps are'} still on the line. Tap one to bottle it. Bottled: ${s.bottled.toLocaleString('en')}.`; b.querySelector('ol').replaceChildren(...Array.from({ length: Math.min(6, calls) }, (_, i) => tile(BURP, 'Bottle it', () => bottle(i))));
    const p = $('dp-prints'); p.hidden = !s.prints.length; p.querySelector('ol').replaceChildren(...s.prints.map(x => tile(HORSE, `COPY OF ${x.who}. ${laps(x.laps)}.`, el => { const to = s.prints.map(y => (y.who === x.who ? { ...y, laps: y.laps + 1 } : y)), run = !still.matches && !calm(); const go = () => { put({ ...s, prints: to }); tellGoose(`The paper ${x.who} has run ${laps(x.laps + 1)} of the photocopier.`); }; if (!run) return go(); if (el.dataset.run) return; el.dataset.run = '1'; el.animate([{ transform: 'none' }, { transform: 'translateX(70vw) rotate(6deg)' }, { transform: 'translateX(-70vw) rotate(-6deg)', offset: 0.501 }, { transform: 'none' }], 900).onfinish = go; })));
  }
  const tellGoose = w => { $('goose-says').textContent = w; say(w); };
  function bottle(i) { const w = readWorld(store.get('world')); if (waiting(burpLine.calls(), s.bottled) < 1) return; if (w.pockets.length >= POCKETS) { $('dp-burp-says').textContent = 'Your pockets are full. Sell something at the bazaar first. The burp will wait.'; return; } const g = burpGood(s.bottled + 1); store.set('world', JSON.stringify({ ...w, pockets: [...w.pockets, g] })); burp(1 + i); put({ ...s, bottled: s.bottled + 1 }); say(`${goodName(g)}. It is in your pocket. The bazaar will want it.`); }
  // The gavel swings by itself. Wherever it is when you tap is the answer.
  setInterval(() => { if (document.hidden || !s.docket.length || !$('dp-swing').offsetParent) return; pos = swing(Date.now(), still.matches || calm()); $('dp-needle').style.left = `${4 + pos * 82}%`; }, 40);
  $('dp-bang').onclick = () => bang(side(pos, s.lean)); addEventListener('leaning', e => put({ ...s, lean: e.detail.lean }));
  // Filing is answered at once, so whoever filed can say whether it was taken.
  addEventListener('docket', e => { const { case: c } = e.detail, had = s.docket.some(x => same(x, c)), next = file(s, c); e.detail.taken = had || next !== s; if (next !== s) put(next); }); addEventListener('burped', () => draw()); addEventListener('withdraw', e => put({ ...s, docket: s.docket.filter(c => !(c.kind === 'horse' && c.who === e.detail)) })); addEventListener('witness', e => { e.detail.words = bang(true); });
  stable.raced = (names, winner) => { last = { names, winner, done: {} }; put(raced(s, names, winner)); }; stable.card = k => card(k, s.horses[k]); const FIELD = ['Glue Skies', 'Gerald II', 'Left Sock', 'Hoofputin’t', 'A Chair'];
  stable.talk = k => { if (!last || !last.names.includes(k)) return `${k}: “${chat((s.horses[k]?.ran ?? 0) * 5 + k.length)}”`; if (last.done[k]) return k === last.winner ? `${k} is being photocopied. Do not open the lid.` : `${k} has said all it will say without a lawyer.`; last.done[k] = 1;
    if (k === last.winner) { const next = print(s, k); if (next === s) return `${k} walked into the photocopier again. It already has one of those.`; put(next); dispatchEvent(new CustomEvent('goosed')); return `${k} walked into the photocopier. The copy is at the Goose Copier.`; }
    const next = file(s, { kind: 'horse', who: k, by: last.winner }); if (next === s) { return s.docket.length >= FULL ? `The court’s list is full. ${k} is complaining to the fence.` : `${k} has already complained about this.`; } put(next); send('neigh'); return `${k} has filed a complaint about ${last.winner}. It will be heard in the courtroom.`; };
  const bang = yes => { const [next, c, words] = rule(s, yes); if (!c) return ''; burp(2); put(next); if (c.kind === 'invoice') dispatchEvent(new CustomEvent('ruled', { detail: { no: c.no, yes } })); if (c.kind === 'appeal') dispatchEvent(new CustomEvent('appealed', { detail: yes })); dispatchEvent(new CustomEvent('newruling', { detail: { text: words, yes } })); say(words); $('dp-ask').textContent = `${words} ${s.docket.length ? 'Next case.' : ''}`; send('ruling'); return words; };
  shared('depth', raw => { s = readDepth(raw); draw(); });
  // A wire can bang the gavel, run the horses for nothing, or bottle a burp. No socks change hands.
  addEventListener('wirehit', e => {
    const d = e.detail, what = jobAt(d.el); if (what === 'court') d.words = bang(side(swing(Date.now(), still.matches || calm()), s.lean)) || 'The gavel fell. Nobody was arguing.';
    if (what === 'horses') { const k = Object.values(s.horses).reduce((a, h) => a + h.ran, 0), winner = FIELD[Math.floor(rnd(k, 701) * 5)], sore = FIELD.find((x, i) => x !== winner && i >= k % 3) ?? FIELD[0]; let next = raced(s, FIELD, winner); const was = next; next = file(next, { kind: 'horse', who: sore, by: winner }); put(next); d.words = next === was ? `They ran without you. ${winner} won.` : `${winner} won. ${sore} is suing.`; send('neigh'); }
    if (what === 'burps' && d.from !== 'vend') { const had = s.bottled; bottle(0); d.words = s.bottled > had ? `Bottled Burp No. ${s.bottled}.` : waiting(burpLine.calls(), s.bottled) ? 'Your pockets are full of burps.' : 'The line is quiet. Too quiet.'; }
  });
  // A sheet in the goose's tray is a door to the room it copies.
  $('copies').addEventListener('click', e => { const room = e.target.closest('[data-copy]')?.dataset.copy; if (room) goTo(room); });
  draw();
}
