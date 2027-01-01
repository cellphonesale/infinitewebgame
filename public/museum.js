// Policy 121. One horse, 121 plaques, and visitors who never leave.
export const PLAQUES = 121, CROWD = 11;
const SUBJECT = ['This horse', 'The horse', 'The same horse', 'Horse (one)', 'The horse you just read about', 'This exact horse', 'Our horse', 'The horse, again', 'The only horse', 'That horse', 'The aforementioned horse'];
const FACT = ['has four legs, which are also in the collection.', 'was discovered standing here.', 'is on loan from itself.', 'has never been a different horse.', 'wears glasses to see the wall.', 'was once Tuesday for an entire afternoon.', 'is believed to be facing this way.', 'declined the audio guide.', 'is not for sale, and has asked twice.', 'is the museum’s largest horse, and its smallest.', 'would like you to read the next one.'];
// 11 openings by 11 facts: every one of the 121 is different.
export const plaque = n => `${SUBJECT[(n - 1) % 11]} ${FACT[Math.floor((n - 1) / 11)]}`;
export const visitors = n => Math.min(CROWD, Math.floor(n / CROWD));
export const readPlaques = raw => { const n = Number(raw); return raw != null && Number.isInteger(n) && n > 0 && n <= PLAQUES + 1 ? n : 0; };
export const horseReads = date => date.getHours() % 12 === 2 && date.getMinutes() === 7;
const stranger = i => {
  // Back row first, and wide enough together to hide the horse.
  const x = 20 + (i * 37 % 11) * 8.6, y = i % 2 ? 22 : 30, c = ['#d96a8a', '#5f8fb0', '#c9a03a', '#6d9a5c', '#8c6bb0'][i % 5];
  return `<g stroke="#2a1f3d" stroke-width="2"><path fill="${c}" d="M${x - 11} 90V${y + 20}q11-14 22 0V90z"/><circle cx="${x}" cy="${y}" r="10" fill="#f0c9a0"/><path fill="${c}" d="M${x - 10} ${y - 3}q10-14 20 0z"/></g>`;
};
export function setupMuseum({ store, say, burp, now = () => new Date() }) {
  const $ = id => document.getElementById(id);
  let n = readPlaques(store.get('museum'));
  const show = text => {
    const v = visitors(n), gold = n > PLAQUES;
    $('plaque-no').textContent = gold ? 'Plaque 122' : `Plaque ${n} of ${PLAQUES}. Visitors: ${v}`;
    $('plaque').textContent = gold ? 'TWO (2) HORSE MUSEUM: DENIED.' : n ? plaque(n) : 'Please begin with plaque 1.';
    $('plaque').classList.toggle('gold', gold);
    $('strangers').innerHTML = Array.from({ length: v }, (_, i) => stranger(i)).join('');
    if (text) $('museum-says').textContent = text;
  };
  const next = himself => {
    if (n > PLAQUES) return show('The museum is complete. The visitors will not leave. The horse is behind them.');
    n++; store.set('museum', n);
    if (n > PLAQUES) {
      for (let i = 0; i < CROWD; i++) setTimeout(() => burp(1 + i), i * 350);
      show('The strangers burped in order. The horse has pooped a golden plaque.');
    } else show(himself ? 'It is 2:07. The horse is reading the plaques himself.' : n === PLAQUES ? 'There are 11 strangers. You cannot see the horse.' : n % CROWD === 0 ? 'A visitor has come in. They will stand there forever.' : 'You read the plaque. The horse listens.');
    if (!himself) say($('plaque').textContent);
  };
  $('read-plaque').onclick = () => next(false);
  setInterval(() => { if (horseReads(now()) && !document.hidden && !document.querySelector('dialog[open]') && !$('read-plaque').closest('.pair').hidden && n < PLAQUES) next(true); }, 5000);
  show('There is one horse. Please do not ask about the other one.');
}
