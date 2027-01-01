import { claims, AWAY_MS } from './hooks.js';
// Raland Invoice Office 3905. Totals are BigInt, so there is no most. The account only holds what you owe, in tenths.
export const FIRST = 3905n, PRINT = 3n, BACK = 4n, TOWEL = 5, LIMIT = 8n, SELF = 8930, WAITING = 99, INBOX = 12, PULL_MS = 150, MAIL_S = 8;
export const open = () => ({ pocket: 0n, owed: 0, mails: 0, printed: 0n, waiting: [], settled: 0, letters: 0, inbox: [] });
export const SENDERS = [
  ['Gerald', '发票呢？', 'Where is the invoice?'], ['Vice-Gerald', '我才是经理', 'I am the real Gerald. Pay me.'], ['Pamela', '你的拉兰在睡觉', 'Your Raland is asleep on my desk.'],
  ['Customs house', '火腿被扣留', 'Your ham is detained.'], ['Night Deposit', '半夜收款', 'We received something. It is damp.'],
];
// inbox: [{ id, opened }], newest first. The id also says who sent it. When it is full, old opened mail goes first.
export const sender = id => SENDERS[(id - 1) % SENDERS.length];
export function deliver(s) {
  const id = s.letters + 1, inbox = [{ id, opened: false }, ...s.inbox];
  if (inbox.length > INBOX) { const old = inbox.findLastIndex(m => m.opened); inbox.splice(old < 0 ? inbox.length - 1 : old, 1); }
  return { ...s, letters: id, inbox };
}
export const urgent = n => n % 5 === 0;
export const letter = n => (urgent(n) ? `No. ${n}. URGENT 紧急: 没事。 Nothing is needed. Goodbye.` : `No. ${n}. 您好, INVOICE ME. 请给我开发票。`);
export const mail = s => ({ ...s, mails: s.mails + 1 });
export const caught = s => ({ ...s, pocket: s.pocket + 1n });
export const click = s => caught(mail(s));
// Every invoice eats three Ralands and brings four back. Feed it everything and both totals run away.
const file = (s, count) => { const printed = s.printed + count; return { ...s, printed, owed: s.owed + (s.printed < LIMIT && printed >= LIMIT ? SELF : 0) }; };
export function print(s, count = 1n) { return count < 1n || s.pocket < PRINT * count ? s : deliver({ ...file(s, count), pocket: s.pocket + (BACK - PRINT) * count }); }
// Each email opens once, and opening it files one invoice.
export const read = (s, id) => (s.inbox.some(m => m.id === id && !m.opened) ? { ...file(s, 1n), inbox: s.inbox.map(m => (m.id === id ? { id, opened: true } : m)) } : s);
export const printAll = s => print(s, s.pocket / PRINT);
// Only ever adds. Nothing else in the office is touched.
export const earn = (s, n) => (n > 0n ? { ...s, pocket: s.pocket + n } : s);
export const bill = (s, price) => (s.waiting.length >= WAITING ? s : { ...s, waiting: [...s.waiting, price] });
export function settle(s) { const [price, ...waiting] = s.waiting; return price === undefined || s.pocket < BigInt(price) ? s : { ...s, pocket: s.pocket + 1n, waiting, settled: s.settled + 1 }; }
export const fine = (s, tenths) => ({ ...s, owed: s.owed + tenths });
export const balance = s => (s.owed ? `-${(s.owed / 10).toLocaleString('en', { minimumFractionDigits: 1 })}` : '0');
const WORDS = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
export function short(n) {
  const d = n.toString(); if (d.length < 7) return n.toLocaleString('en');
  const group = Math.floor((d.length - 1) / 3) - 2, lead = (d.length - 1) % 3 + 1;
  return group < WORDS.length ? `${d.slice(0, lead)}.${d.slice(lead, lead + 2)} ${WORDS[group]}` : `${d[0]}.${d.slice(1, 3)} × 10^${(d.length - 1).toLocaleString('en')}`;
}
export const pack = s => JSON.stringify({ ...s, pocket: s.pocket.toString(), printed: s.printed.toString() });
// Saves from before the inbox have none, and a broken inbox never costs anybody their Ralands.
function readInbox(s) {
  const ok = Number.isSafeInteger(s.letters) && s.letters >= 0 && Array.isArray(s.inbox) && s.inbox.length <= INBOX && s.inbox.every((m, i) => Number.isSafeInteger(m?.id) && m.id > 0 && m.id <= s.letters && typeof m.opened === 'boolean' && (!i || m.id < s.inbox[i - 1].id));
  return ok ? { letters: s.letters, inbox: s.inbox.map(({ id, opened }) => ({ id, opened })) } : { letters: 0, inbox: [] };
}
export function readOffice(raw) {
  try {
    const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0, big = x => typeof x === 'string' && /^\d{1,100000}$/.test(x);
    if (big(s.pocket) && big(s.printed) && [s.owed, s.mails, s.settled].every(n) && Array.isArray(s.waiting) && s.waiting.length <= WAITING && s.waiting.every(p => p === TOWEL || p === TOWEL * 3)) return { pocket: BigInt(s.pocket), owed: s.owed, mails: s.mails, printed: BigInt(s.printed), waiting: s.waiting, settled: s.settled, ...readInbox(s) };
  } catch {}
  return open();
}
export function setupRaland({ store, say, burp }) {
  const $ = id => document.getElementById(id), watchers = [], card = document.querySelector('.raland-pair');
  let s = readOffice(store.get('raland')), post = [], pulled = 0, seconds = 0, near = false;
  const show = () => {
    $('pocket').textContent = `Ralands: ${short(s.pocket)}. Invoices: ${short(s.printed)}. Balance: ${balance(s)}.`;
    $('fapiao').textContent = s.printed ? `发票 No. ${short(FIRST + s.printed - 1n)}` : '发票: none yet'; $('print').disabled = $('print-all').disabled = s.pocket < PRINT;
    $('print-all').textContent = s.pocket >= PRINT ? `FEED EVERYTHING: ${short(s.pocket / PRINT)} 发票` : 'FEED EVERYTHING';
    $('settle').textContent = s.waiting.length ? `Feed ${s.waiting[0]}: pay a towel invoice (${s.waiting.length} waiting)` : 'No towel invoices'; $('settle').disabled = !s.waiting.length || s.pocket < BigInt(s.waiting[0]);
  };
  globalThis.addEventListener('storage', e => { if (e.key === 'coming.raland' && e.newValue) { s = readOffice(e.newValue); show(); mailbox(); } });
  const mailbox = () => {
    const fresh = s.inbox.filter(m => !m.opened).length; $('inbox-says').textContent = s.inbox.length ? `Inbox: ${fresh} unopened` : 'Inbox: empty. Print an invoice.';
    $('emails').replaceChildren(...s.inbox.map(({ id, opened }) => {
      const [from, zh, en] = sender(id), li = document.createElement('li'), b = document.createElement('button'), part = (tag, text, lang) => Object.assign(document.createElement(tag), { textContent: text, lang: lang ?? '' });
      b.type = 'button'; b.dataset.mail = id; b.classList.toggle('opened', opened); b.setAttribute('aria-disabled', opened);
      b.append(part('b', from, 'en'), part('span', zh, 'zh'), part('span', en, 'en'), part('small', opened ? 'OPENED. One invoice filed.' : 'Open', 'en')); li.append(b); return li;
    }));
  };
  const letters = () => $('inbox').replaceChildren(...post.map(text => Object.assign(document.createElement('li'), { textContent: text, className: /^No\. \d+\. URGENT/.test(text) ? 'urgent' : '' })));
  const put = (next, text) => { const mailed = next.inbox !== s.inbox; s = next; store.set('raland', pack(s)); if (mailed) mailbox(); if (text) { post = [text, ...post].slice(0, INBOX); letters(); } show(); watchers.forEach(f => f(s)); };
  const chunk = () => { const m = $('machine'); m.classList.remove('chunk'); void m.offsetWidth; m.classList.add('chunk'); burp(3); };
  const itself = was => { if (was.printed >= LIMIT || s.printed < LIMIT) return false; put(s, 'THE MACHINE → YOU: I have invoiced MYSELF. 893 Ralands. You are paying. 谢谢。'); say('The machine has invoiced itself. Your balance is negative forever.'); return true; };
  $('emails').onclick = e => {
    const id = Number(e.target.closest('[data-mail]')?.dataset.mail), was = s, next = read(s, id); if (next === s) return;
    put(next); $('emails').querySelector(`[data-mail="${id}"]`)?.focus({ preventScroll: true }); if (!itself(was)) say(`${sender(id)[0]}: ${sender(id)[2]} One invoice filed.`);
  };
  const pull = next => {
    const now = Date.now(); if (now - pulled < PULL_MS) return; pulled = now;
    const was = s; put(next(s)); if (s === was) return; chunk();
    if (itself(was)) return;
    say(s.settled > was.settled ? 'Ka-chunk. Towel invoice collected.' : `Ka-chunk. ${short(s.printed)} invoices. ${short(s.pocket)} Ralands.`);
  };
  $('raland').onclick = () => put(click(s), letter(s.mails + 1));
  const drifter = $('drifter'), drift = claims(); drifter.onclick = () => { if (!drift.take(0)) return; drifter.classList.add('mr-gone'); setTimeout(() => { drift.free(0); drifter.classList.remove('mr-gone'); }, AWAY_MS); put(caught(s)); drifter.style.top = `${Math.round(Math.random() * 44)}px`; say('Caught a Raland.'); };
  $('print').onclick = () => pull(x => print(x)); $('print-all').onclick = () => pull(printAll); $('settle').onclick = () => pull(settle);
  // The post only arrives while somebody is looking at the office.
  new IntersectionObserver(e => { near = e.at(-1).isIntersecting; }).observe(card);
  setInterval(() => { if (!near || document.hidden || document.querySelector('dialog[open]') || ++seconds < MAIL_S) return; seconds = 0; put(mail(s), letter(s.mails + 1)); }, 1000);
  show(); mailbox();
  return { post: text => put(s, text), earn: (n, text) => put(earn(s, n), text), newest: () => (s.printed ? short(FIRST + s.printed - 1n) : null), pay: n => { if (s.pocket < n) return false; put({ ...s, pocket: s.pocket - n }); return true; }, bill: (price, text) => put(bill(s, price), text), fine: (tenths, text) => put(fine(s, tenths), text), watch: f => { watchers.push(f); f(s); } };
}
