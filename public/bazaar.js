// The Wobbling Bazaar. One crumb, 3903 wobbles, since forever.
export const PRICE = 3903, PRESSES = 59;
export const payFor = press => (press === PRESSES ? 75 : 66);
export function readStall(raw) {
  let s;
  try { s = JSON.parse(raw); } catch { /* crumbs in the ledger */ }
  const press = Number.isSafeInteger(s?.press) && s.press > 0 && s.press < PRESSES ? s.press : 0;
  const spare = Number.isSafeInteger(s?.spare) && s.spare > 0 ? s.spare : 0;   // one wobble per crumb sold back
  return { press, spare };
}
export const balance = s => s.spare + s.press * 66;
// Press 59 reaches the price exactly. The crumb is sold, then bought straight back for one wobble.
export function haggle(s) {
  s.press++;
  const paid = payFor(s.press);
  if (s.press < PRESSES) return { paid, sold: false };
  s.press = 0; s.spare++;
  return { paid, sold: true };
}
export const PATTER = ['This crumb has a mortgage!', 'This crumb was at my wedding. It objected.', 'You cannot rush a crumb. I have tried. It sued.', 'The crumb speaks French, but only to bread.', 'My knees are jelly. My prices are NOT.', 'This crumb has seen the inside of a duke.', 'I raised this crumb from a smaller crumb.', 'It is load-bearing. Do not breathe.', 'The crumb has asked who you are. I said nobody.', 'One more wobble and we are legally cousins.', 'FINE. TAKE IT. Nearly. Not yet.'];
export const patter = press => (press % 5 ? null : PATTER[press / 5 - 1]);

export function setupBazaar({ store, say }) {
  const $ = id => document.getElementById(id);
  let stall = readStall(store.get('bazaar'));
  const show = text => {
    $('wobbles').textContent = `Crumb: ${PRICE} wobbles. You have ${balance(stall)}.`;
    if (text) $('bazaar-says').textContent = text;
  };
  $('haggle').onclick = () => {
    stall = readStall(store.get('bazaar') ?? JSON.stringify(stall));
    const { paid, sold } = haggle(stall);
    store.set('bazaar', JSON.stringify(stall));
    const line = patter(stall.press);
    show(sold ? 'SOLD! And bought back, for one wobble. Mrs. Jellyleg has restocked. It is the same crumb.' : line ? `Mrs. Jellyleg: “${line}”` : stall.press % 5 === 1 ? `You wobble. ${paid} wobbles are yours.` : null);
    if (sold) $('receipt').hidden = false;
    if (sold || line) say($('bazaar-says').textContent);
    const art = $('stall');
    art.classList.remove('wobbling'); void art.getBoundingClientRect(); art.classList.add('wobbling');
  };
  $('receipt').hidden = !stall.spare;
  show('Mrs. Jellyleg has one crumb left. She has always had one crumb left.');
}
