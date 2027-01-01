// Gravity in the parlour belongs to three ducks. Applications are made on Form 3695.
export const HOLD_MS = 33000;
export const DUCKS = ['Gerald', 'Pamela', 'Vice-Gerald'];
const WEAKNESS = { Gerald: 'hat', Pamela: 'compliment', 'Vice-Gerald': 'crumb' };
export const soupTime = d => d.getDay() === 5 && d.getHours() === 1 && d.getMinutes() === 33;
const quacks = (d, offer, now) => offer === WEAKNESS[d] && !(d === 'Pamela' && soupTime(now));
// offers: { Gerald: 'hat', ... }. Exactly two ducks must be approached.
export function hearing(offers, now = new Date()) {
  const asked = DUCKS.filter(d => offers[d]);
  if (asked.length !== 2) return { valid: false, quacks: [], carried: false };
  const won = asked.filter(d => quacks(d, offers[d], now));
  return { valid: true, quacks: won, carried: won.length === 2 };
}
const NO = {
  Gerald: { crumb: 'Gerald looked at the crumb as if it had spoken.', compliment: 'Gerald already knew. His head is cold.' },
  Pamela: { crumb: 'Pamela has crumbs. Nobody ever says anything nice.', hat: 'Pamela put the hat on a smaller duck.' },
  'Vice-Gerald': { hat: 'Vice-Gerald tried to eat the hat. He is so hungry.', compliment: 'Vice-Gerald cannot eat a compliment.' },
};
export function minutes(offers, now = new Date()) {
  return DUCKS.filter(d => offers[d]).map(d => {
    if (quacks(d, offers[d], now)) return `${d}: QUACK.`;
    return d === 'Pamela' && soupTime(now) ? 'Pamela is HAVING HER SOUP.' : NO[d][offers[d]];
  });
}

export function setupDucks({ say }) {
  const $ = id => document.getElementById(id), form = $('form-3695'), dialog = $('pond');
  let ends;
  const ledger = (head, lines = []) => {
    $('duck-ledger').replaceChildren(...[head, ...lines].map((t, i) => {
      const el = document.createElement(i ? 'span' : 'strong');
      el.textContent = t;
      return el;
    }));
  };
  const rest = () => { $('room').classList.remove('float', 'sink'); ledger('Gravity: as usual.', ['Ring for a hearing.']); };
  const offers = () => Object.fromEntries(DUCKS.map(d => [d, form.elements[d].value]));
  const count = () => {
    const n = DUCKS.filter(d => form.elements[d].value).length;
    $('file-3695').disabled = n !== 2;
    $('file-3695').textContent = n === 2 ? 'File the motion' : 'Approach exactly two ducks';
  };
  $('bell').onclick = () => { form.reset(); count(); dialog.showModal(); };
  $('withdraw').onclick = () => dialog.close();
  form.onchange = count;
  form.onsubmit = e => {
    e.preventDefault();
    const now = new Date(), result = hearing(offers(), now), way = form.elements.motion.value;
    if (!result.valid) return;
    dialog.close();
    if (result.carried) {
      clearTimeout(ends);
      $('room').classList.remove('float', 'sink');
      $('room').classList.add(way);
      ends = setTimeout(rest, HOLD_MS);
    }
    const head = result.carried ? `MOTION CARRIED: EVERYTHING ${way === 'float' ? 'FLOATS' : 'SINKS'}. 33 seconds.` : 'MOTION WADDLED OUT';
    ledger(head, minutes(offers(), now));
    say(head);
  };
  rest();
}
