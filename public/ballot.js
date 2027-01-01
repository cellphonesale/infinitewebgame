import { critter, pick, rnd } from './endless.js';
import { send, shared } from './hooks.js';
// Forty-one horses vote on every ruling. Forty say neigh. One does not, and it is in there somewhere.
export const HERD = 41, WIDE = 7, CELL = 20, NEAR = 1.3;
export const fresh = () => ({ no: 0, text: '', yes: false, over: false, found: false, end: '', poked: 0, carried: 0, all: 0 });
const n = x => Number.isSafeInteger(x) && x >= 0;
export function readBallot(raw) { const f = fresh(); try { const s = JSON.parse(raw); for (const k of ['no', 'poked', 'carried', 'all']) if (n(s[k])) f[k] = s[k]; if (typeof s.text === 'string') f.text = s.text.slice(0, 200); for (const k of ['yes', 'over', 'found']) f[k] = s[k] === true; if (['40', '41'].includes(s.end)) f.end = s.end; } catch {} return f; }
// A new ruling starts a new vote. If the last one was never looked at, it is simply history now.
export const ruled = (s, text, yes) => ({ ...s, no: s.no + 1, text, yes, over: s.no > 0 && s.yes !== yes, found: false, end: '' });
export const quiet = no => Math.floor(rnd(no, 901) * HERD), spot = i => [CELL * (i % WIDE) + CELL / 2, CELL * Math.floor(i / WIDE) + CELL / 2];
// A thumb is wider than a horse, so near enough is found.
export function touched(x, y, no) { const [a, b] = spot(quiet(no)), d = Math.hypot(x - a, y - b) / CELL; return d <= NEAR ? 'found' : Math.abs(x - a) > Math.abs(y - b) ? (x < a ? 'right' : 'left') : y < b ? 'down' : 'up'; }
export const voted = no => `${pick(['soup', 'the other ruling', 'Tuesday', 'itself, twice', 'a longer table', 'nobody, loudly', 'the goose', 'a window seat'], no, 902)}`;
export const settle = (s, end) => (!s.no || s.end ? s : { ...s, end, carried: s.carried + (end === '40' ? 1 : 0), all: s.all + (end === '41' ? 1 : 0) });
const HORSE = (i, odd) => { const [x, y] = spot(i); return `<g transform="translate(${x - 9} ${y - 9})${odd ? ' translate(18 0) scale(-1 1)' : ''}"><path fill="${['#c98a4b', '#8a5a3c', '#e2b27a', '#a9734a'][i % 4]}" stroke="#140c26" stroke-width="1.300" stroke-linejoin="round" d="M2 18l1-8q4-3 8-2l2-6 2 1 1-1 1 3 2 4-2 1-2-1v9h-2l-1-4H6l-1 4z"/>${odd ? '' : '<path stroke="#140c26" stroke-width="1" d="M16.500 2l2-2M17.500 4h2.500"/>'}</g>`; };
export const herd = (no, all) => `<svg viewBox="0 0 ${WIDE * CELL} ${Math.ceil(HERD / WIDE) * CELL}" aria-hidden="true">${Array.from({ length: HERD }, (_, i) => HORSE(i, !all && i === quiet(no))).join('')}</svg>`;
export function setupBallot({ store, say, burp, office, company }) {
  const $ = id => document.getElementById(id); let s = readBallot(store.get('ballot')), word = ''; const put = next => { s = next; store.set('ballot', JSON.stringify(s)); draw(); }, tell = t => { word = t; $('bt-says').textContent = t; say(t); };
  function draw() {
    $('bt-box').hidden = !s.no; if (!s.no) return; $('bt-last').textContent = `Ruling ${s.no}: ${s.text}${s.over ? ` This overturns ruling ${s.no - 1}.` : ''}`; const key = `${s.no}/${s.end}`; if ($('bt-herd').dataset.key !== key) { $('bt-herd').dataset.key = key; $('bt-herd').innerHTML = herd(s.no, s.end === '41'); }
    $('bt-tally').textContent = s.end === '41' ? 'Count: 41 to 0' : 'Count: 40 to 1'; $('bt-says').textContent = word || (s.end ? 'The vote is over. They will vote again after the next ruling.' : 'Forty neighs. One horse is quiet. Find it.'); $('bt-lobby').hidden = $('bt-carry').hidden = !s.found || !!s.end;
  }
  const find = () => { if (s.end) return tell('They have voted. They are having a sit down.'); const new_ = !s.found; if (new_) put({ ...s, found: true }); tell(`Found it. It voted for ${voted(s.no)}.`); if (new_) dispatchEvent(new CustomEvent('quietfound')); };
  $('bt-herd').onclick = e => { const r = $('bt-herd').querySelector('svg').getBoundingClientRect(); if (!e.detail || s.found || s.end) return find(); const k = $('bt-herd').querySelector('svg').getScreenCTM?.()?.inverse(), p = k ? new DOMPoint(e.clientX, e.clientY).matrixTransform(k) : { x: (e.clientX - r.left) / r.width * WIDE * CELL, y: (e.clientY - r.top) / r.height * 120 }, at = touched(p.x, p.y, s.no); if (at === 'found') return find(); burp(1); tell(`NEIGH. Not this one. It is looking ${at}.`); };
  $('bt-tally').onclick = () => tell(`You counted the ballots again. ${s.end === '41' ? '41 to 0' : '40 to 1'}. Carried so far: ${s.carried}. Unanimous: ${s.all}.`);
  // Forty to one is enough. Forty-one to nothing wakes things up.
  const end = how => { const next = settle(s, how); if (next === s) return ''; put(next); if (how === '41') { company.gift(600); dispatchEvent(new CustomEvent('unanimous')); } else company.gift(60); send('vote'); return how === '41' ? 'Neigh. 41 to 0. My Company stood up and worked ten minutes at once, and Button 362 has been promoted.' : 'Carried, 40 to 1. My Company worked one minute out of respect.'; };
  $('bt-lobby').onclick = () => { if (s.end) return; if (!office.pay(1n)) return tell('It wants one Raland. You have none. It respects that.'); tell(end('41')); }; $('bt-carry').onclick = () => { const t = end('40'); if (t) tell(t); };
  addEventListener('newruling', e => { word = ''; put(ruled(s, e.detail.text, e.detail.yes)); });
  addEventListener('wirehit', e => { if (!e.detail.el.closest('#bt-box')) return; e.detail.words = end('40') || 'The horses have nothing to vote on.'; });
  shared('ballot', raw => { s = readBallot(raw); word = ''; draw(); }); draw();
  // What Button 362 thinks of the newest ruling. Once each.
  return { has: () => s.no > 0, react: () => { if (!s.no || s.poked >= s.no) return ''; put({ ...s, poked: s.no }); company.gift(30); return `It opened one eye at ruling ${s.no} and said “${s.yes ? 'sustained' : 'over my dead pillow'}”. Then it closed it. My Company worked thirty seconds in fright.`; } };
}
