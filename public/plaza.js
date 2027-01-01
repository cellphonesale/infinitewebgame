// Future Consel Plaza. It is spelled CONSEL. The lawyers sued the dictionary.
export const CLIENT = 2338;
const WHO = { lamp: 'the Lamp', soup: 'the Soup', ham: 'the Ham' };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'The day after Sunday', 'Your birthday', 'Nineteen o’clock'];
const DEEDS = ['disappoint', 'describe in an unkind accent', 'forget the birthday of', 'wave at someone standing behind', 'make a face about', 'tell a secret belonging to', 'outlive', 'sit too near', 'apologise insincerely to', 'finish a sentence on behalf of', 'mistake a cousin for', 'whistle at'];
const pick = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function lawsuit(rnd = Math.random) {
  const id = pick(Object.keys(WHO), rnd);
  return { id, text: `${pick(DAYS, rnd)}: you will ${pick(DEEDS, rnd)} ${WHO[id]}.` };
}
export function readCase(raw) {
  let c;
  try { c = JSON.parse(raw); } catch { /* shredded */ }
  const n = v => (Number.isSafeInteger(v) && v > 0 ? v : 0);
  return { denials: n(c?.denials), sorry: { lamp: n(c?.sorry?.lamp), soup: n(c?.sorry?.soup), ham: n(c?.sorry?.ham) } };
}
export const crumbs = c => c.denials * CLIENT;
export const lonely = c => c.denials >= 3;
export const tilt = (c, id) => (c.sorry[id] * 7) % 360;

export function setupPlaza({ store, say }) {
  const $ = id => document.getElementById(id);
  let file = readCase(store.get('case')), suit = null;
  const show = text => {
    for (const id of Object.keys(WHO)) {
      document.documentElement.style.setProperty(`--tilt-${id}`, `${tilt(file, id)}deg`);
      document.body.classList.toggle(`smug-${id}`, file.sorry[id] > 0);
    }
    document.body.classList.toggle('lonely-invoice', lonely(file));
    $('invoice').textContent = `Invoice: ${crumbs(file)} crumbs`;
    $('pay').hidden = !lonely(file) || !!suit;
    $('apologise').hidden = $('deny').hidden = !suit;
    if (text) { $('plaza-says').textContent = text; say(text); }
  };
  const settle = change => {
    file = readCase(store.get('case') ?? JSON.stringify(file));
    change();
    store.set('case', JSON.stringify(file));
    suit = null;
  };
  $('buzzer').onclick = () => {
    if (suit) return show(`Your lawyer has not finished. ${suit.text}`);
    suit = lawsuit(); show(suit.text);
  };
  $('apologise').onclick = () => {
    const { id } = suit;
    settle(() => { file.sorry[id]++; });
    show(`${WHO[id][0].toUpperCase() + WHO[id].slice(1)} accepts, and is smug about it. It has turned 7 degrees.`);
    $('buzzer').focus();
  };
  $('deny').onclick = () => {
    settle(() => { file.denials++; });
    show(file.denials === 3 ? 'Denied. The invoice has become LONELY. It has climbed onto the Chair.' : `Denied in advance. ${CLIENT} crumbs have been added.`);
    $('buzzer').focus();
  };
  $('pay').onclick = () => show('The invoice refuses to be paid. It would just like someone to sit with.');
  show(); $('plaza-says').textContent = `You are client ${CLIENT}. You always have been.`;
}
