// Goose Luggage Tower, Claim 3986. Nobody packed any of these.
export const WIN = 39n, SHUT_MS = 3986, BAGS = 13, MAYOR = 13;
const STICKERS = ['a star', 'a heart', 'a moon', 'a cross', 'a dot'], COUNT = ['ONE STRIPE', 'TWO STRIPES', 'THREE STRIPES'];
export const ALL = COUNT.flatMap((_, n) => STICKERS.map((_, k) => ({ stripes: n + 1, sticker: k }))).slice(0, BAGS);
export const describe = b => `${COUNT[b.stripes - 1]}, ${STICKERS[b.sticker].toUpperCase()}`;
export function stack(rnd = Math.random) { const a = ALL.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { order: a, wanted: a[Math.floor(rnd() * a.length)] }; }
export const mayors = n => n > 0 && n % MAYOR === 0;
export const readBags = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n : 0; };
export const due = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 43;
const MARK = ['<path d="M30 12l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>', '<path d="M30 31q-12-9-9-15 4-5 9 1 5-6 9-1 3 6-9 15z"/>', '<path d="M34 12q-12 1-12 10t12 10q-6-4-6-10t6-10z"/>', '<path d="M27 12h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/>', '<circle cx="30" cy="22" r="8"/>'];
export const bagArt = (b, i) => `<svg viewBox="0 0 60 44" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round"><path fill="none" d="M22 8V3h16v5"/><rect x="3" y="8" width="54" height="33" rx="5" fill="${['#c98b4a', '#8fb0c9', '#b58fc0', '#8ccf5a'][i % 4]}"/></g>${Array.from({ length: b.stripes }, (_, k) => `<path stroke="#2a1f3d" stroke-width="3" d="M${7 + k * 5} 10v29"/>`).join('')}<g transform="translate(9 1)" fill="#fff" stroke="#2a1f3d" stroke-width="1.5">${MARK[b.sticker]}</g></svg>`;
export function setupGooseTower({ store, say, burp, office }) {
  const $ = id => document.getElementById(id), room = $('twr-room'), stamp = $('twr-stamp');
  let n = readBags(store.get('goosetower')), pile = stack(), held = null, soup = false;
  const card = () => { $('twr-card').textContent = `Claimed: ${n}. Next Mayor’s bag: ${MAYOR - n % MAYOR}.`; };
  const show = text => {
    $('twr-tag').textContent = `CLAIM 3986: ${describe(ALL[pile.wanted])}`; if (text) $('twr-says').textContent = text; stamp.disabled = soup || held === null; stamp.textContent = soup ? 'STAMP (FULL OF SOUP)' : 'STAMP'; card();
    [...$('twr-neck').children].forEach((b, i) => { const id = pile.order[i]; b.innerHTML = bagArt(ALL[id], id); b.setAttribute('aria-label', `Suitcase: ${describe(ALL[id]).toLowerCase()}`); b.setAttribute('aria-pressed', String(held === id)); });
  };
  for (let i = 0; i < BAGS; i++) { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { held = pile.order[i]; show('That one? Stamp it.'); }; $('twr-neck').append(b); }
  stamp.onclick = () => {
    if (soup || held === null) return; const right = held === pile.wanted; held = null;
    if (!right) {
      soup = true; burp(5); office.post('GOOSE LUGGAGE TOWER → YOU: storage, one (1) suitcase nobody packed. It contained soup.'); room.classList.add('twr-soup'); show('IT IS FULL OF SOUP. The goose says “THAT’S MY PANTS.”'); say('That’s my pants.');
      setTimeout(() => { soup = false; room.classList.remove('twr-soup'); show('The goose has changed. Try another bag.'); }, SHUT_MS); return;
    }
    n++; store.set('goosetower', n); pile = stack(); burp(3);
    const no = office.newest(), text = mayors(n) ? `HONK. This is the MAYOR’S bag. He honks your invoice number: ${no ?? 'you have none. He is appalled'}.` : 'HONK. It is yours. You do not remember it. 39 Ralands.'; office.earn(WIN, 'GOOSE LUGGAGE TOWER → YOU: 39 Ralands, found in a suitcase.'); show(text); say(text);
  };
  $('twr-open').onclick = () => { show(soup ? undefined : 'Find the bag on the tag.'); room.showModal(); }; $('twr-leave').onclick = () => room.close();
  const check = () => { $('twr-due').hidden = !due(new Date()); }; setInterval(check, 20000); check(); show();
}
