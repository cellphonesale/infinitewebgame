import { rnd } from './endless.js';
import { send, shared } from './hooks.js';
import { still } from './bigshow.js';
import { art as squareArt, hash, inside, thing } from './square.js';
import { THINGS } from './squarewords.js';
import { POWERS, SECRETS, TARGETS } from './craftpowers.js';
import { pathOf, touched } from './wires.js';
// The crafting grid. Anything on the site goes in, in any order, and what comes out can go back in, so there is no last recipe.
// An ingredient is a thing ("goose") or an item, written i<seed>.<a>.<b>.<how many went in>.<secret or -1>. Everything else about an item is worked out from that.
export const SLOTS = 9, BAG = 24, LAST_MS = 45000, AT_ONCE = 4, KNOWN = 3000;
const FORMS = ['Hat', 'Jar', 'Wand', 'Licence', 'Box', 'Medal', 'Remote', 'Potion', 'Helmet', 'Jam', 'Stick', 'Treaty', 'Engine', 'Badge', 'Telephone', 'Perfume'], OF = ['Mild Regret', 'the Third Kind', 'Almost', 'Damp Glory', 'Too Many Knees', 'the Night Bus', 'Legal Grey Areas', 'Unearned Confidence', 'Somebody Else', 'Warm Coins', 'the Middle Drawer', 'Loud Silence', 'Tuesday, Mostly', 'Great Personal Cost', 'Soft Corners', 'the Previous Owner', 'Tiny Applause', 'No Refunds', 'Ancient Carpet', 'One More Go', 'the Wrong Stairs', 'Sudden Cheese', 'Public Transport', 'Whatever That Was'];
// Eight shapes to keep a thing in.
const SHAPE = ['<path fill="#8a5cff" d="M4 74q34 14 72 0l-14-6V22q-22-12-44 0v46z"/>', '<path fill="#d6f2ff" d="M14 24h52q8 6 8 14v40q0 8-8 8H14q-8 0-8-8V38q0-8 8-14z"/><path fill="#c98a4a" d="M16 10h48v14H16z"/>', '<path fill="#ffe94d" d="M40 2l11 19 22-3-9 20 12 18-22 4-8 20v8H34v-8l-8-20-22-4 12-18-9-20 22 3z"/>', '<path fill="#fff6df" d="M8 8h64v74l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6z"/>', '<path fill="#d99a5b" d="M6 26l34-14 34 14v46L40 86 6 72z"/>', '<path fill="#ff5c7a" d="M22 2h14l6 20 6-20h14L50 34H32z"/><circle cx="41" cy="52" r="34" fill="#ffd84d"/>', '<path fill="#5b5d66" d="M14 4h52q6 0 6 6v68q0 8-8 8H16q-8 0-8-8V10q0-6 6-6z"/>', '<path fill="#8fe6b0" d="M30 4h20v22l24 42q6 18-12 18H18Q0 86 6 68l24-42z"/>'];
const split = t => (t[0] === 'i' && t.includes('.') ? t.slice(1).split('.') : null);
// The whole item from its name tag, or null if the tag is nonsense.
export function readItem(tag) {
  const x = typeof tag === 'string' && tag.length < 60 ? split(tag) : null; if (!x || x.length !== 5) return null; const [seed, n, sec] = [x[0], x[3], x[4]].map(Number), a = thing(x[1]), b = thing(x[2]);
  if (!a || !b || !Number.isSafeInteger(seed) || seed < 0 || seed > 4294967295 || !(Number.isInteger(n) && n > 1 && n <= SLOTS) || !(Number.isInteger(sec) && sec >= -1 && sec < SECRETS.length)) return null;
  const r = i => rnd(seed, 400 + i), secret = SECRETS[sec], form = Math.floor(r(50) * FORMS.length), ids = Object.keys(POWERS), does = [];
  if (secret) does.push(...secret.does); else for (let i = 0; does.length < 1 + Math.floor((n - 1) / 3); i++) { const id = ids[Math.floor(r(60 + i) * ids.length)]; if (!does.includes(id)) does.push(id); }
  return { tag, seed, a, b, n, r, does, secret: !!secret, form, t: TARGETS[Math.floor(r(1) * TARGETS.length)], name: secret?.name ?? `${a.adj} ${b.noun} ${FORMS[form]} of ${OF[Math.floor(r(51) * OF.length)]}` };
}
export const leads = t => { const i = readItem(t); return i ? [i.a.id, i.b.id] : thing(t) ? [t] : []; };
export const valid = t => leads(t).length > 0;
// Shapeless: sorted first, so only what went in matters.
export function craft(tokens) { const l = tokens.filter(valid).sort(); if (l.length < 2 || l.length > SLOTS) return null; const key = l.join('+'), seed = hash(key), all = [...new Set(l.flatMap(leads))], a = all[Math.floor(rnd(seed, 300) * all.length)], rest = all.filter(x => x !== a), b = rest[Math.floor(rnd(seed, 301) * rest.length)] ?? a, sec = SECRETS.findIndex(s => [...s.of].sort().join('+') === key); return readItem(`i${seed}.${a}.${b}.${l.length}.${sec}`); }
export const pic = t => { const i = readItem(t); return i ? `<svg class="sq-art" viewBox="-2 -2 84 92" aria-hidden="true"><g stroke="#17121f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${SHAPE[i.form % SHAPE.length]}<g transform="translate(19 30) scale(.72)">${i.b.art}</g><g transform="translate(50 -2) scale(.5)">${i.a.art}</g></g></svg>` : squareArt([t]); };
export const label = t => readItem(t)?.name ?? thing(t)?.noun ?? '';
export const readCraft = raw => { const s = { bag: [], known: [], open: null }; try { const j = JSON.parse(raw); if (Array.isArray(j?.bag)) s.bag = [...new Set(j.bag)].filter(t => readItem(t)).slice(-BAG); if (Array.isArray(j?.known)) s.known = [...new Set(j.known)].filter(n => Number.isSafeInteger(n) && n >= 0).slice(-KNOWN); if (typeof j?.open === 'boolean') s.open = j.open; } catch {} return s; };
export const keep = (s, item) => ({ ...s, bag: [...s.bag.filter(t => t !== item.tag), item.tag].slice(-BAG), known: s.known.includes(item.seed) ? s.known : [...s.known, item.seed].slice(-KNOWN) });

