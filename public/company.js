import { rnd, pick, combine, critter, log, add, take, say as money, NONE } from './endless.js';
import { none, readStaff, tick, lie, wake, setupStaff } from './staff.js';
import { lift, send, shared, sulking } from './hooks.js';
// My Company. Every floor, memo, name and owner is made from a number, and there is always a next number.
const FIRST = ['Damp', 'Backwards', 'Emergency', 'Ceremonial', 'Unlicensed', 'Left-Handed', 'Sleepy', 'Forbidden', 'Second-Hand', 'Haunted', 'Inflatable', 'Regional', 'Edible', 'Apologetic', 'Magnetic', 'Overdue', 'Tiny', 'Confidential', 'Musical'], THING = ['Spoon', 'Soup', 'Ladder', 'Cloud', 'Trouser', 'Pigeon', 'Lid', 'Applause', 'Gravel', 'Birthday', 'Elbow', 'Fog', 'Biscuit', 'Silence', 'Doorbell', 'Moustache', 'Puddle', 'Shadow', 'Custard', 'Whistle', 'Carpet', 'Echo', 'Yawn'], DEPT = ['Department', 'Polishing', 'Insurance', 'Rehearsals', 'Storage', 'Complaints', 'Farm', 'Laboratory', 'Returns', 'Choir', 'Rescue', 'Academy', 'Exchange', 'Repairs', 'Tasting', 'Embassy', 'Wrestling'];
export const floorName = k => (k === 0 ? 'Spoon Polishing' : combine(k, [THING, DEPT, FIRST], ([t, d, f]) => `${f} ${t} ${d}`));
const COMPANY = ['Bramble', 'Ottertooth', 'Plimsoll', 'Grumbold', 'Wexley', 'Snoutworth', 'Mumblethorpe', 'Quandary', 'Fizzgig', 'Underhat', 'Lopsided'], AND = ['& Nephew', '& Nobody', '& the Other One', '& Sons (Borrowed)', 'Brothers, Unrelated', '& Goose', 'and Partners in Crime'], KIND = ['Ltd.', 'Worldwide', 'Holdings', 'Until Further Notice', 'of the North', 'Unlimited', '(Under New Management)', 'and Café'];
export const companyName = era => combine(era, [COMPANY, AND, KIND]);
// A floor that grows keeps being promoted. The titles go round, and then they start stacking.
const RANK = ['', 'Senior', 'Grand', 'Royal', 'Galactic', 'Unstoppable', 'Mythical', 'Final'];
export const rank = n => { const r = Math.floor(n / 25); return r < RANK.length ? RANK[r] : `${RANK[1 + (r - 1) % 7]}, ${Math.floor((r - 1) / 7) + 1} times over,`; };
// How each floor is wrong. Seven ways, and the colours never line up the same way twice.
export const WRONG = ['plain', 'sideways', 'flooded', 'night', 'ceiling', 'slope', 'parade'];
export const wrongOf = k => WRONG[k % WRONG.length];
// Costs and wages are powers of ten. Every floor costs about eleven times the last one, for ever.
export const GROW = Math.log10(1.13);
export const costOf = (k, n) => log(12) + k * 1.05 + n * GROW;
export const costMany = (k, n, m) => costOf(k, n) + Math.log10((10 ** (GROW * Math.min(m, 3000)) - 1) / (1.13 - 1)) + Math.max(0, m - 3000) * GROW;
export const canBuy = (k, n, purse) => { if (purse < costOf(k, n)) return 0; const d = purse - costOf(k, n); return Math.max(1, Math.floor((d > 15 ? d + Math.log10(0.13) : Math.log10(1 + 0.13 * 10 ** d)) / GROW + 1e-9)); };
export const wage = (k, n) => (n ? log(0.9) + k * 0.94 + log(n) + Math.floor(n / 25) * Math.log10(2) : NONE);
export const shareBonus = shares => add(0, shares - 1);
export const rate = s => s.floors.reduce((sum, n, k) => add(sum, wage(k, n)), NONE) + shareBonus(s.shares) + Math.log10(1 + s.filed * 0.02);
// Selling the company to yourself. Worth it from a million, and worth more every time.
export const offer = s => { const v = (s.made - 6) / 2.4; return v < 0 ? NONE : Math.max(0, v); };
const DO_A = ['Replace the chairs with soup', 'Promote the plant', 'Put the stairs on the roof', 'Paint the customers', 'Send everybody to the wrong building', 'Hold the meeting underwater', 'Let the pigeons vote', 'Move Monday', 'Bury the photocopier with honours', 'Hire a second sun'], DO_B = ['Say nothing and nod', 'Blame the carpet', 'Ask the lift', 'Sell the echo', 'Apologise to the fog', 'Count the spoons again', 'Wear the big hat', 'Open a window in the floor', 'Invoice the moon', 'Call it a festival'];
export const memo = n => ({ n, from: combine(n, [['The Chairman’s', 'A Concerned', 'Your Own', 'The Night', 'An Unpaid', 'The Former', 'Somebody’s'], ['Elbow', 'Plant', 'Understudy', 'Lift', 'Uncle', 'Umbrella', 'Goose', 'Shadow', 'Accountant']]), choices: [[pick(DO_A, n, 1), n % 2 ? 'hire' : 'boost'], [pick(DO_B, n, 2), n % 3 ? 'pay' : n % 2 ? 'boost' : 'hire']] });
export const WHAT = { boost: 'Everything ×3 for a minute', pay: 'Ten minutes’ pay, now', hire: 'Five free hires on the newest floor' };
export const MEMO_S = 35, BOOST_MS = 60000, FREE = 5;
export const start = (now = 0) => ({ purse: log(5), made: NONE, floors: [0], shares: NONE, era: 0, filed: 0, memos: 0, boost: 0, at: now, ...none() });
// Time passes the same way whether you were here or not. A clock that went backwards is worth nothing.
export function pass(s, now) {
  const dt = (now - s.at) / 1000; if (!(dt > 0)) return { ...s, at: now }; const r = rate(s), boosted = Math.max(0, Math.min(now, s.boost) - s.at) / 1000, got = add(r + log(dt), boosted ? r + log(boosted * 2) : NONE);
  return { ...s, at: now, purse: add(s.purse, got), made: add(s.made, got) };
}
export const earn = (s, amount) => ({ ...s, purse: add(s.purse, amount), made: add(s.made, amount) });
export function buy(s, k, m) { const n = s.floors[k]; if (n === undefined || m < 1 || s.purse < costMany(k, n, m) - 1e-9) return s; const floors = s.floors.slice(); floors[k] = n + m; if (k === floors.length - 1) floors.push(0); return { ...s, floors, purse: take(s.purse, costMany(k, n, m)) }; }
export const tapped = s => add(0, rate(s) + log(0.6));
export const choose = (s, what, now) => { const next = { ...s, memos: s.memos + 1 }; if (what === 'boost') return { ...next, boost: Math.max(now, s.boost) + BOOST_MS }; if (what === 'pay') return earn(next, Math.max(log(50), rate(s) + log(600))); const k = s.floors.findLastIndex(n => n > 0); if (k < 0) return earn(next, log(50)); const floors = s.floors.slice(); floors[k] += FREE; return { ...next, floors }; };
export const sell = (s, now) => (offer(s) === NONE ? s : { ...start(now), shares: add(s.shares, offer(s)), era: s.era + 1, filed: s.filed, memos: s.memos });
export const pack = s => JSON.stringify(s, (k, v) => (v === NONE ? 'none' : v));
export function readCompany(raw, now) {
  try { const s = JSON.parse(raw, (k, v) => (v === 'none' ? NONE : v)), amount = v => v === NONE || Number.isFinite(v), count = n => Number.isSafeInteger(n) && n >= 0; if ([s.purse, s.made, s.shares].every(amount) && [s.era, s.filed, s.memos].every(count) && Number.isFinite(s.boost) && Number.isFinite(s.at) && Array.isArray(s.floors) && s.floors.length && s.floors.every(count)) return { purse: s.purse, made: s.made, floors: s.floors, shares: s.shares, era: s.era, filed: s.filed, memos: s.memos, boost: Math.min(s.boost, now + BOOST_MS * 10), at: Math.min(s.at, now), ...readStaff(s, s.floors.length) }; } catch {}
  return start(now);
}
const MACHINE = ['M4 40V18h14V6h10v12h14v22z', 'M6 40q-4-30 17-30t17 30z', 'M4 40V22l10 8V22l10 8V22l10 8V8h8v32z', 'M8 40V12h28v28zM14 12V4h6v8', 'M4 40h38L34 20H12zM20 20V6h6v14', 'M6 40V26a17 17 0 0 1 34 0v14z'];
export function scene(k, n) {
  const h = Math.floor(rnd(k, 11) * 360), crew = Array.from({ length: Math.min(6, Math.ceil(n / (n > 25 ? 25 : 4))) }, (_, i) => `<span style="--i:${i}">${critter(k * 31 + i + 5)}</span>`).join('');
  return `<div class="co-scene co-${wrongOf(k)}" style="--h:${h}"><svg class="co-machine" viewBox="0 0 46 44" aria-hidden="true"><path stroke="#2a1038" stroke-width="3" stroke-linejoin="round" fill="hsl(${(h + 190) % 360} 85% 62%)" d="${pick(MACHINE, k, 12)}"/><circle class="co-wheel" cx="23" cy="29" r="6" fill="#fff" stroke="#2a1038" stroke-width="3" stroke-dasharray="5 2.400"/></svg><div class="co-crew">${crew}</div></div>`;
}
export const SHOWN = 12;
const idle = send;
export function setupCompany({ store, say, tabs }) {
  const $ = id => document.getElementById(id), list = $('co-floors'); let s = readCompany(store.get('company'), Date.now()), lot = 1, all = false, offered = null, waited = 0, sure = 0; const rows = new Map();
  const was = s.purse, gone = Date.now() - s.at, had = s.made !== NONE; s = pass(s, Date.now()); const save = () => store.set('company', pack(s));
  if (had && gone > 60000 && rate(s) !== NONE) { const mins = Math.floor(gone / 60000); $('co-away').hidden = false; $('co-away').firstElementChild.textContent = `You were gone ${mins < 60 ? `${mins} minute${mins === 1 ? '' : 's'}` : `${Math.floor(mins / 60)} hours`}. They made ${money(take(s.purse, was))} crumbs and held a party about it.`; $('co-away').lastElementChild.onclick = () => { $('co-away').hidden = true; }; }
  let pins = null; const many = k => (lot === 'max' ? Math.max(1, canBuy(k, s.floors[k], s.purse)) : lot);
  let lift_ = '', presses = 0;
  const row = k => { const li = document.createElement('li'); li.className = 'co-floor'; li.dataset.floor = k; li.innerHTML = `<div class="co-view"></div><div class="co-words"><b class="co-name"></b><span class="co-rate"></span></div><button class="co-buy" type="button"><span></span><b></b></button><i class="co-bar"></i><button class="co-pin" type="button" data-pinid="floor:${k}" aria-pressed="false" aria-label="Pin this floor to the bar">PIN</button>`; li.querySelector('.co-pin').onclick = () => pins?.add(`floor:${k}`, floorName(k)); li.querySelector('.co-pin').setAttribute('aria-pressed', !!pins?.has(`floor:${k}`)); li.style.setProperty('--beat', `${(1.6 + rnd(k, 13) * 3).toFixed(1)}s`); li.querySelector('.co-buy').onclick = () => { const m = many(k), next = buy(s, k, m); if (next === s) return; const up = rank(next.floors[k]) !== rank(s.floors[k]), fresh = next.floors.length > s.floors.length; s = next; save(); li.classList.remove('co-pop'); void li.offsetWidth; li.classList.add('co-pop'); if (up) say(`${floorName(k)} is now ${rank(s.floors[k])}. It makes twice as much.`); else if (fresh) say(`The building has grown a floor: ${floorName(k + 1)}.`); draw(); }; return li; };
  const text = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const staff = setupStaff({ get: () => s, set: next => { s = next; save(); draw(); }, rate, say, box: $('co-staff') });
  // The Nap Department sleeps whenever this page is not the one being looked at.
  const watched = on => { const now = Date.now(); if (!on) { s = lie(s, now); save(); return; } const r = wake(s, now, rate(s)); s = r.s; save(); staff.woke(r, s.nap?.naps ?? 0); if (r.secs) idle('nap'); };
  function draw() {
    staff.draw(Date.now()); const now = Date.now(), r = rate(s), top = s.floors.length - 1, from = all ? 0 : Math.max(0, top - SHOWN + 1);
    const hm = [...sulking.values()]; $('co-lift').hidden = !hm.length; text($('co-lift'), lift_ && hm.length ? lift_ : hm.length ? `${hm.length === 1 ? `${hm[0]} is` : `${hm.length} Ralands are`} sulking in the lift. Open it` : '');
    text($('co-name'), companyName(s.era)); text($('co-purse'), money(s.purse)); text($('co-rate'), s.boost > now ? `${money(r + log(3))} a second, ×3 for ${Math.ceil((s.boost - now) / 1000)}s` : `${money(r)} a second`);
    for (const [k, li] of rows) if (k < from || k > top) { li.remove(); rows.delete(k); }
    for (let k = from; k <= top; k++) {
      let li = rows.get(k); if (!li) { li = row(k); rows.set(k, li); const above = [...rows.keys()].filter(x => x < k).sort((a, b) => b - a)[0]; if (above === undefined) list.append(li); else rows.get(above).before(li); }
      const n = s.floors[k], m = many(k), cost = costMany(k, n, m), shape = `${n ? Math.min(6, Math.ceil(n / (n > 25 ? 25 : 4))) : 0}/${n > 25}`; if (li.dataset.shape !== shape) { li.dataset.shape = shape; li.querySelector('.co-view').innerHTML = scene(k, n); }
      li.classList.toggle('co-empty', !n); text(li.querySelector('.co-name'), `${rank(n)} ${floorName(k)}`.trim()); text(li.querySelector('.co-rate'), n ? `${n.toLocaleString('en')} staff. ${money(wage(k, n) + shareBonus(s.shares))} a second. Doubles at ${(Math.floor(n / 25) + 1) * 25}.` : 'An empty floor. Something is breathing in it.');
      const b = li.querySelector('.co-buy'); b.setAttribute('aria-disabled', s.purse < cost - 1e-9); text(b.firstElementChild, n ? `Hire ${m.toLocaleString('en')}` : 'Open it'); text(b.lastElementChild, money(cost));
    }
    $('co-older').hidden = top < SHOWN; text($('co-older'), all ? 'Hide the lower floors' : `Show ${from} lower floor${from === 1 ? '' : 's'}`);
    const o = offer(s); $('co-sell').hidden = o === NONE && s.era === 0 && s.made < 4; $('co-sell-go').disabled = o === NONE; text($('co-sell-says'), o === NONE ? `A buyer is watching from a hedge. They want to see a million crumbs made. So far: ${money(s.made)}.` : `A buyer has come. It is you, in a hat. You get ${money(o)} share${o === 0 ? '' : 's'}. Each share makes the next company 10% faster, for ever. This building goes.`); text($('co-sell-go'), sure ? 'Yes. Sell it to me' : 'Sell the company to yourself'); text($('co-shares'), `Shares: ${money(s.shares)}. Companies so far: ${(s.era + 1).toLocaleString('en')}. Invoices framed: ${s.filed.toLocaleString('en')} (+${(s.filed * 2).toLocaleString('en')}%).`);
    if (tabs.now === 'company') document.documentElement.style.setProperty('--era', s.era * 67 % 360);
  }
  const face = () => { $('co-boss').innerHTML = critter(s.era * 97 + 3, 'big'); };
  const ask = () => { const m = memo(s.memos), box = $('co-memo'); offered = m; box.hidden = false; text($('co-memo-from'), m.from); m.choices.forEach(([label, what], i) => { const b = box.querySelectorAll('button')[i]; b.replaceChildren(Object.assign(document.createElement('b'), { textContent: label }), Object.assign(document.createElement('span'), { textContent: WHAT[what] })); b.onclick = () => { if (offered !== m) return; offered = null; waited = 0; box.hidden = true; s = choose(s, what, Date.now()); save(); say(`${label}. ${WHAT[what]}.`); tabs.news('company', 0); draw(); }; }); if (tabs.now !== 'company') tabs.news('company', 1); };
  $('co-work').onclick = e => { const got = tapped(s); s = earn(s, got); save(); const f = document.createElement('i'); f.className = 'co-plus'; f.textContent = `+${money(got)}`; f.style.left = `${20 + Math.random() * 60}%`; $('co-work').append(f); setTimeout(() => f.remove(), 900); $('co-boss').classList.remove('co-squash'); void $('co-boss').offsetWidth; $('co-boss').classList.add('co-squash'); draw(); };
  document.querySelectorAll('[data-lot]').forEach(b => { b.onclick = () => { lot = b.dataset.lot === 'max' ? 'max' : Number(b.dataset.lot); document.querySelectorAll('[data-lot]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
  $('co-older').onclick = () => { all = !all; draw(); }; $('co-sell-go').onclick = () => { if (!sure) { sure = Date.now(); draw(); setTimeout(() => { sure = 0; draw(); }, 5000); return; } if (Date.now() - sure < 700) return; sure = 0; s = sell(s, Date.now()); rows.forEach(li => li.remove()); rows.clear(); save(); face(); say(`Sold. You now own ${companyName(s.era)}.`); draw(); };
  let n = 0; setInterval(() => { s = pass(s, Date.now()); if (lift() > 1.01) s = earn(s, rate(s) + log((lift() - 1) / 4)); const old = s; s = tick(s, Date.now(), rate(s)); if (old.moth?.meals !== s.moth?.meals) idle('moth'); if (old.boss?.next !== s.boss?.next) idle('boss'); if (++n % 20 === 0 && !document.hidden) save(); if (!document.hidden && n % 4 === 0 && !offered && s.floors[0] && ++waited >= MEMO_S) ask(); if (tabs.now === 'company' && !document.hidden) draw(); }, 250);
  addEventListener('pagehide', () => watched(false)); document.addEventListener('visibilitychange', () => { s = pass(s, Date.now()); watched(!document.hidden && tabs.now === 'company'); }); tabs.watch(id => { watched(id === 'company' && !document.hidden); if (id === 'company') { draw(); tabs.news('company', 0); } }); face(); draw();   // Another tab has saved. Its word is as good as ours, and only the tab you are looking at is awake.
  shared('company', raw => { const era = s.era, up = tabs.now === 'company' && !document.hidden; s = readCompany(raw, Date.now()); if (up && s.nap?.left) s = { ...s, nap: { ...s.nap, left: 0 } }; if (offered && offered.n !== s.memos) { offered = null; waited = 0; $('co-memo').hidden = true; tabs.news('company', 0); } if (s.era !== era) { rows.forEach(li => li.remove()); rows.clear(); face(); } if (up) draw(); });
  addEventListener('sulks', () => { lift_ = ''; draw(); });
  // The lift. Each press opens it on the next one that is sulking, and it notices.
  $('co-lift').onclick = () => { const all = [...sulking]; if (!all.length) return; const [k, name] = all[presses++ % all.length]; lift_ = `${name} is in there, facing the wall. ${['It moved over a little.', 'It pressed CLOSE.', 'It is going to floor “no”.', 'It said “occupied”.'][presses % 4]}`; draw(); say(lift_); dispatchEvent(new CustomEvent('mention', { detail: { word: 'lift', to: 'says', kind: k, line: '', near: $('co-lift') } })); dispatchEvent(new CustomEvent('noticed', { detail: k })); };
  return { gift: seconds => { s = earn(s, Math.max(log(seconds), rate(s) + log(seconds))); save(); }, plug: p => { pins = p; draw(); rows.forEach((li, k) => li.querySelector('.co-pin').setAttribute('aria-pressed', p.has(`floor:${k}`))); }, crumb: () => { s = earn(s, tapped(s)); }, purse: () => money(s.purse), file: () => { s = { ...s, filed: s.filed + 1 }; save(); } };
}
