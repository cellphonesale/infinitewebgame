// You are leaking horse. Every room you leave puts one hair on you, and hair is heavy here.
export const HAIR = 37, SECOND_HORSE = 1481, COMBS = 40;
export const grams = hairs => hairs * HAIR;
export const owns = hairs => grams(hairs) >= SECOND_HORSE;
export const REPLIES = ['There is ONE horse. It is in the name.', 'It is on the SIGN. We paid for the sign by the letter.', 'Our gift shop sells ONE postcard.', 'The horse has asked who you are wearing.', 'We would have to change the (1). Do you know what a (2) costs?', 'The horse says he has always felt like enough. HAS HE BEEN WRONG?', 'We are not crying. The building is old. It leaks. It is leaking from our eyes.'];
export function readHair(raw) {
  try { const s = JSON.parse(raw); if ([s.hairs, s.won].every(n => Number.isInteger(n) && n >= 0) && s.hairs < 1000) return { hairs: s.hairs, won: s.won }; } catch {}
  return { hairs: 0, won: 0 };
}
export function setupHorsehair({ store, say, burp }) {
  const $ = id => document.getElementById(id), court = $('hair-court');
  let s = readHair(store.get('hair')), last = null, combed = 0, denied = 0, over = false;
  const save = () => store.set('hair', JSON.stringify(s));
  const show = () => {
    $('hair-tally').hidden = !s.hairs && !s.won;
    $('hair-says').textContent = `${s.hairs} ${s.hairs === 1 ? 'hair' : 'hairs'}. ${grams(s.hairs).toLocaleString('en')} g of horse.`;
    $('hair-go').hidden = !owns(s.hairs);
    $('hair-frame').hidden = !s.won; $('hair-frame').textContent = `TWO (2) HORSE MUSEUM, AGAINST OUR WILL.${s.won > 1 ? ` (x${s.won})` : ''}`;
  };
  const tell = text => { $('court-line').textContent = text; say(text); };
  const buttons = () => { $('comb').textContent = `COMB IT OFF (${COMBS - combed})`; $('deny-horse').textContent = 'DENY HORSE'; $('comb').hidden = $('deny-horse').hidden = over; $('court-award').hidden = !over; };
  const open = () => {
    if (document.querySelector('dialog[open]')) return;
    combed = denied = 0; over = false; buttons(); court.showModal();
    tell(`You are carrying ${grams(s.hairs).toLocaleString('en')} g. That is legally A Second Horse. One (1) Horse Museum is FURIOUS.`);
  };
  const win = text => { over = true; s = { hairs: 0, won: s.won + 1 }; save(); show(); buttons(); burp(6); tell(text); };
  $('comb').onclick = () => {
    combed++;
    for (let i = 0; i < 3; i++) { const h = document.createElement('i'); h.className = 'hair'; h.style.left = `${20 + Math.random() * 60}%`; h.style.setProperty('--x', `${Math.random() * 300 - 150}px`); h.style.setProperty('--r', `${Math.random() * 720 - 360}deg`); court.append(h); setTimeout(() => h.remove(), 1300); }
    if (combed >= COMBS) win('It is all off. It has formed a pile. The pile is standing up. It is a horse.'); else buttons();
  };
  $('deny-horse').onclick = () => { const line = REPLIES[denied++]; if (denied >= REPLIES.length) win(`“${line}” The Museum has given in. It would like a hug.`); else { $('deny-horse').classList.toggle('firm'); tell(`The Museum: “${line}”`); } };
  $('hair-go').onclick = open; $('court-leave').onclick = () => court.close();
  addEventListener('click', e => {
    const room = e.target.closest?.('[data-room]')?.dataset.room;
    if (!room || room === 'quiet') return;
    const left = last && last !== room; last = room;
    if (!left) return;
    s = { ...s, hairs: Math.min(999, s.hairs + 1) }; save(); show();
    // Called once, when you cross the line. After that it waits in the Pile. If the button opened a room, that comes first.
    if (owns(s.hairs) && !owns(s.hairs - 1)) setTimeout(open, 0);
  });
  show();
}
