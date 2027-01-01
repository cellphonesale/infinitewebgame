// Letters from things that live in the town. Each one writes when something has happened to it, once, and wants a Raland like everybody.
// Their numbers end in three to nine, which an older version of this page takes for a bill from nobody, and leaves alone.
export const TOWN = 5e12, POST = ['goose', 'horses', 'quiet', 'half', 'other', 'bench', 'door'];
export const isTown = id => id >= TOWN, townNo = k => TOWN + 3 + POST.indexOf(k), writer = id => POST[id - TOWN - 3];
export const LETTERS = {
  goose: ['The Goose on the Photocopier: RE: RE: my own face', 'Honk. Please find attached my face. Please find attached my face. I made 400 copies, and every one of them is late.', '嘎。附件是我的脸，共四百份。', 'For 400 copies of one goose, both sides.'],
  horses: ['Forty-One Horses: RECOUNT', 'We have counted ourselves again. We are forty-one. Forty of us have signed: neigh, neigh, neigh, and so on. One of us would rather not say.', '我们又数了一遍。四十一匹。', 'Signed by forty. The other one is writing to you separately.'],
  quiet: ['The quiet one: sorry to bother you', '(neigh.) It is only a small invoice. You need not tell the others.', '（嘶。）不急。', 'It pays one Raland. It is the most it felt able to ask.'],
  half: ['The Sock Shredder: Your left one', 'Here is your invo', '这是你的发', 'This is half an invoice. It has been through him. The machine will take it anyway.'],
  other: ['The Sock Shredder: ice, as promised', 'ice. Sorry. It was stuck to a sock.', '票。对不起。', 'The other half. It fits the first one, nearly.'],
  bench: ['The Judge’s Bench: fine for being early', 'You were early. Nobody asked you to be early. The bench had to be a bench before it was ready.', '你来早了。罚款。', 'It is a fine, so you are paid for having paid it.'],
  door: ['Portrait of a Door: DELIVERY FAILED, I AM A PICTURE', 'You tried to deliver something through me. I am a painting. I would like a horse, and then we can talk about money.', '投递失败。我是一幅画。', 'It takes no Raland until it has had a horse. The Portrait is in LOST, under SOCK MINISTRY.'],
};
export const PAID = { goose: 'Collected. The goose has hung its own face on itself.', horses: 'Collected. Forty of them are wearing the rosette. They are taking turns.', quiet: 'Collected, one Raland. It said thank you, and then it was embarrassed.', half: 'Collected, as far as it goes. He is keeping half a sock for you.', other: 'The two halves have been introduced. They say INVOICE, mostly. He has hung up the whole sock.', bench: 'Collected. The bench now has a clock, so that it can be angry more exactly.', door: 'Collected. The door has been stamped DELIVERED. It is still a picture.' };
export const townEmail = id => { const k = writer(id), [from, en, zh, rule] = LETTERS[k]; return { id, from, twist: 'post', post: k, en, zh, rule }; };
// Nothing writes twice. A letter is queued the moment it is owed, and handed over when there is room.
export const write = (s, k) => (s.sent.includes(k) ? s : { ...s, sent: [...s.sent, k], post: [...s.post, k] });
// How many more times the machine has to run before the other half turns up.
export const LATER_RUNS = 2, DOOR_AFTER = 3;
export const owing = s => { let n = s; if (n.kept >= DOOR_AFTER) n = write(n, 'door'); if (n.paid.includes('half') && n.runs >= n.half + LATER_RUNS) n = write(n, 'other'); return n; };
export const readPost = s => { const list = a => (Array.isArray(a) ? [...new Set(a)].filter(k => POST.includes(k)) : []), sent = list(s.sent), desk = s.inbox.filter(isTown).map(writer), paid = list(s.paid).filter(k => !desk.includes(k)); return { sent: [...new Set([...sent, ...desk, ...paid])], paid, post: list(s.post).filter(k => !desk.includes(k) && !paid.includes(k)), half: Number.isSafeInteger(s.half) && s.half > 0 ? s.half : 0, horsed: s.horsed === true }; };
// What it has on afterwards, in its own room.
const I = 'stroke="#140c26" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"', HORSE = '<path d="M9 33l2-12q6-5 12-3l3-9 3 2 2-2 2 5 3 6-3 2-4-1v12h-3l-1-6h-8l-2 6z"/>';
export const GIFT = {
  goose: `<path fill="#f4b942" ${I} d="M5 5h34v36H5z"/><path fill="#8fd0ee" d="M10 10h24v26H10z"/><g ${I}><path fill="#fff" d="M14 36V22q0-9 8-9t8 9v14z"/><path fill="#ff9a2e" d="M30 20l8 3-8 3z"/></g><circle cx="25" cy="20" r="1.800"/>`,
  horses: `<path fill="#a93a26" ${I} d="M15 26l-6 17 8-3 5 4 5-4 8 3-6-17z"/><circle cx="22" cy="18" r="15" fill="#ffe94d" ${I}/><text x="22" y="24">41</text>`,
  quiet: `<g fill="#fff" ${I}>${HORSE}</g>`,
  half: `<path fill="#ff5fa2" ${I} d="M12 4h18v14l-5 4-5-4-8 5z"/>`,
  other: `<path fill="#ff5fa2" ${I} d="M12 4h18v22q0 14-16 14-9-1-8-8 6-3 6-8z"/><path fill="none" stroke="#fff" stroke-width="2.600" stroke-dasharray="4 3" d="M10 21h22"/>`,
  bench: `<circle cx="22" cy="23" r="17" fill="#fff6e6" ${I}/><path fill="none" ${I} d="M22 23V11M22 23l-8-4"/><text x="22" y="37" style="font-size:9px">EARLY</text>`,
  door: `<path fill="#fff" ${I} stroke-dasharray="4 3" d="M5 7h34v30H5z"/><path fill="#8a5a3c" ${I} d="M15 12h14v20H15z"/><path fill="none" stroke="#c01226" stroke-width="4" d="M3 32L41 14"/>`,
};
export const SEAT = { goose: '[data-room="goose"] .portrait, #prop-goose', horses: '[data-room="museum"] .portrait, #bt-box', quiet: '[data-room="museum"] .portrait, #bt-box, #prop-horse', half: '[data-room="busy"] .portrait', other: '[data-room="busy"] .portrait', bench: '#wd-go', door: '#portrait' };
// The pins that belong to whoever has just been paid.
export const OWN = { goose: ['goose', 'buried', 'goosed'], horses: ['vote', 'neigh'], quiet: ['quiet'], half: ['shred'], other: ['shred'], bench: ['judge', 'ruling'], door: ['horsein'] };
export function setupTownmail({ pins, find }) {
  let last = [];
  const wear = paid => { last = paid; if (paid.includes('other')) document.querySelectorAll('.tm-half').forEach(x => x.remove()); for (const k of paid) { if (k === 'half' && paid.includes('other')) continue; for (const at of document.querySelectorAll(SEAT[k])) { if (at.querySelector(`:scope > .tm-${k}`)) continue; const g = document.createElement('span'); g.className = `tm-gift tm-${k}`; g.setAttribute('aria-hidden', 'true'); g.innerHTML = `<svg viewBox="0 0 44 46">${GIFT[k]}</svg>`; at.append(g); } } };
  addEventListener('posted', e => wear(e.detail)); addEventListener('yard', () => wear(last));
  addEventListener('postpaid', e => { const k = e.detail, seats = [...document.querySelectorAll(SEAT[k])]; for (const p of pins().list()) if (OWN[k].includes(p.id) || (p.id.startsWith('el:') && seats.some(x => { const el = find(p.id.slice(3)); return el && (x.contains(el) || el.contains(x)); }))) pins().pulse(p.id); });
}
