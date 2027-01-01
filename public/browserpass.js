// One passport, belonging to one browser. It needs 3516 stamps. It has never had them.
export const NEEDED = 3516, EACH = 37, RESET = 3515;
export function readPass(raw) {
  try { const s = JSON.parse(raw); if (Number.isInteger(s.stamps) && s.stamps >= 0 && s.stamps < RESET && s.stamps % EACH === 0 && Number.isSafeInteger(s.visa) && s.visa >= 1) return { stamps: s.stamps, visa: s.visa }; } catch {}
  return { stamps: 0, visa: 1 };
}
// 95 clicks of 37 make 3515 exactly, one short.
export const stamp = s => (s.stamps + EACH >= RESET ? { stamps: 0, visa: s.visa + 1, reset: true } : { stamps: s.stamps + EACH, visa: s.visa, reset: false });
const FOUND = { ham: 'A ham. It says it is the browser’s uncle.', hoofsock: 'A horse’s sock. The horse has never owned one.', engineer: 'Absurdity Engineer, doing nothing, in the background, on purpose.' };
export function setupBrowserPass({ store, say, burp }) {
  const $ = id => document.getElementById(id), room = $('passport'), found = new Set();
  let s = readPass(store.get('browserpass'));
  const show = text => {
    $('pass-count').textContent = `${s.stamps} of ${NEEDED} stamps`; $('visa').textContent = `Visa No. ${s.visa}`;
    $('ink').replaceChildren(...Array.from({ length: Math.min(24, Math.ceil(s.stamps / EACH / 4)) }, (_, i) => { const b = document.createElement('b'); b.textContent = 'STAMPED'; b.style.left = `${(i * 29) % 72}%`; b.style.top = `${(i * 17) % 82}%`; b.style.rotate = `${(i * 23) % 50 - 25}deg`; return b; }));
    if (text) $('pass-says').textContent = text;
  };
  $('stamp-it').onclick = () => {
    s = stamp(s); store.set('browserpass', JSON.stringify({ stamps: s.stamps, visa: s.visa }));
    if (s.reset) { burp(8); show('THE OFFICE HAS JUST BEEN RESET. PLEASE DO NOT REMEMBER THE STAMPS. (You had 3515.)'); say($('pass-says').textContent); } else show(`Stamped ${EACH} times. ${NEEDED - s.stamps} to go.`);
  };
  room.querySelectorAll('[data-stowaway]').forEach(b => { b.onclick = () => { found.add(b.dataset.stowaway); b.classList.add('found'); show(`${FOUND[b.dataset.stowaway]} Stowaways found: ${found.size} of 3.`); say($('pass-says').textContent); }; });
  $('pass-open').onclick = () => { show('This passport belongs to one browser. Please do not ask which.'); room.showModal(); };
  $('pass-leave').onclick = () => room.close();
  // The booth opens once somebody has been let in.
  const open = () => { if (Number(store.get('arrivals')) > 0) $('booth-pass').hidden = false; };
  open(); setInterval(open, 2000);
}
