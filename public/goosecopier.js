import { NAMES, onVisit } from './visits.js';
// Goose Copier Act. Always policy. Rooms are counted by their fixed id, so a renamed room is still the same room.
export const SHEETS = 3265, PER_HONK = 95, MAX_COPIES = 4, SHOWN = 6;
export const label = (room, n) => `${'COPY OF '.repeat(Math.min(MAX_COPIES, n))}${NAMES[room]}`;
// The newest copy is always last. When the next honk would run dry, the office is reset.
export function honk(s, room) {
  const { [room]: n = 0, ...rest } = s.copies, next = { toner: s.toner - PER_HONK, copies: { ...rest, [room]: Math.min(MAX_COPIES, n + 1) } };
  return { ...next, empty: next.toner < PER_HONK };
}
export const refill = () => ({ toner: SHEETS, copies: {} });
export function readCopier(raw) {
  try {
    const s = JSON.parse(raw);
    if (Number.isInteger(s.toner) && s.toner >= PER_HONK && s.toner <= SHEETS && (SHEETS - s.toner) % PER_HONK === 0 && s.copies && typeof s.copies === 'object' && !Array.isArray(s.copies) && Object.entries(s.copies).every(([r, n]) => Object.hasOwn(NAMES, r) && Number.isInteger(n) && n > 0 && n <= MAX_COPIES)) return { toner: s.toner, copies: s.copies };
  } catch {}
  return refill();
}
export function setupGooseCopier({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), tray = $('copies');
  let s = readCopier(store.get('copier')), flying;
  const sheet = ([room, n], i) => {
    const p = document.createElement('button'), art = document.querySelector(`.shelf [data-room="${room}"] > .portrait svg`)?.cloneNode(true);
    if (art) { [art, ...art.querySelectorAll('[id]')].forEach(x => x.removeAttribute('id')); art.removeAttribute('role'); art.setAttribute('aria-hidden', 'true'); p.append(art); }
    p.type = 'button'; p.dataset.copy = room; p.setAttribute('aria-label', `Follow the ${label(room, n)}`); p.append(Object.assign(document.createElement('b'), { textContent: label(room, n) })); p.style.rotate = `${[-5, 4, -2, 6, -4, 3][i % 6]}deg`; return p;
  };
  const show = () => { clearTimeout(flying); tray.classList.remove('flap'); tray.replaceChildren(...Object.entries(s.copies).slice(-SHOWN).map(sheet)); $('toner').textContent = `Toner: ${s.toner.toLocaleString('en')} sheets.`; };
  onVisit(room => {
    const r = honk(s, room); s = { toner: r.toner, copies: r.copies }; show();
    $('goose-says').textContent = `HONK. ${label(room, s.copies[room])}.`;
    if (r.empty) {
      s = refill(); $('goose-says').textContent = 'THE OFFICE HAS JUST BEEN RESET. PLEASE DO NOT'; $('toner').textContent = `Toner: ${SHEETS.toLocaleString('en')} sheets.`; burp(8); say($('goose-says').textContent);
      if (calm()) show(); else { tray.classList.add('flap'); flying = setTimeout(show, 1600); }
    }
    store.set('copier', JSON.stringify(s)); if (r.empty) dispatchEvent(new CustomEvent('buried')); return r.empty ? 'The goose ran out of toner.' : `Goose: ${label(room, s.copies[room])}.`;
  });
  show();
}
