import { pick, rnd } from './endless.js';
import { send, shared } from './hooks.js';
import { find, pathOf } from './wires.js';
import { draw, KINDS, kindName } from './mailroom.js';
import { drawCase } from './suitcase.js';
// Eight Ralands that do not come often. One at a time, and each one is paid for once.
export const KEYS = ['cake', 'fax', 'horse', 'wet', 'case', 'copy', 'late', 'back'];
export const RARE = { cake: { name: 'Wedding Cake Raland', hits: 3, pay: 5 }, fax: { name: 'Fax Raland', hits: 1, pay: 2 }, horse: { name: 'Horse-Back Raland', hits: 1, pay: 3 }, wet: { name: 'Wet Raland', hits: 1, pay: 2 }, case: { name: 'Raland In A Suitcase', hits: 2, pay: 1 }, copy: { name: 'Carbon Copy Raland', hits: 1, pay: 2 }, late: { name: 'Overdue Raland', hits: 1, pay: 2 }, back: { name: 'Return-to-Sender Raland', hits: 1, pay: 3 } };
export const STEP_S = 12, ANGRY = 4, SLIPS = 8, DOOR_S = 45, WRINGS = 4, GAP = 9, SPREAD = 8;
export const gap = k => GAP + Math.floor(rnd(k, 951) * SPREAD);
const TRICKS = ['copy', 'late', 'back'];
// The horses have opinions. A vote calms the overdue one, tramples a print, and holds the door shut a while longer.
export function neighed(s) { if (s.out === 'late') return [{ ...s, age: Math.max(0, s.age - 2 * STEP_S) }, 'late']; if (s.door) return [{ ...s, door: DOOR_S }, 'back']; if (s.prints) return [{ ...s, prints: s.prints - 1 }, 'copy']; return [s, '']; }
// The last six things hit by a trick keep it until somebody cleans something up.
export const rub = (s, kind, path) => ({ ...s, tricks: [...s.tricks.filter(t => t[1] !== path), [kind, path]].slice(-6) });
export const fresh = () => ({ seen: 0, next: gap(0), out: null, left: 0, wet: 0, awake: false, age: 0, slips: 0, door: 0, env: 0, ghost: false, prints: 0, got: {}, tricks: [] });
const n = x => Number.isSafeInteger(x) && x >= 0;
export function readRare(raw) { const f = fresh(); try { const s = JSON.parse(raw); if (n(s.seen)) f.seen = s.seen; if (n(s.next)) f.next = s.next; for (const k of KEYS) if (n(s.got?.[k]) && s.got[k]) f.got[k] = s.got[k]; if (KEYS.includes(s.out) && n(s.left) && s.left > 0 && s.left <= RARE[s.out].hits) { f.out = s.out; f.left = s.left; } if (n(s.wet) && s.wet <= WRINGS) f.wet = s.wet; f.awake = s.awake === true; f.ghost = s.ghost === true; for (const [k, top] of [['age', 1e6], ['slips', SLIPS], ['door', DOOR_S], ['env', 4], ['prints', 3]]) if (n(s[k]) && s[k] <= top) f[k] = s[k]; if (Array.isArray(s.tricks)) f.tricks = s.tricks.filter(t => TRICKS.includes(t?.[0]) && typeof t[1] === 'string' && t[1].length < 400).slice(-6).map(t => [t[0], t[1]]); } catch {} return f; }
export const total = s => KEYS.reduce((a, k) => a + (s.got[k] ?? 0), 0);
export const bring = (s, key) => (s.out || s.wet || s.door || !KEYS.includes(key) ? s : { ...s, age: 0, out: key, left: RARE[key].hits });
// Ordinary catches bring the next one nearer. First each kind once, in order of silliness, then any of them.
export function catchOne(s) { const t = { ...s, seen: s.seen + 1 }; if (t.out || t.wet || t.door || t.seen < t.next) return t; const new_ = KEYS.filter(k => !t.got[k]); return bring({ ...t, next: t.seen + gap(t.seen) }, new_.length ? new_[0] : pick(KEYS, t.seen, 952)); }
// Gives back the new state and, only on the very last hit, what was caught.
export function strike(s) { if (!s.out) return [s, '']; if (s.left > 1) return [{ ...s, left: s.left - 1 }, '']; const key = s.out, t = { ...s, out: null, left: 0 }; if (key === 'back') return [{ ...t, door: DOOR_S, env: 4 }, 'fled']; if (key === 'copy') Object.assign(t, { ghost: true, prints: 3 }); return key === 'wet' ? [{ ...t, wet: WRINGS }, 'dripping'] : [{ ...t, got: { ...t.got, [key]: (t.got[key] ?? 0) + 1 } }, key]; }
// The overdue one gets bigger, redder and dearer for as long as you ignore it, and keeps posting slips.
export const anger = s => Math.min(ANGRY, Math.floor(s.age / STEP_S)), worth = (key, s) => RARE[key].pay + (key === 'late' ? 2 * anger(s) : 0);
// One second of somebody looking at the page. Says what just happened, if anything did.
export function second(s) { if (s.out === 'late') { const t = { ...s, age: s.age + 1 }; return t.age % STEP_S ? [t, ''] : [{ ...t, slips: Math.min(SLIPS, t.slips + 1) }, 'slip']; } if (s.door > 1) return [{ ...s, door: s.door - 1 }, s.door === 2 ? 'unstamp' : '']; return [s, '']; }
export const atDoor = s => (s.door ? [{ ...s, door: 0, got: { ...s.got, back: (s.got.back ?? 0) + 1 } }, 'back'] : [s, '']);
export function wring(s) { if (!s.wet) return [s, '']; if (s.wet > 1) return [{ ...s, wet: s.wet - 1 }, '']; return [{ ...s, wet: 0, got: { ...s.got, wet: (s.got.wet ?? 0) + 1 } }, 'wet']; }
const PRINT = '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="#3b4a9c" fill-opacity=".55" stroke="#27336f" stroke-width="2"><path d="M8 44Q6 14 30 12q26 0 24 32 1 7-6 7H14q-6 0-6-7z"/><path fill="none" d="M18 28q4 4 8 0M36 28q4 4 8 0M26 38q5 4 10 0"/></g></svg>', ENVELOPE = '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#17121f" stroke-width="3" stroke-linejoin="round"><path fill="#fff6e6" d="M5 16h50v32H5z"/><path fill="none" d="M5 16l25 18 25-18"/><path stroke="#d3222a" stroke-width="5" d="M14 22l32 22M46 22L14 44"/></g></svg>';
const G = '<g stroke="#17121f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">', BODY = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${c}" d="M6 58Q2 20 36 16q38-2 38 30 2 12-8 12z"/><path fill="none" d="M20 32q5 5 10 0M46 32q5 5 10 0M33 43q5 4 10 0"/></g>`, svg = (h, inner) => `<svg viewBox="0 0 110 ${h}" aria-hidden="true">${G}${inner}</g></svg>`;
export function picture(key, left = RARE[key]?.hits) {
  if (key === 'cake') return svg(112, `<path fill="#fff6e6" d="M8 82h94v26H8z"/><path fill="#ff9ecb" d="M8 82h94v7q-8 9-16 0-8 9-16 0-8 9-15 0-8 9-16 0-8 9-16 0-7 9-15 0z"/>${left > 1 ? '<path fill="#fff6e6" d="M20 60h70v22H20z"/><path fill="#9fe3ff" d="M20 60h70v6q-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0z"/>' : ''}${left > 2 ? '<path fill="#fff6e6" d="M32 40h46v20H32z"/><path fill="#ffe94d" d="M32 40h46v6q-6 7-12 0-5 7-11 0-6 7-12 0-5 7-11 0z"/>' : ''}${BODY(33, [0, 54, 32, 12][left] - 10, '#b6e88f', 0.55)}`);
  if (key === 'fax') return svg(112, `<path fill="#fffdf4" d="M34 34h42v50q0 20-18 20-15 0-15-12 0-9 9-9 7 0 7 6"/><path fill="none" stroke-width="2.500" d="M41 48h26M41 56h20M41 64h27M41 72h15"/>${BODY(28, 0, '#d7dde8', 0.66)}<path fill="#8f9bb0" d="M22 34h66v8H22z"/><path fill="#7dff9a" d="M78 36h5v3h-5z"/>`);
  if (key === 'horse') return svg(112, `<path fill="#c98a4b" d="M18 92V66q2-12 18-12h36l12-22 8 4 6-6 3 12 6 12-9 7-8-3-6 14v20h-10V76H38v16z"/><path fill="#6a3f24" d="M18 60q-12 4-12 22 10-4 12-12zM82 32l-12 22 8 2 10-18z"/><path fill="none" d="M94 46v1"/>${BODY(28, 10, '#9fd37a', 0.6)}<path fill="#d3222a" d="M38 54h30v8H38z"/>`);
  if (key === 'wet') return svg(112, `<path fill="#8fd0ff" d="M8 96q46-14 94 0 4 12-47 12T8 96z"/>${BODY(14, 26, '#8fbf9a', 1)}<path fill="#6ec1ff" d="M26 24q-7 12 0 14 7-2 0-14zM58 8q-7 12 0 14 7-2 0-14zM84 28q-7 12 0 14 7-2 0-14z"/>`);
  const STAMP = (x, y, flip, words, c = '#d3222a') => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(-9)"><path fill="#fff" stroke="${c}" d="M-23-9h46v18h-46z"/><text x="0" y="5" text-anchor="middle" font-size="12" font-weight="800" stroke="none" fill="${c}" font-family="Impact, sans-serif">${words}</text></g>`;
  if (key === 'copy' || key === 'ghost') return svg(112, `<path fill="${key === 'ghost' ? '#8f9bd8' : '#3b4a9c'}" d="M14 30h84v74H14z"/><path fill="#fff" d="M20 24h76v70H20z"/>${BODY(20, 22, key === 'ghost' ? '#c9d0f2' : '#8fb6ff', 0.95)}${STAMP(58, 90, key === 'ghost', 'PAID')}`);
  if (key === 'late') return svg(112, `${BODY(8, 22, 'var(--mood, #f2c14d)', 1.22)}<path fill="none" stroke-width="4" d="M28 52l14 7M84 52l-14 7"/><circle cx="56" cy="18" r="13" fill="#fff"/><path fill="none" d="M56 9v9l6 4"/>${STAMP(58, 100, false, 'LATE')}`);
  if (key === 'back') return svg(112, `<path fill="#fff6e6" d="M6 34h98v62H6z"/><path fill="#e8dcc0" d="M6 34l49 34 49-34z"/>${BODY(28, 4, '#e9a06b', 0.66)}<path fill="none" stroke="#d3222a" stroke-width="5" d="M34 82h54M76 72l12 10-12 10"/>`);
  return `<span class="rr-case${left < 2 ? ' rr-ajar' : ''}">${drawCase({ depth: 0, press: 0 })}${svg(70, `${BODY(28, 4, '#f2d15c', 0.66)}`)}</span>`;
}
export function setupRare({ store, say, burp, office, company, tabs, calm = () => false, force = '' }) {
  const $ = id => document.getElementById(id); let s = readRare(store.get('rare')), shown = '', word = '', thing = '';
  const save = next => { s = next; store.set('rare', JSON.stringify(s)); draw_(); }, tell = t => { word = t; $('rr-says').textContent = t; say(t); }, tray = k => dispatchEvent(new CustomEvent('tray', { detail: k }));
  function draw_() {
    const b = $('rr-fly'), key = s.out ? `${s.out}/${s.left}` : ''; b.hidden = !s.out; if (key !== shown) { const same = shown.split('/')[0] === s.out; shown = key; if (s.out) { b.innerHTML = picture(s.out, s.left); b.dataset.is = s.out; b.setAttribute('aria-label', `Catch the ${RARE[s.out].name}`); if (!same) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } } }
    const has = total(s); $('rr-shelf').hidden = !has && !s.out && !s.wet; $('rr-shelf').querySelector('ul').replaceChildren(...KEYS.map(k => { const li = document.createElement('li'); li.dataset.rare = k; li.innerHTML = `${picture(k)}<b>${s.got[k] ?? 0}</b>`; li.className = s.got[k] ? '' : 'rr-none'; li.title = s.got[k] ? RARE[k].name : 'Not caught yet'; return li; }));
    $('rr-says').textContent = word || (s.out ? `${RARE[s.out].name} is drifting past.` : s.wet ? 'The Wet Raland is on the map, dripping. Wring it out.' : `Rare Ralands caught: ${has}.`);
    document.querySelectorAll('[data-trick]').forEach(e => delete e.dataset.trick); for (const [k, path] of s.tricks) { const e = find(path); if (e) e.dataset.trick = k; }
    $('rr-fly').style.setProperty('--big', 0.62 + 0.095 * anger(s)); $('rr-fly').style.setProperty('--mood', ['#f2c14d', '#f29a3d', '#ee6b36', '#e2402c', '#b8102a'][anger(s)]);
    const pile = (id, k, art, name) => { const e = $(id); if (e.children.length !== k) e.replaceChildren(...Array.from({ length: k }, (_, i) => { const x = document.createElement('button'); x.type = 'button'; x.innerHTML = art; x.style.setProperty('--i', i); x.setAttribute('aria-label', name); return x; })); };
    $('rr-carbon').hidden = !s.ghost && !s.prints; document.body.classList.toggle('rr-smudged', s.prints > 0); $('rr-ghost').hidden = !s.ghost; if (s.ghost && !$('rr-ghost').innerHTML) $('rr-ghost').innerHTML = picture('ghost'); pile('rr-prints', s.prints, PRINT, 'A carbon print. Wipe it off.');
    $('rr-door').hidden = !s.door && !s.env; $('rr-door-go').hidden = !s.door; if (s.door && !$('rr-door-go').innerHTML) $('rr-door-go').innerHTML = `${picture('back')}<span>Catch it at the door</span>`; pile('rr-env', s.env, ENVELOPE, 'A rejected envelope. Accept it.'); $('rr-slips').hidden = !s.slips || thing !== 'cabinet'; $('rr-slips').textContent = `File a late-fee slip (${s.slips})`;
    $('rr-desk').classList.toggle('rr-awake', s.awake); $('rr-desk').setAttribute('aria-label', s.awake ? 'Two staff, wide awake. Put them back to sleep.' : 'Two staff asleep at a desk'); $('rr-wet').hidden = !s.wet; tabs.news('map', s.wet ? 1 : 0); if (s.wet) { $('rr-wring').innerHTML = `${picture('wet')}<span>Wring it out (${s.wet})</span>`; $('rr-drips').style.setProperty('--wet', s.wet / WRINGS); }
  }
  // Counted first, paid for second. Nothing below can run twice for the same one.
  const DONE = {
    cake() { company.gift(600); dispatchEvent(new CustomEvent('scatter')); return 'The last tier fell off. It is married now. 5 Ralands. My Company had cake for ten minutes, and three crumbs got away, loose under More.'; },
    fax() { save({ ...s, awake: true }); return 'It fed itself into the invoice machine. 2 Ralands. The beeping woke the two staff on the Night Shift, on Home.'; },
    horse() { dispatchEvent(new CustomEvent('newruling', { detail: { text: 'A Raland rode past on a horse. The horse says this is normal.', yes: true } })); return 'It got off the horse. 3 Ralands. In the Court on Home, the 41 horses are voting on whether that was one of them.'; },
    wet() { company.gift(120); return 'Wrung out. The map is dry. 2 Ralands, both damp. My Company mopped for two minutes.'; },
    case() { dispatchEvent(new CustomEvent('unpacked')); const k = total(s) * 3; for (let i = 0; i < 3; i++) tray((k + i * 7) % KINDS); return `It was full of tiny Ralands. The suitcase under More clicked by itself. Three are in your tray: ${[0, 1, 2].map(i => kindName((k + i * 7) % KINDS)).join(', ')}.`; },
  };
  Object.assign(DONE, {
    copy() { return 'That was the original. 2 Ralands. Its carbon copy got away to My Company, and it is leaving prints on your floors.'; },
    late() { return `It had been waiting ${paid.age} seconds and it was right to be angry. ${paid.pay} Ralands.${s.slips ? ` It left ${s.slips} late-fee ${s.slips === 1 ? 'slip' : 'slips'} in the Filing cabinet, with The things under More.` : ''}`; },
    back() { return 'Caught at the door. 3 Ralands. It has accepted that it lives somewhere.'; },
  }); const paid = { age: 0, pay: 0 };
  const finish = key => { const words = DONE[key](); dispatchEvent(new CustomEvent('rarebill', { detail: key })); const due = key === 'late' ? paid.pay : RARE[key].pay; office.earn(BigInt(due), `${RARE[key].name.toUpperCase()} → YOU: for catching me. ${due} Raland${due === 1 ? '' : 's'}.`); burp(2); tell(words); send('rare'); if (TRICKS.includes(key)) send(`rare-${key}`); };
  // Cleaning something up takes the tricks off everything they rubbed off on.
  const tidied = () => { save({ ...s, tricks: [] }); send('tidy'); };
  const HALF = { cake: ['', 'Two tiers gone. The last one is load-bearing.', 'One tier gone. The couple is pretending not to see.'], case: ['', 'The latch is open. Something in there said hello.'] };
  // Every press counts, however quick. What stops a second payout is the count itself, which is saved before anything is paid.
  $('rr-fly').onclick = () => { if (!s.out) return; const was = s.out, [next, done] = strike(s); if (was === 'late') { paid.age = s.age; paid.pay = worth('late', s); } save(next); if (done === 'dripping') { burp(1); dispatchEvent(new CustomEvent('soak')); tell('It slipped through your fingers and landed on the map. It dripped on a podium in the Court on the way.'); } else if (done === 'fled') { burp(1); tell('It refused delivery and flew off backwards to the Portrait of a door, in the Sock Ministry on Home. Catch it there before it un-stamps something.'); } else if (done) finish(done); else { burp(1); tell(HALF[was][next.left]); } };
  $('rr-wring').onclick = () => { if (!s.wet) return; const [next, done] = wring(s); save(next); if (done) finish(done); else tell(['', 'Nearly dry. It asks you not to stop.', 'That was somebody’s lake.', 'It is mostly soup.'][next.wet]); };
  $('rr-desk').onclick = () => { if (!s.awake) return say('They are asleep. Only a fax is loud enough.'); save({ ...s, awake: false }); company.gift(60); say('You sang to them. They are asleep again. They did one minute of work first.'); };
  // The copy pays nothing. Its stamp is backwards, which is the only way to tell.
  const clean = (id, key, words, last) => { $(id).onclick = e => { if (!e.target.closest('button') || !s[key]) return; const left = s[key] - 1; save({ ...s, [key]: left }); if (left) tell(words(left)); else { company.gift(60); tell(last); tidied(); } }; };
  $('rr-ghost').onclick = () => { if (!s.ghost) return; save({ ...s, ghost: false }); burp(1); tell('You caught the copy. Its stamp is backwards. It is worth nothing, and it knows.'); };
  clean('rr-prints', 'prints', left => `Wiped. ${left} ${left === 1 ? 'print' : 'prints'} left. They are all of the same face.`, 'The floors are clean. My Company worked a minute in relief.');
  clean('rr-env', 'env', left => `You accepted it. It was for somebody else. ${left} left.`, 'All the envelopes are accepted. My Company worked a minute to read them.');
  $('rr-door-go').onclick = () => { const [next, done] = atDoor(s); if (!done) return; save(next); finish(done); };
  $('rr-slips').onclick = () => { if (!s.slips) return; save({ ...s, slips: s.slips - 1 }); company.file(); $('pl-says').textContent = s.slips ? `Filed. ${s.slips} more. The cabinet is adding interest.` : 'Filed. The cabinet has forgiven you, in writing.'; say($('pl-says').textContent); if (!s.slips) tidied(); };
  addEventListener('thing', e => { thing = e.detail; draw_(); });
  setInterval(() => { if (document.hidden || calm() || document.querySelector('dialog[open]') || (s.out !== 'late' && s.door < 2)) return; const [next, what] = second(s); save(next); if (what === 'slip') tell(`The Overdue Raland is angrier. It is worth ${worth('late', s)} now, and it posted another slip to the Filing cabinet.`); if (what === 'unstamp') { const d = { no: 0 }; dispatchEvent(new CustomEvent('unstamp', { detail: d })); tell(d.no ? `Too slow. It un-stamped invoice ${d.no}. It is still at the door.` : 'Too slow. It looked for a stamp to take off and found none. It is still at the door.'); } }, 1000);
  addEventListener('ralcaught', () => { const was = s.out; word = ''; save(catchOne(s)); if (!was && s.out) { tell(`Something rare is drifting past: ${RARE[s.out].name}.`); } });
  addEventListener('wirehit', e => { const k = e.detail.from.replace('rare-', ''), path = TRICKS.includes(k) && pathOf(e.detail.el); if (path) { save(rub(s, k, path)); e.detail.words ||= { copy: 'COPIED. WHICH ONE IS ME?', late: 'I HAVE BEEN WAITING.', back: 'RETURNED. WRONG WAY ROUND.' }[k]; } });
  addEventListener('idle', e => { if (e.detail !== 'vote') return; const [next, who] = neighed(s); if (!who) return; save(next); tell({ late: 'The horses neighed at the Overdue Raland. It has calmed down a little.', back: 'The horses are holding the door shut. You have longer to catch it.', copy: 'The horses trampled one carbon print until it was gone.' }[who]); if (who === 'copy' && !s.prints) tidied(); });
  addEventListener('wirehit', e => { if (e.detail.el.closest('#rr-fly') && s.out) { $('rr-fly').click(); e.detail.words = word; } else if (e.detail.el.closest('#rr-wring') && s.wet) { $('rr-wring').click(); e.detail.words = word; } });
  shared('rare', raw => { s = readRare(raw); word = ''; draw_(); });
  if (force && !s.out && !s.wet) s = bring(s, force); draw_(); return { bring: key => save(bring(s, key)), out: () => s.out, has: id => (id === 'tidy' ? TRICKS.some(k => s.got[k]) : !!s.got[id.slice(5)]) };
}
