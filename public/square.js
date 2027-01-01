import { drain, hum, send, shared } from './hooks.js';
import { curtain, stage, still } from './bigshow.js';
import { FAMS, HUE, LAW, RANKS, THINGS, WELCOME } from './squarewords.js';
import { DRY, pathOf, touched } from './wires.js';
// The website times the website. Any thing times any other thing, the order matters, and what comes out can go back in.
export const PAGES = ['home', 'company', 'raland', 'map', 'more'], SEATS = 4, FULL = 8, SIZE = THINGS.length ** 2;
const BY = new Map(THINGS.map(t => [t.id, t])), last = l => l[l.length - 1], up = t => t[0].toUpperCase() + t.slice(1);
const POWER = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'];
export const thing = id => BY.get(id), hash = t => { let h = 7; for (const c of t) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
// A thing is a list. Everything before the last one lends a word; the last one is what it is. The same one twice running is a power.
export function nameOf(list) { const runs = []; for (const id of list) { if (last(runs)?.id === id) last(runs).n++; else runs.push({ id, n: 1 }); } return runs.map((r, i) => (i === runs.length - 1 ? BY.get(r.id).noun : BY.get(r.id).adj) + POWER[r.n]).join(' '); }
export const pairOf = (a, b) => `${last(a)}*${last(b)}`;
export function story(a, b) { const x = BY.get(last(a)), y = BY.get(last(b)); if (x === y) return x.self; return `${x.does.replaceAll('{o}', y.the)} ${y.back.replaceAll('{o}', x.the)} ${LAW[x.fam][FAMS.indexOf(y.fam)]}`; }
// More than eight things in one thing is more than a thing can hold.
export const times = (a, b) => (a.length + b.length > FULL ? null : [...a, ...b]);
export const rankOf = n => RANKS.reduce((r, x, i) => (n >= x[0] ? i : r), -1);
export function art(list) {
  const on = (id, x, y, k, turn = 0) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${turn} 30 30)">${BY.get(id).art}</g>`, rest = list.slice(0, -1), hat = last(rest), more = rest.slice(0, -1), spot = [[0, 62], [56, 62], [0, 38], [56, 38], [2, 14], [54, 14]];
  return `<svg class="sq-art" viewBox="-2 -2 80 92" aria-hidden="true"><g stroke="#17121f" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"><g${hat ? ` style="filter:hue-rotate(${hash(list.join()) % 300 + 30}deg)"` : ''}>${on(last(list), 8, hat ? 27 : 16, 1)}</g>${hat ? on(hat, 21, 0, 0.58, hash(hat) % 30 - 15) : ''}${more.map((id, i) => on(id, ...spot[i], 0.34)).join('')}</g></svg>`;
}
// Everything you can touch has one of the forty inside it. If it says which, that one. If not, it is still always the same one.
const WORDS = [['goose', /goose|geese|honk/i], ['duck', /duck/i], ['toad', /toad|ferr(y|ied)/i], ['horse', /horse|hoof|hair/i], ['turtle', /turtle/i], ['judge', /judge|court|law|rule|appeal|object/i], ['invoice', /invoice|bill|owe|debt|pay|发票/i], ['form', /form|sign|file|claim/i], ['mailbox', /mail|letter|post|inbox/i], ['stamp', /stamp|approv/i], ['raland', /raland|cash|sell/i], ['chair', /chair|seat/i], ['lamp', /lamp|light/i], ['stairs', /stair|step|floor|lift/i], ['suitcase', /suitcase|luggage|customs|passport|visa/i], ['blanket', /blanket|nap|sleep/i], ['soup', /soup|noodle|spoon/i], ['bath', /bath|spa\b|moist|sea\b|lake/i], ['puddle', /puddle|wet|drip|podium/i], ['sponge', /sponge|wring|wash|rinse/i], ['egg', /egg|yolk|hatch/i], ['burp', /burp|gas|swallow/i], ['friday', /friday|clock/i], ['alarm', /alarm|snooze|1:18/i], ['hole', /hole|pit\b|drain|flush/i], ['globe', /globe|world|map|utah/i], ['moon', /moon|tide|night/i], ['cloud', /cloud|weather|forecast/i], ['toaster', /toast/i], ['shredder', /shred/i], ['copier', /cop(y|ies|ier)|print/i], ['train', /train|station|toilet/i], ['tannoy', /tannoy|horn|radio|phone/i], ['lunchbox', /lunch|sandwich/i], ['sock', /sock/i], ['crumb', /crumb|purse|work|hire/i], ['moustache', /moustache|witness|disguise/i], ['ham', /\bham\b/i], ['door', /door|room|open|back|leave/i], ['button', /button|press|362/i]];
export const inside = (words, path) => WORDS.find(w => w[1].test(words))?.[0] ?? THINGS[hash(path) % THINGS.length].id;
export const fresh = () => ({ found: new Set(), kids: [], made: 0, spoons: 0 });
export const pack = s => JSON.stringify({ ...s, found: Object.fromEntries(THINGS.map(t => [t.id, THINGS.filter(u => s.found.has(`${t.id}*${u.id}`)).map(u => u.id)]).filter(r => r[1].length)) });
export function read(raw) {
  const s = fresh(), n = x => (Number.isSafeInteger(x) && x > 0 ? x : 0);
  try { const j = JSON.parse(raw); if (!j) return s; for (const [a, l] of Object.entries(j.found ?? {})) if (BY.has(a) && Array.isArray(l)) for (const b of l) if (BY.has(b)) s.found.add(`${a}*${b}`);
    if (Array.isArray(j.kids)) for (const k of j.kids) if (Array.isArray(k?.of) && k.of.length > 1 && k.of.length <= FULL && k.of.every(x => BY.has(x)) && PAGES.includes(k.at) && s.kids.filter(x => x.at === k.at).length < SEATS) s.kids.push({ of: k.of, at: k.at, due: k.due === true, pokes: n(k.pokes) });
    s.made = n(j.made); s.spoons = n(j.spoons); } catch {} return s;
}
// A page holds four. The oldest gives up its seat and walks to the next page, and whoever walks off the last page has gone into the world.
export function house(kids, kid) { let all = [...kids], who = kid, left = null; for (let i = 0; i < PAGES.length && who; i++) { all.push(who); const here = all.filter(k => k.at === who.at); if (here.length <= SEATS) return [all, null]; const old = here[0]; all = all.filter(k => k !== old); who = { ...old, at: PAGES[(PAGES.indexOf(old.at) + 1) % PAGES.length] }; left = who; } return [all, left]; }
export function multiply(s, a, b, at) { const of = times(a, b), made = s.made + 1; if (!of) return [{ ...s, made, spoons: s.spoons + 1 }, null]; const key = pairOf(a, b), isNew = !s.found.has(key), kid = { of, at, due: isNew, pokes: 0 }, [kids, gone] = house(s.kids, kid); return [{ ...s, made, kids, found: isNew ? new Set(s.found).add(key) : s.found }, { kid, isNew, gone }]; }
// One spoon turns everybody round and moves them one page on.
export const stir = s => (s.spoons && s.kids.length ? { ...s, spoons: s.spoons - 1, kids: s.kids.map(k => ({ ...k, of: [...k.of].reverse(), at: PAGES[(PAGES.indexOf(k.at) + 1) % PAGES.length] })) } : s);
export const pokeLine = (k, mates) => { const n = k.of.length + (mates.length ? 1 : 0), i = k.pokes % n; if (i < k.of.length) return BY.get(k.of[k.of.length - 1 - i]).at[k.at]; const m = mates[Math.floor(k.pokes / n) % mates.length]; return `It has met the ${nameOf(m.of)}. ${LAW[BY.get(last(k.of)).fam][FAMS.indexOf(BY.get(last(m.of)).fam)]}`; };

