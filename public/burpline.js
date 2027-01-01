// The 555-BURP Switchboard. Bingo Soup-Wife, extension 3814, is holding. She needs her Ralands.
export const NUMBER = '555BURP', PRICE = 3814, UNION = 4, KEYS = ['5', 'B', 'U', 'A', 'R', 'P', '3', 'S', 'K'];
export const ring = () => ({ at: 0, price: PRICE });
// A right key pays one Raland. A wrong one shrinks the invoice by 33% and keeps your place.
export function dial(call, key) { if (key !== NUMBER[call.at]) return { ...call, price: Math.round(call.price * 0.67), right: false, done: false }; const at = call.at + 1; return { at, price: call.price, right: true, done: at === NUMBER.length }; }
export const union = calls => calls >= UNION;
export const readCalls = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n : 0; };
export const due = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 42;
export function setupBurpLine({ store, say, burp, office }) {
  const $ = id => document.getElementById(id), room = $('bl-room'), keys = $('bl-keys');
  let calls = readCalls(store.get('burpline')), call = null;
  const card = () => { $('bl-card').textContent = call ? `On hold at key ${call.at + 1} of 7. She can hear you.` : `Calls taken: ${calls}.${union(calls) ? ' The phone has joined a union.' : ''}`; document.querySelector('.burpline-pair').classList.toggle('bl-union', union(calls)); room.classList.toggle('bl-union', union(calls)); };
  const show = text => { const at = call?.at ?? 0; $('bl-dialled').textContent = [...NUMBER].map((k, i) => (i < at ? k : '_')).join(' '); $('bl-invoice').style.scale = call ? Math.max(0.3, call.price / PRICE) : 1; $('bl-price').textContent = (call?.price ?? PRICE).toLocaleString('en'); $('bl-pick').hidden = Boolean(call); keys.classList.toggle('bl-off', !call); for (const b of keys.children) b.disabled = !call; if (text) $('bl-says').textContent = text; card(); };
  const press = key => {
    if (!call) return; const next = dial(call, key); call = next;
    if (!next.right) return show('WRONG KEY. Her invoice has shrunk by 33%.');
    burp(2); office.earn(1n); if (!next.done) return show('BURP. One Raland has gone into the machine.');
    const price = next.price.toLocaleString('en'); calls++; store.set('burpline', calls); dispatchEvent(new CustomEvent('burped')); call = null; office.post(`555-BURP → YOU: 1 burp, held in queue. ${price} crumbs. Signed, Bingo Soup-Wife, ext. 3814.`);
    const text = calls === UNION ? 'FOUR CALLS. The phone has unionized and would like a chair.' : `CONNECTED. Seven Ralands for you, and an invoice for ${price} crumbs.`; burp(calls === UNION ? 9 : 5); show(text); say(text); $('bl-pick').focus();
  };
  KEYS.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => press(k); keys.append(b); });
  room.addEventListener('keydown', e => { const k = e.key.toUpperCase(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !KEYS.includes(k)) return; e.preventDefault(); press(k); });
  $('bl-pick').onclick = () => { call = ring(); show('“It is me. I NEED MY RALANDS. Dial 5-5-5-B-U-R-P.”'); keys.firstElementChild.focus(); };
  $('bl-open').onclick = () => { show(call ? '“You put me on HOLD. Keep dialling.”' : 'It is ringing. It has always been ringing.'); room.showModal(); };
  $('bl-leave').onclick = () => room.close(); room.addEventListener('close', card);
  // A wire can dial for her, one key at a time. It earns nobody a Raland, and it waits while you are on the phone.
  let auto = readCalls(store.get('burpauto')) % NUMBER.length;
  const nudge = who => { if (room.open || call) return ''; auto++; if (auto < NUMBER.length) { store.set('burpauto', auto); burp(2); return `${who} has dialled ${NUMBER.slice(0, auto)}.`; } auto = 0; store.set('burpauto', 0); calls++; store.set('burpline', calls); dispatchEvent(new CustomEvent('burped')); burp(5); card(); office.post(`555-BURP → ${who}: 1 burp, dialled by wire. Signed, Bingo Soup-Wife, ext. 3814.`); return 'done'; };
  const check = () => { $('bl-due').hidden = !due(new Date()); }; setInterval(check, 20000); check(); show(); const give = () => { calls++; store.set('burpline', calls); card(); dispatchEvent(new CustomEvent('burped')); }; return { calls: () => calls, give, nudge, dialled: () => NUMBER.slice(0, auto) };
}
