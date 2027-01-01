import { critter, pick } from './endless.js';
import { hum, send, shared } from './hooks.js';
import { title, readDepth } from './depth.js';
import { BURPS, goodName, readWorld } from './globeworld.js';
import { LEDGES } from './town.js';
import { readRoom } from './mailroom.js';
// The town remembers what you did to it. Everything here hangs on a building, so it floats when the building floats.
// Piles do not get longer. They turn into something worse: a few, then a heap, then a landmark.
export const SHEETS = 3, GEESE = 7, PILE = 3, SIGNS = 2, SLOTS = LEDGES.flat().map(([id]) => id);
export const fresh = () => ({ sheets: [], paper: 0, geese: 0, tilt: null, opened: 0, door: '' });
const n = x => Number.isSafeInteger(x) && x >= 0;
export function readAfter(raw) { const f = fresh(); try { const s = JSON.parse(raw); if (n(s.geese)) f.geese = s.geese; if (n(s.opened)) f.opened = s.opened; if (n(s.paper)) f.paper = s.paper; if (typeof s.door === 'string') f.door = s.door.slice(0, 40); if (Array.isArray(s.sheets)) f.sheets = s.sheets.filter(p => SLOTS.includes(p?.on) && n(p.no)).slice(0, SHEETS); if (SLOTS.includes(s.tilt?.on) && Number.isFinite(s.tilt.by) && Math.abs(s.tilt.by) <= 9) f.tilt = { on: s.tilt.on, by: s.tilt.by }; } catch {} return f; }
// A new sheet goes on a roof with no sheet. When every place is taken the oldest one blows away.
export const slap = (s, no) => { const free = SLOTS.filter(r => !s.sheets.some(p => p.on === r)); return { ...s, paper: s.paper + 1, sheets: [{ on: pick(free, no, 601), no }, ...s.sheets].slice(0, SHEETS) }; };
export const queue = s => ({ ...s, geese: s.geese + 1 });
export const knock = (s, k) => ({ ...s, tilt: { on: pick(SLOTS.filter(r => r !== s.tilt?.on), k, 602), by: (k % 2 ? -1 : 1) * (4 + k % 4) } });
// What can be taken out of a heap. It goes down by one heap's worth, and may fall back a stage.
export const scoop = (s, k) => (s[k] < HEAP ? s : { ...s, [k]: s[k] - HEAP });
export const peel = (s, on) => { const p = s.sheets.find(x => x.on === on); return p ? [{ ...s, sheets: s.sheets.filter(x => x !== p) }, p] : [s, null]; };
export const bottles = pockets => pockets.filter(g => g > BURPS);
export const HEAP = 10, LANDMARK = 50, stage = k => (k >= LANDMARK ? 3 : k >= HEAP ? 2 : k > 0 ? 1 : 0);
// The horses waiting to be heard, with the words the court will read out.
export const signs = d => d.docket.map((c, i) => [c, title(c, d.heard + i)]).filter(([c]) => c.kind === 'horse');
const L = 'stroke="#140c26" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"';
const SHEET = no => `<svg viewBox="0 0 70 58" aria-hidden="true"><g ${L}><path fill="#fff" d="M4 8l58-6 5 44-9 1-3 8-10-5-38 5z"/><path fill="none" stroke-width="2" d="M13 18l38-4M14 26l30-3"/></g><g transform="rotate(-9 36 40)"><rect x="12" y="30" width="48" height="16" fill="#ffd9de" stroke="#c01226" stroke-width="3"/><text x="36" y="43" text-anchor="middle" font-size="13" font-family="Impact,'Arial Narrow',sans-serif" fill="#c01226">NEARLY</text></g><text x="45" y="12" font-size="9" font-weight="700" fill="#140c26">${no}</text></svg>`;
const GOOSE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" stroke="#140c26" stroke-width="2" stroke-linejoin="round" d="M2 16q5 6 13 4 5-3 3-8V6q0-3-3-3t-3 3v5q-5 0-10 5z"/><path fill="#ff9a2e" stroke="#140c26" stroke-width="1.400" d="M18 5l5 2-5 2z"/><circle cx="15.500" cy="5.800" r="1.200"/></svg>`;
const BOTTLE = k => `<svg viewBox="0 0 24 40" aria-hidden="true"><g ${L}><path fill="#b98a5a" d="M9 2h6v7H9z"/><path fill="hsl(${70 + k * 37 % 60} 85% 66%)" d="M8 9h8v6q6 4 6 11v11H2V26q0-7 6-11z"/><path fill="#fff" stroke-width="1.800" d="M4 24h16v9H4z"/></g><text x="12" y="31.500" text-anchor="middle" font-size="7.500" font-weight="700">BRP</text></svg>`;
const TOWER = `<svg viewBox="0 0 60 70" aria-hidden="true">${[[2, 46], [20, 47], [38, 46], [11, 28], [29, 28], [20, 9]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.92)"><path fill="#fff" stroke="#140c26" stroke-width="2.400" stroke-linejoin="round" d="M2 16q5 6 13 4 5-3 3-8V6q0-3-3-3t-3 3v5q-5 0-10 5z"/><path fill="#ff9a2e" stroke="#140c26" stroke-width="1.400" d="M18 5l5 2-5 2z"/><circle cx="15.500" cy="5.800" r="1.200"/></g>`).join('')}</svg>`;
const JUDGE = `<svg viewBox="0 0 70 84" aria-hidden="true"><g ${L}><path fill="#fff" d="M6 60q16 22 42 14 14-8 8-28V22q0-14-12-14T32 22v20Q16 42 6 60z"/><path fill="#ff9a2e" d="M56 20l13 6-13 5zM26 76v7h-7M42 76v7h-7"/><path fill="#e9e4d4" d="M30 34q-8-2-6-10-4-8 4-12Q30 0 44 2q14-2 15 10 4 6-2 8-8-8-20-4 2 8-2 10 2 8-5 8z"/><path fill="#1b1b2e" d="M14 58q14-4 20 6-10 12-22 2z"/></g><circle cx="49" cy="20" r="2.300"/></svg>`;
const DRIFT = `<svg viewBox="0 0 100 34" aria-hidden="true"><g ${L}><path fill="#fff" d="M2 33q10-20 24-16 8-16 24-9 14-10 24 6 16-2 24 19z"/><path fill="#fff" d="M14 20l18-5 4 9-18 5zM44 10l17 3-3 10-17-3zM68 16l16 2-2 10-16-2z"/></g></svg>`;
const DUNE = `<svg viewBox="0 0 110 84" aria-hidden="true"><g ${L}><path fill="#ff9a2e" d="M66 12l26 7-26 8z"/><path fill="#fff" d="M2 82q6-30 24-36Q34 8 58 6q14 0 16 20 22 10 34 56z"/><path fill="#f4f0ff" d="M18 52l20-6 5 11-20 6zM46 30l20 3-3 12-20-3zM66 56l20-4 4 11-20 5zM34 66l19 3-2 9-19-3z"/></g><circle cx="61" cy="17" r="2.600"/><g transform="rotate(-8 50 52)"><rect x="33" y="45" width="40" height="13" fill="#ffd9de" stroke="#c01226" stroke-width="2.600"/><text x="53" y="55.500" text-anchor="middle" font-size="11" font-family="Impact,'Arial Narrow',sans-serif" fill="#c01226">NEARLY</text></g></svg>`;
const CRATE = k => `<svg viewBox="0 0 46 46" aria-hidden="true"><g ${L}><path fill="#a8e05a" d="M8 20V9l3-6h4l3 6v11zM20 20V7l3-6h4l3 6v13zM31 20V10l3-6h3l3 6v10z"/><path fill="#b9803f" d="M2 18h42v26H2z"/><path fill="none" d="M2 31h42"/></g><rect x="13" y="23" width="20" height="16" fill="#fff" stroke="#140c26" stroke-width="2"/><text x="23" y="35.500" text-anchor="middle" font-size="12" font-weight="700">${k}</text></svg>`;
const FOG = big => `<svg viewBox="0 0 100 40" aria-hidden="true"><path fill="#b9e35c" fill-opacity=".72" stroke="#4d7a17" stroke-width="2" d="M6 38q-8-12 6-16 2-14 18-10 8-14 24-5 14-6 18 7 16-2 16 12 10 4 4 12z"/>${big ? '<circle cx="38" cy="22" r="3.500"/><circle cx="58" cy="22" r="3.500"/><path fill="#4d1030" d="M40 29q9 9 18 0z"/>' : ''}</svg>`;
const PICKET = k => `<svg viewBox="0 0 60 64" aria-hidden="true"><g ${L}><path fill="#c98a4b" d="M8 62l3-22q10-8 22-4l8-16 6 1 1-5 4 6 7 10-5 5-8-3-2 10 1 18h-6l-3-13H20l-5 13z"/><path fill="#8a5a3c" d="M25 2h3v40h-3z"/><path fill="#ffe94d" d="M1 1h52v25H1z"/></g><text x="27" y="19" text-anchor="middle" font-size="12.5" font-family="Impact,'Arial Narrow',sans-serif" fill="#c01226">${k} NEIGHS</text></svg>`;
const HORSE = `<svg viewBox="0 0 60 64" aria-hidden="true"><g ${L}><path fill="#c98a4b" d="M8 62l3-22q10-8 22-4l8-16 6 1 1-5 4 6 7 10-5 5-8-3-2 10 1 18h-6l-3-13H20l-5 13z"/><path fill="#8a5a3c" d="M25 2h3v40h-3z"/><path fill="#fff" d="M4 2h42v20H4z"/></g><path fill="none" stroke="#c01226" stroke-width="3" d="M9 9h32M9 15h22"/><circle cx="50" cy="26" r="1.600"/></svg>`;
export function setupAftermath({ store, say, burp, goTo, calm, office, company, burpLine }) {
  const $ = id => document.getElementById(id), town = $('town'), still = matchMedia('(prefers-reduced-motion: reduce)'); let s = readAfter(store.get('aftermath')), key = '', fell = false; const put = next => { const up = ['paper', 'geese', 'opened'].some(k => stage(next[k]) > Math.max(1, stage(s[k]))); s = next; store.set('aftermath', JSON.stringify(s)); draw(); if (up) rise(); }, rise = () => { send('landmark'); shout('Something in the town has got worse. Go and look.'); };
  const at = id => town.querySelector(`.tw-mark[data-goes="${id}"]`), hang = (id, cls, html, act) => { const m = at(id); if (!m) return; const i = document.createElement('i'); i.className = `tw-af ${cls}`; i.innerHTML = html; if (act) i.dataset.act = act; m.insertBefore(i, m.lastElementChild); return i; };
  const shout = t => { $('tw-score').textContent = t; say(t); };
  function draw() {
    const d = readDepth(store.get('depth')), held = bottles(readWorld(store.get('world')).pockets), horses = signs(d), now = JSON.stringify([s, held, horses.map(x => x[1])]); if (now === key) return; key = now;
    town.querySelectorAll('.tw-af').forEach(x => x.remove()); town.querySelectorAll('.tw-mark').forEach(m => { m.querySelector('svg').style.rotate = ''; });
    for (const p of s.sheets) hang(p.on, 'tw-af-sheet', SHEET(p.no), 'sheet'); const P = stage(s.paper), G = stage(s.geese), O = stage(s.opened), R = stage(d.heard); if (P > 1) hang('goose', `tw-af-paper tw-af-p${P}`, P > 2 ? DUNE : DRIFT, 'paper'); if (O > 1) hang('burpline', 'tw-af-fog', FOG(O > 2), 'fog');
    if (s.geese) hang('debate', 'tw-af-geese', G > 2 ? JUDGE : G > 1 ? TOWER : GOOSE.repeat(Math.min(GEESE, s.geese)), 'geese').classList.add(`tw-af-g${G}`);
    if (horses.length) hang('debate', 'tw-af-horse', horses.length > SIGNS ? PICKET(horses.length) : HORSE.repeat(horses.length), 'horse');
    if (held.length) hang('burpline', 'tw-af-pile', held.length > PILE ? CRATE(held.length) : held.map((g, i) => BOTTLE(i)).join(''), 'pile');
    if (s.tilt && at(s.tilt.on)) { at(s.tilt.on).querySelector('svg').style.rotate = `${s.tilt.by * (1 + (R > 1) + (R > 2))}deg`; hang(s.tilt.on, 'tw-af-fallen', [1, 2, 3, 4, 5].slice(0, 2 + Math.max(1, R)).map(k => critter(k * 31 + Math.abs(s.tilt.by))).join(''), 'fallen'); }
  }
  // A ruling is felt in the town. If you are not looking, it waits until you are.
  const seen = () => document.body.dataset.tab === 'home' && document.body.dataset.in === 'town' && !document.querySelector('dialog[open]') && !document.hidden;
  const jump = () => { const m = s.tilt && at(s.tilt.on); if (!fell || !m || !seen()) return; const r = m.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 70) return; fell = false; if (still.matches || calm()) return; m.querySelector('svg').animate([{ translate: '0 0' }, { translate: '0 -46px', rotate: '-14deg' }, { translate: '0 0', rotate: '9deg' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 800, easing: 'ease-out' }); m.querySelector('.tw-af-fallen')?.animate([{ translate: '0 -60px', rotate: '300deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 900, easing: 'ease-in' }); burp(2); };
  addEventListener('goosed', e => { const next = queue(s); put(e.detail?.no ? slap(next, e.detail.no) : next); send('goosed'); });
  addEventListener('idle', e => { if (e.detail === 'ruling') { const k = readDepth(store.get('depth')).heard; fell = true; put(knock(s, k)); if (stage(k) > Math.max(1, stage(k - 1))) rise(); } });
  addEventListener('appealed', e => { if (!s.tilt) return; put({ ...s, tilt: e.detail ? null : { ...s.tilt, by: -s.tilt.by } }); });
  const signOf = id => at(id)?.lastElementChild.textContent ?? 'A building', file = c => { const ask = { case: c, taken: false }; dispatchEvent(new CustomEvent('docket', { detail: ask })); return ask.taken; };
  const ACT = {
    sheet(on) { const [next, p] = peel(s, on); if (!p) return draw(); const wall = readRoom(store.get('mailroom')).album.find(x => x.no === p.no); put(next); burp(1); if (p.no % 2 || !wall || !file({ kind: 'invoice', no: p.no, who: 'the roof' })) { office.earn(1n); return shout(`You peeled it off ${signOf(on)}. There was a Raland asleep under it.`); } shout(`You peeled it off ${signOf(on)}. Invoice ${p.no} was under it, unpaid. It has gone to court.`); },
    paper() { const next = scoop(s, 'paper'); if (next === s) return draw(); put(queue(next)); company.gift(180); burp(3); shout(`You ran ${HEAP} sheets back through the photocopier. Out came one goose and three minutes of work for your company.`); },
    fog() { const next = scoop(s, 'opened'); if (next === s) return draw(); put(next); burpLine.give(); burp(5); shout('You swept the fog into the phone. That is one more burp on the line, ready to bottle.'); },
    geese() { const d = { words: '' }; if (!readDepth(store.get('depth')).docket.length) return shout('The goose would like to give evidence. Nobody is arguing yet.'); put({ ...s, geese: s.geese - 1 }); dispatchEvent(new CustomEvent('witness', { detail: d })); shout(`A goose gave evidence. It said “honk”. ${d.words}`); },
    fallen() { const who = s.tilt && signOf(s.tilt.on); if (!who) return draw(); shout(file({ kind: 'appeal', who: who.slice(0, 50), by: 'the gavel' }) ? `The workers of ${who} are appealing. It will be heard in the courtroom.` : 'The court’s list is full. They will stay lying down.'); },
  };
  // The pile and the horse are on top of a building, and answer for themselves.
  town.addEventListener('click', e => {
    const act = e.target.closest?.('[data-act]')?.dataset.act; if (!act || town.classList.contains('tw-loose')) return; e.stopImmediatePropagation(); e.preventDefault();
    if (act === 'horse') { const all = signs(readDepth(store.get('depth'))); if (!all.length) return draw(); if (!s.door) { const k = all[0][0].who; dispatchEvent(new CustomEvent('withdraw', { detail: k })); store.set('horses', (Number(store.get('horses')) || 0) + 1); put({ ...s, door: k }); return shout(`${k} dropped the case and walked into the Portrait of a door. It accepts one horse. That was it.`); } shout(`The Portrait of a door is full of ${s.door}. ` + `The sign says: “${all[0][1]}.” ${all.length === 1 ? 'It is' : `${all.length} horses are`} waiting for the gavel.`); return goTo('debate'); }
    if (ACT[act]) return ACT[act](e.target.closest('.tw-mark').dataset.goes);
    const w = readWorld(store.get('world')), g = bottles(w.pockets).at(-1); if (!g) return draw(); const i = w.pockets.lastIndexOf(g); store.set('world', JSON.stringify({ ...w, pockets: w.pockets.filter((_, k) => k !== i) })); burp(7); if (!still.matches && !calm()) town.animate([{ translate: '0 0' }, { translate: '-9px 4px' }, { translate: '8px -5px' }, { translate: '-4px 2px' }, { translate: '0 0' }], 420); put({ ...s, opened: s.opened + 1 }); send('uncorked'); shout(`You uncorked ${goodName(g)}. It had been waiting. Hum ${Math.round(hum())}%. Uncorked so far: ${s.opened.toLocaleString('en')}.`);
  }, true);
  shared('aftermath', raw => { s = readAfter(raw); draw(); });
  const has = { stamped: () => readRoom(store.get('mailroom')).album.length > 0, goosed: () => s.geese > 0, neigh: () => Object.keys(readDepth(store.get('depth')).horses).length > 0, uncorked: () => s.opened > 0 || bottles(readWorld(store.get('world')).pockets).length > 0, ruling: () => readDepth(store.get('depth')).heard > 0, landmark: () => s.geese + s.opened > 0 || readDepth(store.get('depth')).heard > 0 };
  draw(); setInterval(() => { if (!seen()) return; draw(); jump(); }, 600);
  // They can be pinned once there is one of them to pin.
  return { has: id => !!has[id]?.() };
}
export const FACES = { stamped: SHEET(1), goosed: TOWER, neigh: HORSE, uncorked: BOTTLE(1), ruling: '<svg viewBox="0 0 50 50" aria-hidden="true"><g stroke="#140c26" stroke-width="3" stroke-linejoin="round"><path fill="#8a5a3c" d="M8 12l18-8 8 16-18 8zM24 22l6-3 16 22-6 5z"/><path fill="#c9a6ff" d="M4 40h24v7H4z"/></g></svg>', landmark: JUDGE };