export function setupSquare({ store, say, burp, company, calm, tabs }) {
  // While a new version goes out, this file can arrive with yesterday's page. Then it waits for the next visit, and the rest of the town still starts.
  if (!document.getElementById('square-room')) return null;
  const $ = id => document.getElementById(id), box = $('square-room'), mk = (t, c, x) => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  let s = read(store.get('square')), slot = [['goose'], ['sock']], turn = 0, newest = null, aim = null, party = [];
  const save = () => store.set('square', pack(s)), tell = t => { $('sq-tell').textContent = t; }, at = () => tabs.now ?? 'home';
  const toast = mk('p', 'wire-says'); toast.id = 'sq-says'; toast.hidden = true; $('wire-says').after(toast); const shout = (t, ms = 6500) => { toast.textContent = t; toast.hidden = false; say(t); clearTimeout(shout.t); if (ms) shout.t = setTimeout(() => { toast.hidden = true; }, ms); };
  // What it does for you, once, and only the first time anybody makes that pair.
  const WAGE = {
    beast: k => { const ask = { case: { kind: 'horse', who: `THE ${nameOf(k.of).toUpperCase()}`, by: BY.get(k.of[0]).the.toUpperCase() }, taken: false }; dispatchEvent(new CustomEvent('docket', { detail: ask })); if (!ask.taken) company.gift(20); return ask.taken ? 'It has taken its own first half to court.' : 'The court is full, so it did some work instead.'; },
    paper: () => { company.gift(30); return 'It found some money in its own folds. The company has it.'; }, room: () => { company.gift(40); return 'The company is renting it, by the sit.'; },
    wet: () => { const got = Math.round(drain(Math.min(20, hum()))); company.gift(10 + got); return got ? 'It soaked up some of the hum and wrung it out over the company.' : 'It dripped on the company. It was worth something.'; },
    sky: () => { company.rush(10000); return 'It went over My Company. Everybody is working ×3 until it has passed.'; }, engine: () => { burp(6); company.gift(20); return 'It ran for a moment. Something came out of both ends.'; }, bit: () => { company.crumb(); return 'It gave you a crumb. It was the only one it had.'; },
  };
  const poke = k => { let t; if (k.due) { k.due = false; save(); t = WAGE[BY.get(last(k.of)).fam](k); } else { t = pokeLine(k, s.kids.filter(x => x.at === k.at && x !== k)); k.pokes++; save(); } return t; };
  // --- one shelf on every page
  const shelves = Object.fromEntries(PAGES.map(p => { const el = mk('section', 'sq-shelf'), head = mk('div', 'sq-top'), row = mk('div', 'sq-row'), line = mk('p', 'sq-line'), keys = mk('div', 'sq-keys'), open = mk('button', 'sq-key', 'Multiply things'), two = mk('button', 'sq-key', 'Touch any two things'), meet = mk('button', 'sq-key sq-meet', 'Introduce them'); el.setAttribute('aria-label', 'Multiplied things'); el.dataset.page = p; line.setAttribute('aria-live', 'polite'); head.append(mk('b', '', 'SQUARED'), mk('span', 'sq-count')); keys.append(open, two, meet); el.append(head, row, line, keys);
    open.onclick = () => show(); two.onclick = () => { aim = []; document.body.classList.add('squaring'); shout('Touch anything on this page. There is one of forty things inside it.', 0); }; meet.onclick = () => { const [a, b] = s.kids.filter(k => k.at === p).slice(-2); if (!b) return; const next = PAGES[(PAGES.indexOf(p) + 1) % PAGES.length], t = make(a.of, b.of, next); line.textContent = t; say(t); };
    if (p === 'home') $('town').append(el); else if (p === 'map' || p === 'more') $(`tab-${p}`).querySelector(p === 'map' ? '.to-quiet' : 'h2').before(el); else $(`tab-${p}`).append(el); return [p, { el, row, line, meet, count: head.lastChild, sig: '' }]; }));
  const draw = () => { const n = s.found.size; for (const p of PAGES) { const h = shelves[p], mine = s.kids.filter(k => k.at === p), sig = mine.map(k => k.of.join()).join('|'); h.count.textContent = `${n.toLocaleString('en')} of ${SIZE.toLocaleString('en')}`; h.meet.hidden = mine.length < 2; if (!mine.length) h.line.textContent = WELCOME[p]; else if (h.line.textContent === WELCOME[p]) h.line.textContent = 'Poke it. It has been through a lot.'; if (sig === h.sig) continue; h.sig = sig; h.row.replaceChildren(...mine.map((k, i) => { const b = mk('button', 'sq-kid'); b.dataset.seat = i; b.dataset.of = k.of.join(); b.innerHTML = art(k.of); b.append(mk('span', '', nameOf(k.of))); b.onclick = () => press(p, i); return b; })); } };
  const press = (p, i) => { const k = s.kids.filter(x => x.at === p)[i], h = shelves[p]; if (!k) return ''; const t = poke(k); h.line.textContent = `${nameOf(k.of)}: ${t}`; const b = h.row.children[i]; b.classList.remove('sq-hop'); void b.offsetWidth; b.classList.add('sq-hop'); burp(1); say(t); return t; };
  addEventListener('wirehit', e => { const b = e.detail.el.closest?.('.sq-kid'); if (b && !e.detail.press) e.detail.words = press(b.closest('.sq-shelf').dataset.page, Number(b.dataset.seat)); });
  // --- making one
  function make(a, b, where = at()) {
    const before = rankOf(s.found.size), [next, got] = multiply(s, a, b, where); s = next; save(); newest = got?.kid ?? null; draw(); send('squared'); burp(2);
    if (!got) return `That was nine things in one thing, or more. It could not hold them, and now it is a spoon. Spoons: ${s.spoons}.`;
    const rank = rankOf(s.found.size), t = [`${nameOf(got.kid.of)}. ${story(a, b)}`]; if (got.gone) t.push(`There was no seat left anywhere, so the ${nameOf(got.gone.of)} has gone out into the world.`);
    if (rank > before) { t.push(`You are now: ${RANKS[rank][1]}.`); company.gift(60 * (rank + 1)); party = s.kids.map(k => k.of); setTimeout(rain, 3400); } return t.join(' ');
  }
  // A new rank rains everybody you have made. It waits for an empty screen, and it is never in the way of a finger.
  function rain() { if (!party.length || box.open) return; if (still() || calm()) { party = []; return; } if (!stage(calm, true)) { clearTimeout(rain.t); rain.t = setTimeout(rain, 4000); return; } const all = party; party = []; for (let i = 0; i < 26; i++) { const d = mk('div', 'sq-drop wire-bit'); d.innerHTML = art(all[i % all.length]); d.style.left = `${(i * 37) % 96}%`; d.style.top = '-120px'; document.body.append(d); d.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 260}px) rotate(${i % 2 ? 400 : -400}deg)` }], { duration: 2200 + (i % 7) * 240, delay: i * 90, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'both' }).onfinish = () => d.remove(); } setTimeout(curtain, 6400); }
  // --- touching any two things
  const drop = t => { aim = null; document.body.classList.remove('squaring'); if (t) shout(t); };
  addEventListener('click', e => { if (!aim) return; if (e.target.closest('.tabbar')) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.target.closest('#quiet, .quiet-pair, .to-quiet')) return shout('Not the quiet room. Nothing is multiplied in there.', 0); if (e.target.closest(DRY)) return drop('You have put the multiplication down.');
    const kid = e.target.closest('.sq-kid'), el = kid ?? touched(e.target), words = (el.getAttribute('aria-label') || el.querySelector?.('h2, h3, b, span')?.textContent || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), of = kid ? s.kids.filter(k => k.at === kid.closest('.sq-shelf').dataset.page)[kid.dataset.seat].of : [inside(`${words} ${el.id}`, pathOf(el) ?? el.tagName)], short = words.length > 24 ? `${words.slice(0, 23)}…` : words || 'that'; aim.push(of);
    if (!still()) el.animate?.([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 320); if (aim.length < 2) return shout(`Inside “${short}” there was ${kid ? 'all of it' : BY.get(of[0]).the}. Now touch something to multiply it by. You can change pages first.`, 0);
    const [a, b] = aim; drop(); shout(`Inside “${short}”: ${kid ? 'all of it' : BY.get(of[0]).the}. ${make(a, b)}`, 11000); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && aim) drop('You have put the multiplication down.'); });
  // --- the machine
  const pen = $('sq-table'), N = THINGS.length, CELL = 12; pen.width = pen.height = N * CELL;
  const chart = () => { const c = pen.getContext('2d'), [a, b] = slot.map(l => THINGS.indexOf(BY.get(last(l)))); c.fillStyle = '#17121f'; c.fillRect(0, 0, pen.width, pen.height); THINGS.forEach((x, r) => THINGS.forEach((y, k) => { const on = s.found.has(`${x.id}*${y.id}`); c.fillStyle = on ? HUE[x.fam] : r === a || k === b ? '#5a4a86' : '#2b2144'; c.fillRect(k * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2); if (on) { c.fillStyle = HUE[y.fam]; c.fillRect(k * CELL + 4, r * CELL + 4, CELL - 8, CELL - 8); } })); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(b * CELL, a * CELL, CELL, CELL); };
  const room = () => { const n = s.found.size, r = rankOf(n), nextUp = RANKS[r + 1]; [0, 1].forEach(i => { const b = $(i ? 'sq-b' : 'sq-a'); b.innerHTML = art(slot[i]); b.append(mk('span', '', nameOf(slot[i]))); b.setAttribute('aria-pressed', turn === i); }); $('sq-out').innerHTML = newest ? art(newest.of) : '<b>?</b>'; $('sq-rank').textContent = `${r < 0 ? 'Not a multiplier yet' : RANKS[r][1]}. ${n.toLocaleString('en')} of ${SIZE.toLocaleString('en')} found.${nextUp ? ` Next title at ${nextUp[0].toLocaleString('en')}.` : ' That is all of it. Put your head on the desk.'}`; $('sq-again').disabled = !newest; $('sq-stir').hidden = !s.spoons; $('sq-stir').textContent = `Stir everyone (${s.spoons} spoon${s.spoons === 1 ? '' : 's'})`; $('sq-new').disabled = n >= SIZE; chart(); };
  const put = l => { slot[turn] = l; turn = 1 - turn; room(); };
  $('sq-things').replaceChildren(...THINGS.map(t => { const b = mk('button', 'sq-thing'); b.dataset.thing = t.id; b.style.setProperty('--fam', HUE[t.fam]); b.innerHTML = art([t.id]); b.append(mk('span', '', t.noun)); b.onclick = () => put([t.id]); return b; }));
  $('sq-a').onclick = () => { turn = 0; room(); }; $('sq-b').onclick = () => { turn = 1; room(); };
  $('sq-go').onclick = () => { tell(make(slot[0], slot[1])); room(); $('sq-out').classList.remove('sq-pop'); void $('sq-out').offsetWidth; $('sq-out').classList.add('sq-pop'); };
  $('sq-swap').onclick = () => { slot = [slot[1], slot[0]]; room(); tell('The other way round is a different thing. It always was.'); };
  $('sq-again').onclick = () => { if (!newest) return; slot[0] = newest.of; turn = 1; room(); tell(`The ${nameOf(newest.of)} is going back in. ${newest.of.length} things deep. Eight is the most anything can hold.`); };
  $('sq-new').onclick = () => { const no = []; for (const x of THINGS) for (const y of THINGS) if (!s.found.has(`${x.id}*${y.id}`)) no.push([[x.id], [y.id]]); if (!no.length) return; slot = no[Math.floor(Math.random() * no.length)]; turn = 0; room(); tell('Nobody has ever put these two together. There may be a reason.'); };
  $('sq-stir').onclick = () => { const was = s; s = stir(s); save(); draw(); room(); tell(s === was ? 'There is nobody to stir.' : 'You stirred. Everybody is back to front and one page further on.'); };
  pen.onclick = e => { const r = pen.getBoundingClientRect(), i = v => Math.max(0, Math.min(N - 1, Math.floor(v * N))), a = [THINGS[i((e.clientY - r.top) / r.height)].id], b = [THINGS[i((e.clientX - r.left) / r.width)].id]; slot = [a, b]; turn = 0; room(); tell(s.found.has(pairOf(a, b)) ? `${nameOf([...a, ...b])}. ${story(a, b)}` : `${up(BY.get(a[0]).the)} times ${BY.get(b[0]).the}. Nobody has tried it. Press Multiply.`); };
  function show() { room(); tell('Pick two things. The first lends its name. The second has to live with it.'); box.showModal(); box.scrollTop = 0; }
  $('sq-leave').onclick = () => box.close(); box.addEventListener('close', () => setTimeout(rain, 3400));
  shared('square', raw => { s = read(raw); draw(); if (box.open) room(); }); draw(); return { show, make };
}
