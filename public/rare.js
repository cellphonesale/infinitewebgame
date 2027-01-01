import { pick, rnd } from './endless.js';
import { send, shared } from './hooks.js';
import { draw, KINDS, kindName } from './mailroom.js';
import { drawCase } from './suitcase.js';
// Five Ralands that do not come often. One at a time, and each one is paid for once.
export const KEYS = ['cake', 'fax', 'horse', 'wet', 'case'];
export const RARE = { cake: { name: 'Wedding Cake Raland', hits: 3, pay: 5 }, fax: { name: 'Fax Raland', hits: 1, pay: 2 }, horse: { name: 'Horse-Back Raland', hits: 1, pay: 3 }, wet: { name: 'Wet Raland', hits: 1, pay: 2 }, case: { name: 'Raland In A Suitcase', hits: 2, pay: 1 } };
export const WRINGS = 4, GAP = 9, SPREAD = 8;
export const gap = k => GAP + Math.floor(rnd(k, 951) * SPREAD);
export const fresh = () => ({ seen: 0, next: gap(0), out: null, left: 0, wet: 0, awake: false, got: {} });
const n = x => Number.isSafeInteger(x) && x >= 0;
export function readRare(raw) { const f = fresh(); try { const s = JSON.parse(raw); if (n(s.seen)) f.seen = s.seen; if (n(s.next)) f.next = s.next; for (const k of KEYS) if (n(s.got?.[k]) && s.got[k]) f.got[k] = s.got[k]; if (KEYS.includes(s.out) && n(s.left) && s.left > 0 && s.left <= RARE[s.out].hits) { f.out = s.out; f.left = s.left; } if (n(s.wet) && s.wet <= WRINGS) f.wet = s.wet; f.awake = s.awake === true; } catch {} return f; }
export const total = s => KEYS.reduce((a, k) => a + (s.got[k] ?? 0), 0);
export const bring = (s, key) => (s.out || s.wet || !KEYS.includes(key) ? s : { ...s, out: key, left: RARE[key].hits });
// Ordinary catches bring the next one nearer. First each kind once, in order of silliness, then any of them.
export function catchOne(s) { const t = { ...s, seen: s.seen + 1 }; if (t.out || t.wet || t.seen < t.next) return t; const new_ = KEYS.filter(k => !t.got[k]); return bring({ ...t, next: t.seen + gap(t.seen) }, new_.length ? new_[0] : pick(KEYS, t.seen, 952)); }
// Gives back the new state and, only on the very last hit, what was caught.
export function strike(s) { if (!s.out) return [s, '']; if (s.left > 1) return [{ ...s, left: s.left - 1 }, '']; const key = s.out, t = { ...s, out: null, left: 0 }; return key === 'wet' ? [{ ...t, wet: WRINGS }, 'dripping'] : [{ ...t, got: { ...t.got, [key]: (t.got[key] ?? 0) + 1 } }, key]; }
export function wring(s) { if (!s.wet) return [s, '']; if (s.wet > 1) return [{ ...s, wet: s.wet - 1 }, '']; return [{ ...s, wet: 0, got: { ...s.got, wet: (s.got.wet ?? 0) + 1 } }, 'wet']; }
const G = '<g stroke="#17121f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">', BODY = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${c}" d="M6 58Q2 20 36 16q38-2 38 30 2 12-8 12z"/><path fill="none" d="M20 32q5 5 10 0M46 32q5 5 10 0M33 43q5 4 10 0"/></g>`, svg = (h, inner) => `<svg viewBox="0 0 110 ${h}" aria-hidden="true">${G}${inner}</g></svg>`;
export function picture(key, left = RARE[key].hits) {
  if (key === 'cake') return svg(112, `<path fill="#fff6e6" d="M8 82h94v26H8z"/><path fill="#ff9ecb" d="M8 82h94v7q-8 9-16 0-8 9-16 0-8 9-15 0-8 9-16 0-8 9-16 0-7 9-15 0z"/>${left > 1 ? '<path fill="#fff6e6" d="M20 60h70v22H20z"/><path fill="#9fe3ff" d="M20 60h70v6q-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0z"/>' : ''}${left > 2 ? '<path fill="#fff6e6" d="M32 40h46v20H32z"/><path fill="#ffe94d" d="M32 40h46v6q-6 7-12 0-5 7-11 0-6 7-12 0-5 7-11 0z"/>' : ''}${BODY(33, [0, 54, 32, 12][left] - 10, '#b6e88f', 0.55)}`);
  if (key === 'fax') return svg(112, `<path fill="#fffdf4" d="M34 34h42v50q0 20-18 20-15 0-15-12 0-9 9-9 7 0 7 6"/><path fill="none" stroke-width="2.500" d="M41 48h26M41 56h20M41 64h27M41 72h15"/>${BODY(28, 0, '#d7dde8', 0.66)}<path fill="#8f9bb0" d="M22 34h66v8H22z"/><path fill="#7dff9a" d="M78 36h5v3h-5z"/>`);
  if (key === 'horse') return svg(112, `<path fill="#c98a4b" d="M18 92V66q2-12 18-12h36l12-22 8 4 6-6 3 12 6 12-9 7-8-3-6 14v20h-10V76H38v16z"/><path fill="#6a3f24" d="M18 60q-12 4-12 22 10-4 12-12zM82 32l-12 22 8 2 10-18z"/><path fill="none" d="M94 46v1"/>${BODY(28, 10, '#9fd37a', 0.6)}<path fill="#d3222a" d="M38 54h30v8H38z"/>`);
  if (key === 'wet') return svg(112, `<path fill="#8fd0ff" d="M8 96q46-14 94 0 4 12-47 12T8 96z"/>${BODY(14, 26, '#8fbf9a', 1)}<path fill="#6ec1ff" d="M26 24q-7 12 0 14 7-2 0-14zM58 8q-7 12 0 14 7-2 0-14zM84 28q-7 12 0 14 7-2 0-14z"/>`);
  return `<span class="rr-case${left < 2 ? ' rr-ajar' : ''}">${drawCase({ depth: 0, press: 0 })}${svg(70, `${BODY(28, 4, '#f2d15c', 0.66)}`)}</span>`;
}
export function setupRare({ store, say, burp, office, company, tabs, force = '' }) {
  const $ = id => document.getElementById(id); let s = readRare(store.get('rare')), shown = '', word = '';
  const save = next => { s = next; store.set('rare', JSON.stringify(s)); draw_(); }, tell = t => { word = t; $('rr-says').textContent = t; say(t); }, tray = k => dispatchEvent(new CustomEvent('tray', { detail: k }));
  function draw_() {
    const b = $('rr-fly'), key = s.out ? `${s.out}/${s.left}` : ''; b.hidden = !s.out; if (key !== shown) { const same = shown.split('/')[0] === s.out; shown = key; if (s.out) { b.innerHTML = picture(s.out, s.left); b.dataset.is = s.out; b.setAttribute('aria-label', `Catch the ${RARE[s.out].name}`); if (!same) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } } }
    const has = total(s); $('rr-shelf').hidden = !has && !s.out && !s.wet; $('rr-shelf').querySelector('ul').replaceChildren(...KEYS.map(k => { const li = document.createElement('li'); li.dataset.rare = k; li.innerHTML = `${picture(k)}<b>${s.got[k] ?? 0}</b>`; li.className = s.got[k] ? '' : 'rr-none'; li.title = s.got[k] ? RARE[k].name : 'Not caught yet'; return li; }));
    $('rr-says').textContent = word || (s.out ? `${RARE[s.out].name} is drifting past.` : s.wet ? 'The Wet Raland is on the map, dripping. Wring it out.' : `Rare Ralands caught: ${has}.`);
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
  const finish = key => { const words = DONE[key](); dispatchEvent(new CustomEvent('rarebill', { detail: key })); office.earn(BigInt(RARE[key].pay), `${RARE[key].name.toUpperCase()} → YOU: for catching me. ${RARE[key].pay} Raland${RARE[key].pay === 1 ? '' : 's'}.`); burp(2); tell(words); send('rare'); };
  const HALF = { cake: ['', 'Two tiers gone. The last one is load-bearing.', 'One tier gone. The couple is pretending not to see.'], case: ['', 'The latch is open. Something in there said hello.'] };
  // Every press counts, however quick. What stops a second payout is the count itself, which is saved before anything is paid.
  $('rr-fly').onclick = () => { if (!s.out) return; const was = s.out, [next, done] = strike(s); save(next); if (done === 'dripping') { burp(1); dispatchEvent(new CustomEvent('soak')); tell('It slipped through your fingers and landed on the map. It dripped on a podium in the Court on the way.'); } else if (done) finish(done); else { burp(1); tell(HALF[was][next.left]); } };
  $('rr-wring').onclick = () => { if (!s.wet) return; const [next, done] = wring(s); save(next); if (done) finish(done); else tell(['', 'Nearly dry. It asks you not to stop.', 'That was somebody’s lake.', 'It is mostly soup.'][next.wet]); };
  $('rr-desk').onclick = () => { if (!s.awake) return say('They are asleep. Only a fax is loud enough.'); save({ ...s, awake: false }); company.gift(60); say('You sang to them. They are asleep again. They did one minute of work first.'); };
  addEventListener('ralcaught', () => { const was = s.out; word = ''; save(catchOne(s)); if (!was && s.out) { tell(`Something rare is drifting past: ${RARE[s.out].name}.`); } });
  addEventListener('wirehit', e => { if (e.detail.el.closest('#rr-fly') && s.out) { $('rr-fly').click(); e.detail.words = word; } else if (e.detail.el.closest('#rr-wring') && s.wet) { $('rr-wring').click(); e.detail.words = word; } });
  shared('rare', raw => { s = readRare(raw); word = ''; draw_(); });
  if (force && !s.out && !s.wet) s = bring(s, force); draw_(); return { bring: key => save(bring(s, key)), out: () => s.out };
}
