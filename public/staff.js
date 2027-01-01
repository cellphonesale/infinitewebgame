import { add, combine, critter, log, NONE, pick, say as money, take } from './endless.js';
// Three people My Company should not have hired. None of them simply earns: each one does something to the rest.
// The clock only ever moves each of them on by one step, so a week away is one meal, one nap and one argument.
export const OFFERS = [{ id: 'moth', name: 'Invoice Moth, Accounts', cost: log(400), floors: 2, says: 'Eats overdue invoices. Pays double for them.' }, { id: 'nap', name: 'Nap Department', cost: log(6000), floors: 3, says: 'Earns nothing while you are looking.' }, { id: 'boss', name: 'A Manager and a Second Manager', cost: log(80000), floors: 4, says: 'One works. The other undoes it. Both send a bill.' }];
export const none = () => ({ moth: null, nap: null, boss: null });
export const opened = s => s.floors.filter(n => n > 0).length;
export const CHEW_MS = 7000, HUNGRY_MS = 30000, MEAL_S = 60, NAP_CAP_S = 8 * 3600, TURN_MS = 9000, VACANT_MS = 60000, BILL_S = 3;
const first = { moth: now => ({ meals: 0, saved: 0, next: now + 4000, chew: 0 }), nap: () => ({ naps: 0, left: 0 }), boss: now => ({ one: 1, two: 2, last: 2, did: -1, next: now + TURN_MS, ask: '', until: 0, bill: 0 }) };
export function hire(s, id, now) { const o = OFFERS.find(x => x.id === id); return !o || s[id] || opened(s) < o.floors || s.purse < o.cost - 1e-9 ? s : { ...s, purse: take(s.purse, o.cost), [id]: first[id](now) }; }
const gain = (s, v) => ({ ...s, purse: add(s.purse, v), made: add(s.made, v) });
// --- the moth
const OWED = ['a ladder', 'one trumpet lesson', 'the soup', 'eleven lids', 'a slow taxi', 'fog, delivered', 'a statue of a spoon', 'the previous moth', 'half a piano', 'shouting'], LATE = ['nine years late', 'late since lunch', 'so late it is early', 'late, and proud', 'a bit damp', 'late in two countries', 'addressed to a horse'];
export const invoice = n => combine(n, [OWED, LATE], ([a, b]) => `“For ${a}. Now ${b}.”`, lap => ` Reminder ${lap + 1}.`);
export const worth = r => (r === NONE ? NONE : r + log(MEAL_S * 2));
export const rescue = (s, now) => (s.moth?.chew && now - s.moth.chew < CHEW_MS ? { ...s, filed: s.filed + 1, moth: { ...s.moth, saved: s.moth.saved + 1, chew: 0, meals: s.moth.meals + 1, next: now + HUNGRY_MS } } : s);
// --- the nap. Leaving starts it, coming back ends it, and ending it twice pays once.
export const lie = (s, now) => (s.nap && !s.nap.left ? { ...s, nap: { ...s.nap, left: now } } : s);
export function wake(s, now, r) { if (!s.nap?.left) return { s, lump: NONE, secs: 0 }; const secs = Math.min(NAP_CAP_S, Math.max(0, (now - s.nap.left) / 1000)), long = secs >= 3 && r !== NONE, lump = long ? r + log(secs / 2) : NONE, next = { ...s, nap: { naps: s.nap.naps + (long ? 1 : 0), left: 0 } }; return { s: long ? gain(next, lump) : next, lump, secs: long ? secs : 0 }; }
const DREAM = ['a desk made of soup', 'being a door', 'a smaller nap', 'you, but taller', 'a very polite wasp', 'the concept of Wednesday', 'an escalator to lunch', 'losing a chess game to a hat'];
export const dream = n => pick(DREAM, n, 95);
// --- the managers. Seat one does a thing, seat two undoes it. People have numbers, seats have people.
export const person = n => combine(n - 1, [['Dorwin', 'Maude', 'Percival', 'Ottoline', 'Crispin', 'Hesper', 'Barnaby', 'Wilhelmina', 'Thaddeus'], ['Plank', 'Overhill', 'Snettisham', 'Quill', 'Drabble', 'Thimblewick', 'Oats']], p => p.join(' '), lap => `, the ${lap + 1}th`);
export function fire(s, seat, now) { const b = s.boss; if (!b || !b[seat]) return s; const other = seat === 'one' ? 'two' : 'one', applies = b[other] && b[other] !== b[seat]; return { ...s, boss: { ...b, [seat]: 0, ask: applies ? seat : '', until: now + VACANT_MS } }; }
export function answer(s, yes, now) { const b = s.boss; if (!b?.ask) return s; const seat = b.ask, other = seat === 'one' ? 'two' : 'one'; if (!yes) return { ...s, boss: { ...b, ask: '', until: now + VACANT_MS } }; return { ...s, boss: { ...b, [seat]: b[other], [other]: seat === 'one' ? 0 : b[other], ask: '', until: now + VACANT_MS } }; }
// A bill you cannot pay is not taken. It is mentioned.
const bill = (s, r, times) => { const cost = r === NONE ? NONE : r + log(BILL_S * times), paid = times > 0 && cost !== NONE && s.purse > cost; return { ...s, purse: paid ? take(s.purse, cost) : s.purse, boss: { ...s.boss, bill: times === 0 || cost === NONE ? 0 : paid ? 1 : 2 } }; };
function turn(s, now, r) {
  let b = { ...s.boss, next: now + TURN_MS }; if ((!b.one || !b.two) && now >= b.until) { const seat = b.one ? 'two' : 'one'; b = { ...b, [seat]: b.last + 1, last: b.last + 1, ask: '', until: now + VACANT_MS }; return { ...s, boss: { ...b, bill: 0 } }; }
  const floors = s.floors.slice(), k = floors.findLastIndex(n => n > 0); let times = 0;
  if (b.did < 0 && b.one && k >= 0) { floors[k]++; b.did = k; times = 1; } else if (b.did >= 0) { if (b.two) { if (floors[b.did] > 1) floors[b.did]--; times = 1; } b.did = -1; } else if (b.two) times = 1;
  return bill({ ...s, floors, boss: b }, r, times);
}
export function tick(s, now, r) {
  if (s.moth) { const m = s.moth; if (m.chew) { if (now - m.chew >= CHEW_MS || now < m.chew) s = { ...gain(s, worth(r)), moth: { ...m, chew: 0, meals: m.meals + 1, next: now + HUNGRY_MS } }; } else if (now >= m.next || m.next > now + HUNGRY_MS) s = { ...s, moth: { ...m, chew: now } }; }
  if (s.boss && (now >= s.boss.next || s.boss.next > now + TURN_MS)) s = turn(s, now, r);
  return s;
}
export function readStaff(s, floors) {
  const n = x => Number.isSafeInteger(x) && x >= 0, t = x => Number.isFinite(x) && x >= 0, { moth: m, nap: p, boss: b } = s, out = none();
  if (m && n(m.meals) && n(m.saved) && t(m.next) && t(m.chew)) out.moth = { meals: m.meals, saved: m.saved, next: m.next, chew: m.chew }; if (p && n(p.naps) && t(p.left)) out.nap = { naps: p.naps, left: p.left };
  if (b && n(b.one) && n(b.two) && n(b.last) && Number.isSafeInteger(b.did) && b.did >= -1 && b.did < floors && t(b.next) && t(b.until)) out.boss = { one: b.one, two: b.two, last: b.last, did: b.did, next: b.next, ask: ['one', 'two'].includes(b.ask) && !b[b.ask] ? b.ask : '', until: b.until, bill: [1, 2].includes(b.bill) ? b.bill : 0 };
  return out;
}
const INK = 'stroke="#2a1038" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const MOTH = `<svg viewBox="0 0 120 84" aria-hidden="true"><g class="st-bill" ${INK}><path fill="#fff" d="M50 50h44v30l-7-5-8 5-7-5-8 5-7-5-7 5z"/><path fill="none" stroke-width="2.400" d="M58 58h28M58 65h18"/></g><g ${INK}><g class="st-wing"><path fill="#c9a6ff" d="M56 36Q20-4 8 16t10 32q16 12 38-4z"/><circle cx="24" cy="26" r="7" fill="#ffe94d"/></g><g class="st-wing st-right"><path fill="#c9a6ff" d="M64 36q36-40 48-20t-10 32q-16 12-38-4z"/><circle cx="96" cy="26" r="7" fill="#ffe94d"/></g><path fill="#8a6b52" d="M50 30q0-14 10-14t10 14v18q0 12-10 12T50 48z"/><path fill="none" d="M55 17Q50 4 40 5M65 17q5-13 15-12"/></g><circle cx="55.500" cy="29" r="5" fill="#fff"/><circle cx="64.500" cy="29" r="5" fill="#fff"/><circle cx="56" cy="30" r="2.200"/><circle cx="64" cy="30" r="2.200"/><path class="st-jaw" ${INK} stroke-width="2.400" fill="#5b1230" d="M54 40h12l-3 6h-6z"/></svg>`;
const bed = n => `<svg viewBox="0 0 120 84" aria-hidden="true"><g ${INK}><path fill="#8a5a3c" d="M6 24h8v54H6zM106 40h8v38h-8z"/><path fill="#fff" d="M14 42h92v22H14z"/><path fill="#fff3c4" d="M16 34q12-9 26 0v11H16z"/></g><g transform="translate(14 6) rotate(-8 24 26) scale(.74)">${critter(n * 7 + 901)}</g><g ${INK}><path fill="#6fb7ff" d="M44 42q32-16 62 0v26H44z"/><path fill="none" stroke-width="2.400" d="M58 48v14M74 45v17M90 47v15"/></g><g class="st-zz" fill="none" ${INK}><path d="M62 24h9l-9 10h9M82 8h11L82 21h11"/></g></svg>`;
export const portrait = id => (id ? critter(id * 41 + 77) : '<svg viewBox="0 0 60 64" aria-hidden="true"><path fill="none" stroke="#2a1038" stroke-width="3" stroke-dasharray="6 5" d="M14 58V34h32v24M18 34V12h24v22"/></svg>');
export const art = (id, s) => (id === 'moth' ? MOTH : id === 'nap' ? bed(s.nap?.naps ?? 0) : '');
// --- what is on screen. Cards sit side by side and slide, so three of them take no more height than one.
export function setupStaff({ get, set, rate, say, box }) {
  const cards = new Map(), text = (el, t) => { if (el.textContent !== t) el.textContent = t; }, make = (tag, cls, label) => { const e = document.createElement(tag); e.className = cls; if (label) e.textContent = label; if (tag === 'button') e.type = 'button'; return e; };
  let napSays = '', mothSays = '';
  const card = o => {
    const li = make('li', `st-card st-${o.id}`), name = make('b', 'st-name', o.name), mid = make('div', 'st-mid'), line = make('p', 'st-says'), keys = make('div', 'st-keys'); li.append(name, mid, line, keys); const c = { li, mid, line, keys };
    if (o.id === 'boss') { c.seat = {}; for (const seat of ['one', 'two']) { const d = make('div', 'st-seat'), pic = make('span', 'st-face'), who = make('span', 'st-who'), b = make('button', 'st-fire', 'Fire'); b.onclick = () => { const s = get(), was = s.boss?.[seat]; if (!was) return; const next = fire(s, seat, Date.now()); set(next); say(`${person(was)} has been fired.${next.boss.ask ? ` ${person(next.boss[seat === 'one' ? 'two' : 'one'])} would like to apply for the vacancy.` : ''}`); }; d.append(pic, who, b); mid.append(d); c.seat[seat] = { d, pic, who, b }; } c.yes = make('button', 'st-yes', 'Hire them'); c.no = make('button', 'st-no', 'No'); c.yes.onclick = () => { const s = get(); if (s.boss?.ask) set(answer(s, true, Date.now())); }; c.no.onclick = () => { const s = get(); if (s.boss?.ask) set(answer(s, false, Date.now())); }; keys.append(c.yes, c.no); }
    else { c.pic = make('button', 'st-pic'); mid.append(c.pic); c.pic.onclick = () => { const s = get(); if (!s[o.id]) return; if (o.id === 'nap') { napSays = 'Shh. They can tell you are looking.'; return set(s); } const next = rescue(s, Date.now()); mothSays = next === s ? 'It is not chewing. It has noticed that you are thin and flat.' : `You got it back, with a bite out of it. Framed. +2% for ever.`; if (next !== s) say(mothSays); set(next); }; }
    c.buy = make('button', 'st-buy'); c.buy.append(make('span', '', 'Hire'), make('b', '', money(o.cost))); c.buy.onclick = () => { const s = get(), next = hire(s, o.id, Date.now()); if (next === s) return; set(next); say(`${o.name}: hired.`); }; keys.append(c.buy); box.append(li); return c;
  };
  return {
    woke: ({ lump, secs }, naps) => { if (secs) { napSays = `They slept for ${secs < 90 ? `${Math.round(secs)} seconds` : `${Math.floor(secs / 60)} minutes`} and dreamt of ${dream(naps)}. You get ${money(lump)}.`; say(napSays); } },
    draw(now) {
      const s = get(), r = rate(s), up = opened(s), soon = OFFERS.find(o => !s[o.id] && up < o.floors); box.hidden = up < 1 && !OFFERS.some(o => s[o.id]) && !box.querySelector('.st-town');
      for (const o of OFFERS) {
        const own = s[o.id], locked = !own && up < o.floors; if (!own && locked && o !== soon) { cards.get(o.id)?.li.remove(); cards.delete(o.id); continue; } if (!cards.has(o.id)) cards.set(o.id, card(o)); const c = cards.get(o.id), key = `${locked}/${!!own}/${o.id === 'nap' ? own?.naps : ''}`;
        if (c.pic && c.key !== key) { c.key = key; c.pic.innerHTML = art(o.id, s); c.pic.setAttribute('aria-label', o.id === 'moth' ? 'Take the invoice back' : 'Look at the sleepers'); } c.li.classList.toggle('st-locked', locked); c.li.classList.toggle('st-own', !!own); c.buy.hidden = !!own || locked; c.buy.setAttribute('aria-disabled', s.purse < o.cost - 1e-9); if (c.pic) c.pic.disabled = !own;
        if (!own) text(c.line, locked ? `Applying from a bush. Open ${o.floors} floors and they will come in.` : o.says);
        if (o.id === 'moth' && own) { const chewing = own.chew > 0; if (chewing && !c.li.classList.contains('st-chew')) mothSays = ''; c.li.classList.toggle('st-chew', chewing); text(c.line, chewing ? `Eating ${invoice(own.meals)} Tap it!` : mothSays || (own.meals > own.saved ? `Ate one. Paid you ${money(worth(r))}. Hungry in ${Math.max(0, Math.ceil((own.next - now) / 1000))}s.` : `Hungry in ${Math.max(0, Math.ceil((own.next - now) / 1000))}s.`)); }
        if (o.id === 'nap' && own) text(c.line, napSays || 'Nobody can sleep with you here. Go to another tab.');
        if (o.id === 'boss') { const b = own ?? { one: 1, two: 2, ask: '' }; for (const seat of ['one', 'two']) { const q = c.seat[seat], id = b[seat]; if (q.id !== id) { q.id = id; q.pic.innerHTML = portrait(id); } text(q.who, id ? person(id) : 'Vacant'); q.b.hidden = !own || !id; q.b.setAttribute('aria-label', id ? `Fire ${person(id)}, ${seat === 'one' ? 'Manager' : 'Second Manager'}` : 'Fire'); q.d.classList.toggle('st-busy', !!own && !!id && (b.did >= 0) === (seat === 'one')); } c.yes.hidden = c.no.hidden = !b.ask;
          if (own) text(c.line, b.ask ? `${person(b[b.ask === 'one' ? 'two' : 'one'])} applies to be the ${b.ask === 'one' ? '' : 'Second '}Manager${b.ask === 'two' ? ' as well' : ''}.` : b.one && b.one === b.two ? 'They hire somebody, then tell themselves off. Two bills.' : !b.one ? 'Nothing to undo. They bill you for waiting.' : !b.two ? (b.did >= 0 ? 'Hired one more. Nobody has undone it.' : 'Thinking about hiring.') : `${b.did >= 0 ? 'Hired somebody for' : 'Un-hired somebody from'} the top floor.${b.bill === 2 ? ' You cannot pay. They sighed.' : ' You were billed.'}`); }
      }
      const order = OFFERS.map(o => cards.get(o.id)?.li).filter(Boolean); if (order.some((x, i) => x !== box.children[i])) box.prepend(...order);
    },
  };
}
