// The Sock Casino has repossessed the horse. Policy 1129. Money is counted in hundredths of a sock.
export const OPENING_DEBT = 112900, STICKER = 1129;
export const ROOMS = ['ministry', 'arcade', 'stairs', 'ducks', 'plaza', 'signin', 'alarm', 'warning', 'bazaar', 'booth', 'hole', 'deposit'];
export const readRepo = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= OPENING_DEBT ? n : OPENING_DEBT; };
export const payOne = debt => debt - 100 + 133;
export const stickers = debt => Math.min(ROOMS.length, Math.floor((debt - OPENING_DEBT) / STICKER));
export const inSocks = debt => (debt / 100).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/, ',');

export function setupRepo({ store, say }) {
  const $ = id => document.getElementById(id);
  let debt = readRepo(store.get('repo'));
  const show = text => {
    const n = stickers(debt);
    $('iou-edge').textContent = `I.O.U. ${inSocks(debt)} SOCKS`;
    $('repo-debt').textContent = `The Horse Museum owes ${inSocks(debt)} socks.`;
    ROOMS.slice(0, n).forEach((id, i) => {
      const room = document.querySelector(`[data-room="${id}"]`);
      if (!room || room.querySelector('.sold')) return;
      room.append(Object.assign(document.createElement('b'), { className: 'sold', textContent: `SOLD No. ${i + 1}` }));
    });
    $('horse-leg').toggleAttribute('hidden', n < 4);   // SVG has no .hidden
    if (text) $('repo-says').textContent = text;
  };
  $('pay-sock').onclick = () => {
    const before = stickers(debt);
    debt = payOne(Math.max(debt, readRepo(store.get('repo'))));
    store.set('repo', debt);
    const n = stickers(debt);
    show(n > before ? (n === 4 ? 'Sticker 4. A horse leg has come in. It is tapping.' : `The Casino has sold a room. That is sticker ${n}.`) : 'Thank you for your sock. 1.33 socks of interest have been added.');
    if (n > before) say($('repo-says').textContent);
  };
  show('The House has the horse. The horse has a lawyer. Pay one sock to help.');
}
