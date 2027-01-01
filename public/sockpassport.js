// The Sock-Stamp Passport Gobbler. The result is announced first, then the votes are burped.
export const FIRST = 3698, DEPORT = 36;
export const readSocks = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n : 0; };
export const visa = n => FIRST + n - 1;
export const deported = n => n > 0 && n % DEPORT === 0;
export const tally = n => ({ horse: n * 2, accordion: n });
export function setupSockPassport({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), booth = $('gob-stamp'), sock = $('gob-sock');
  let n = readSocks(store.get('sockvisas')), voting;
  const count = () => { const t = tally(n); $('gob-tally').textContent = `Horse ${t.horse.toLocaleString('en')}. Damp Accordion ${t.accordion.toLocaleString('en')}.`; };
  const show = () => { $('gob-visa').textContent = n ? `VISA ${visa(n)}` : 'NO VISA'; };
  booth.onclick = () => {
    n++; store.set('sockvisas', n); show(); const out = deported(n); $('gob-says').textContent = 'HORSE WINS 2 TO 1. Voting will now begin.'; $('gob-votes').textContent = '';
    booth.classList.remove('gob-chew'); void booth.offsetWidth; booth.classList.add('gob-chew'); clearTimeout(voting);
    voting = setTimeout(() => { burp(2); $('gob-votes').textContent = 'BURP: Horse. Horse. Damp Accordion.'; count(); if (out) { $('gob-says').textContent = `SOCK ${visa(n)} IS DEPORTED.`; say(`Sock ${visa(n)} has been deported.`); } }, 450);
    if (out && !calm()) { const fly = sock.cloneNode(true); fly.removeAttribute('id'); fly.setAttribute('class', 'gob-fly'); document.body.append(fly); setTimeout(() => fly.remove(), 4200); }
  };
  show(); count();
}