// What may not be dragged: things you hold, draw on, type in or turn.
const HANDS = 'input, textarea, select, canvas, iframe, .pl-hold, #wl-ball, #quiet, .quiet-pair, .to-quiet, .cr-keys, .cr-tv, .cr-note';
export function setupCraft({ store, say, beep, burp, company, calm, tabs, square, pins, loud }) {
  const $ = id => document.getElementById(id), dock = $('craft'); if (!dock) return null;
  const mk = (t, c, x) => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }, quiet = $('quiet'), coarse = matchMedia('(pointer: coarse)');
  let s = readCraft(store.get('craft')), grid = [], mode = false, bag = false, active = [], sheet = null, paper = ''; const save = () => store.set('craft', JSON.stringify(s)), isOpen = () => mode || (s.open ?? (!coarse.matches && innerWidth >= 1100));
  // With the grid shut, what it says goes along the bottom instead.
  const toast = mk('p', 'wire-says'); toast.id = 'cr-toast'; toast.hidden = true; $('wire-says').after(toast);
  const tell = t => { $('cr-says').textContent = t; say(t); toast.hidden = isOpen() || !tell.ready; toast.textContent = t; clearTimeout(tell.t); tell.t = setTimeout(() => { toast.hidden = true; }, 8000); };
  function draw() {
    const open = isOpen(), item = craft(grid), known = item && s.known.includes(item.seed); dock.classList.toggle('cr-open', open); if (open) dock.style.clipPath = dock.style.translate = ''; document.body.classList.toggle('crafting', mode); document.body.classList.toggle('craft-up', open); $('cr-body').hidden = !open; $('cr-tab').setAttribute('aria-expanded', open); $('cr-n').textContent = grid.length ? `${grid.length}/${SLOTS}` : s.known.length || '';
    $('cr-mode').setAttribute('aria-pressed', mode); $('cr-mode').textContent = mode ? 'Crafting mode: ON' : 'Crafting mode: off';
    $('cr-grid').replaceChildren(...Array.from({ length: SLOTS }, (_, i) => { const t = grid[i], b = mk('button', 'cr-slot'); if (t) { b.innerHTML = pic(t); b.setAttribute('aria-label', `Take out ${label(t)}`); b.title = label(t); b.onclick = () => { grid.splice(i, 1); draw(); }; } else { b.disabled = true; b.setAttribute('aria-label', 'Empty'); } return b; }));
    $('cr-go').disabled = !item; $('cr-go').textContent = !item ? 'Put in two things' : known ? `Craft the ${label(item.tag)}` : 'Craft ???'; $('cr-empty').disabled = !grid.length; $('cr-bag').textContent = `Bag (${s.bag.length})`; $('cr-bag').setAttribute('aria-expanded', bag); $('cr-items').hidden = !bag; $('cr-stop').hidden = !active.length;
    if (bag) $('cr-items').replaceChildren(...[...s.bag].reverse().map(t => { const b = mk('button', 'cr-item'); b.dataset.item = t; b.innerHTML = pic(t); b.append(mk('span', '', label(t))); b.onclick = () => (mode ? put(t) : use(readItem(t))); return b; }), ...(s.bag.length ? [] : [mk('p', '', 'Nothing yet. Everything you craft is kept in here.')]));
  }
  const put = (t, from = '') => { if (grid.length >= SLOTS) return tell('The grid is full. Craft it, or take something out.'); grid.push(t); beep([[330 + grid.length * 55, 0, 0.07]]); draw(); tell(from ? `“${from}” had ${thing(t)?.the ?? 'something'} in it. It is in the grid.` : `${label(t)} is in the grid.`); };
  // Anything on the page, as what is inside it. A multiplied thing tips out everything it is made of.
  function take(target) { const item = target.closest?.('.cr-item'); if (item) return put(item.dataset.item); const kid = target.closest?.('.sq-kid'); if (kid?.dataset.of) { for (const t of kid.dataset.of.split(',').slice(0, SLOTS - grid.length)) grid.push(t); draw(); return tell('It came apart in the grid.'); } const pick = target.closest?.('[data-thing]'); if (pick && thing(pick.dataset.thing)) return put(pick.dataset.thing); const el = touched(target), words = (el.getAttribute('aria-label') || el.querySelector?.('h2, h3, b, span')?.textContent || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40); put(inside(`${words} ${el.id}`, pathOf(el) ?? el.tagName), words.slice(0, 22) || 'That'); }
  // --- powers
  const paint = () => { const css = active.map(a => a.css).join('\n'); if (css === paper) return; paper = css; if (!sheet) { sheet = document.createElement('style'); sheet.id = 'craft-paint'; document.head.append(sheet); } sheet.textContent = css; };
  const end = a => { if (!active.includes(a)) return; active = active.filter(x => x !== a); try { a.off?.(); } catch {} paint(); draw(); }, clear = () => [...active].forEach(end);
  const kit = a => ({ say, beep, burp, company, tabs, square, pins, loud, tell, things: THINGS, end: () => end(a), frame: f => requestAnimationFrame(f), place: d => { let r = d.getBoundingClientRect(); for (const q of document.querySelectorAll('.quiet-pair, .to-quiet')) { const b = q.getBoundingClientRect(), y = b.bottom + 10; if (b.width && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top && y + r.height < innerHeight - 70) { d.style.top = `${y}px`; r = d.getBoundingClientRect(); } } }, layer: (cls, html = '') => { const d = mk('div', `craft-keep cr-layer ${cls}`); d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; document.body.append(d); return d; } });
  function use(item) {
    if (calm()) { tell(`${item.name}. The page is sedated, so it only hums a little.`); return ''; } const lines = [], p = { ...item, pic: squareArt([item.a.id]), pic2: squareArt([item.b.id]), cap: item.a.the[0].toUpperCase() + item.a.the.slice(1) };
    for (const want of item.does) { const id = POWERS[want].motion && still() ? 'dye' : want, d = POWERS[id], old = active.find(a => a.id === id); if (old) end(old); while (active.length >= AT_ONCE) end(active[0]); const a = { id, until: Date.now() + (d.ms ?? LAST_MS), css: d.css?.(p) ?? '' }, k = kit(a), t = d.say(p, k); lines.push(t[0].toUpperCase() + t.slice(1)); active.push(a); a.off = d.run?.(p, k); }
    if (innerWidth < 761) { mode = false; s = { ...s, open: false }; save(); }   // a small screen cannot show the grid and the surprise
    paint(); draw(); tell(`${item.name}. ${lines.join(' ')}`); send('crafted'); return lines.join(' ');
  }
  setInterval(() => { if (!active.length) return; if (calm() || quiet?.open) return clear(); const now = Date.now(); active.filter(a => a.until <= now).forEach(end); }, 400);
  if (quiet) new MutationObserver(() => { if (quiet.open) { clear(); mode = false; draw(); } }).observe(quiet, { attributes: true, attributeFilter: ['open'] });
  // The button never sits on the quiet room's door. Where they would meet, it stands on top of it instead.
  const hop = () => { if (isOpen() || document.hidden) return; const home = innerHeight - $('tabbar').offsetHeight, top = home - dock.offsetHeight, side = dock.getBoundingClientRect(); let up = 0; for (const d of document.querySelectorAll('.quiet-pair, .to-quiet')) { const r = d.getBoundingClientRect(); if (r.width && r.left < side.right && r.right > side.left && r.top < home && r.bottom > top) up = Math.max(up, home - r.top + 8); } const want = up && top - up > 50 ? `0 ${-Math.round(up)}px` : ''; if (dock.style.translate !== want) dock.style.translate = want; };
  // An open grid makes the page that much longer, so anything under it can still be scrolled clear.
  new ResizeObserver(() => document.documentElement.style.setProperty('--craft', `${isOpen() ? dock.offsetHeight : 0}px`)).observe(dock);
  setInterval(hop, 150); addEventListener('scroll', hop, { passive: true, capture: true });
  // --- the keys
  $('cr-tab').onclick = () => { toast.hidden = true; const open = isOpen(); if (open) mode = false; s = { ...s, open: !open }; save(); draw(); };
  $('cr-mode').onclick = () => { mode = !mode; if (mode) { s = { ...s, open: true }; bag = false; } draw(); tell(mode ? 'Crafting mode. Touch anything on any page, and it goes in the grid.' : 'Crafting mode is off. Things are only things again.'); };
  $('cr-empty').onclick = () => { grid = []; draw(); tell('You tipped it out.'); }; $('cr-bag').onclick = () => { bag = !bag; draw(); }; $('cr-stop').onclick = () => { clear(); tell('Everything has been put back where it was. It is pretending nothing happened.'); };
  $('cr-go').onclick = () => { const item = craft(grid); if (!item) return; const isNew = !s.known.includes(item.seed); s = keep(s, item); save(); grid = []; mode = false; if (isNew) company.gift(25); $('cr-out').innerHTML = pic(item.tag); $('cr-out').classList.remove('sq-pop'); void $('cr-out').offsetWidth; $('cr-out').classList.add('sq-pop'); burp(2); use(item); if (item.secret && isNew) tell(`A SECRET RECIPE. ${$('cr-says').textContent}`); };
  addEventListener('wirehit', e => { const b = e.detail.el.closest?.('.cr-item'); if (b && !e.detail.press) e.detail.words = use(readItem(b.dataset.item)); });
  // --- crafting mode: a touch is an ingredient. The bars, the grid and the quiet room still work as they always do.
  let swallow = false;
  addEventListener('click', e => { if (swallow) { e.preventDefault(); e.stopImmediatePropagation(); swallow = false; return; } if (!mode || !e.isTrusted || e.target.closest('#craft, .tabbar, .wire-bar, .cr-layer, #quiet, .quiet-pair, .to-quiet')) return; e.preventDefault(); e.stopImmediatePropagation(); take(e.target); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && mode) { mode = false; draw(); } });
  // --- with a mouse: pick anything up and drop it on the grid. A popup can be on top of the grid, so it goes by where you let go.
  let held = null; const over = e => { const r = dock.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }, lay = () => { held?.ghost?.remove(); held = null; dock.classList.remove('cr-over'); document.body.classList.remove('cr-carrying'); };
  addEventListener('pointerdown', e => { swallow = false; if (e.pointerType !== 'mouse' || e.button || e.defaultPrevented || e.target.closest?.(HANDS) || (e.target.closest?.('#craft') && !e.target.closest('.cr-item')) || document.body.matches('.wiring, .pinning, .squaring')) return; held = { target: e.target, x: e.clientX, y: e.clientY, ghost: null }; });
  addEventListener('pointermove', e => { if (!held) return; if (!held.ghost) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 9) return; for (let n = held.target; n?.hasPointerCapture; n = n.parentElement) if (n.hasPointerCapture(e.pointerId)) { held = null; return; } getSelection()?.removeAllRanges(); const item = held.target.closest('.cr-item'), kid = held.target.closest('.sq-kid'), el = touched(held.target); held.ghost = mk('div', 'craft-keep cr-ghost'); held.ghost.innerHTML = item ? pic(item.dataset.item) : squareArt(kid?.dataset.of?.split(',') ?? [held.target.closest('[data-thing]')?.dataset.thing ?? inside(`${(el.getAttribute('aria-label') || el.querySelector?.('h2, h3, b, span')?.textContent || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)} ${el.id}`, pathOf(el) ?? el.tagName)]); (document.querySelector('dialog[open]') ?? document.body).append(held.ghost); document.body.classList.add('cr-carrying'); } held.ghost.style.transform = `translate(${e.clientX - 32}px, ${e.clientY - 36}px)`; dock.classList.toggle('cr-over', over(e)); }, { passive: true });
  addEventListener('pointerup', e => { if (!held) return; const h = held, on = h.ghost && over(e); lay(); if (!h.ghost) return; swallow = true; setTimeout(() => { swallow = false; }, 60); if (on) { if (!isOpen()) { s = { ...s, open: true }; save(); } take(h.target); } });
  addEventListener('pointercancel', lay); addEventListener('blur', lay); addEventListener('dragstart', e => { if (held) e.preventDefault(); }); addEventListener('keydown', e => { if (e.key === 'Escape') lay(); });
  shared('craft', raw => { s = { ...readCraft(raw), open: s.open }; draw(); }); coarse.addEventListener('change', draw); addEventListener('resize', () => { if (s.open === null) draw(); });
  tell(!coarse.matches ? 'Drag anything on the page into the grid. Anything.' : 'Turn on crafting mode, then touch anything.'); tell.ready = true; draw(); return { put, use, clear };
}
