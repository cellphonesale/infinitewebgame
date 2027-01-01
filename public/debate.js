// Policy 3916. The Alarm Clock and the Staring Booth are suing each other for Friday, 2:09.
export const ENOUGH = 3916, LOUDEST = 459, ROUNDS = 9;
export const LINES = [
  ['I rang first.', 'You cannot even blink.'], ['I have a snooze button and a mother.', 'I have seen your mother. I saw her for eleven hours.'],
  ['You are a cupboard with an eye in it.', 'You are a saucepan with anxiety.'], ['You lost a contest to a painting of a pear.', 'You have been 1:18 since you were born.'],
  ['You cry when people cut onions NEAR you.', 'You wake people up and then have NOTHING TO SAY.'], ['YOUR PUPIL IS A BUTTON FROM A COAT.', 'YOUR BELLS ARE TWO SMALL HATS.'],
  ['2:09 TOLD ME IT FEELS WATCHED.', '2:09 TOLD ME IT FEELS RUNG.'], ['I WILL RING INSIDE YOUR LID.', 'I WILL LOOK AT YOU UNTIL YOU ARE A SUNDIAL.'], ['BRRRRRRRRRRRRING.', '. . . . . . . . . .'],
];
// A side matter: is it large? Argued in this order, then it stops raining.
export const WEATHER = [['FOR', 'It has its own weather.'], ['AGAINST', 'Weather is not size.'], ['FOR', 'Then why is it raining on your podium?']];
export const SPEAK_MS = 2400, RAIN_MS = 6000;
export const fresh = () => ({ alarm: 0, booth: 0 });
export const total = s => s.alarm + s.booth;
export const roundOf = s => Math.min(ROUNDS - 1, Math.floor(total(s) * ROUNDS / ENOUGH));
export const loudness = (rnd = Math.random) => 1 + Math.floor(rnd() * LOUDEST);
export const burpFor = (s, side, db) => ({ ...s, [side]: s[side] + db });
export const settled = s => total(s) >= ENOUGH;
export function readCase(raw) {
  try { const s = JSON.parse(raw); if ([s.alarm, s.booth, s.appeals].every(n => Number.isSafeInteger(n) && n >= 0) && !settled(s)) return { alarm: s.alarm, booth: s.booth, appeals: s.appeals }; } catch {}
  return { ...fresh(), appeals: 0 };
}
export function setupDebate({ store, say, burp }) {
  const $ = id => document.getElementById(id), sides = [...document.querySelectorAll('[data-side]')];
  let s = readCase(store.get('debate'));
  const show = text => {
    const r = roundOf(s);
    ['alarm', 'booth'].forEach((side, i) => { const q = $(`says-${side}`); q.textContent = `${side === 'alarm' ? 'The Alarm' : 'The Booth'}: “${LINES[r][i]}”`; q.style.fontSize = `${0.95 + r * 0.09}rem`; });
    $('decibels').textContent = `Round ${r + 1} of ${ROUNDS}. Alarm ${s.alarm} dB, Booth ${s.booth} dB. Appeals: ${s.appeals}`;
    $('court-says').textContent = text;
  };
  const save = () => store.set('debate', JSON.stringify(s));
  sides.forEach(b => { b.onclick = () => {
    const side = b.dataset.side, db = loudness(); s = burpFor(s, side, db); burp(1 + Math.ceil(db / 60)); $('judge').toggleAttribute('hidden', true);
    if (!settled(s)) { save(); return show(`You burped ${db} decibels for the ${side === 'alarm' ? 'Alarm' : 'Booth'}. It has been entered as evidence.`); }
    const heard = total(s); s = { ...fresh(), appeals: s.appeals + 2 }; save(); $('judge').toggleAttribute('hidden', false);
    show(`${heard} decibels. Judge Flappy Turd says: “One more thing. I award 2:09 to A CRUMB.” Both sides have appealed.`); say($('court-says').textContent);
  }; });
  // It talks in its own strip, so nothing it says can move or cover the buttons you vote with.
  const stage = $('wd-stage'), line = $('wd-line'); let turn = -1, next;
  const speak = () => {
    turn++; stage.classList.remove('wd-rain'); stage.dataset.says = WEATHER[turn]?.[0] ?? '';
    if (turn >= WEATHER.length) { turn = -1; line.textContent = 'The rain has stopped. Nobody won.'; return; }
    const [who, words] = WEATHER[turn], last = turn === WEATHER.length - 1; line.textContent = `${who}: “${words}”`; say(line.textContent); stage.classList.toggle('wd-rain', last); next = setTimeout(speak, last ? RAIN_MS : SPEAK_MS);
  };
  $('wd-go').onclick = () => { clearTimeout(next); turn = -1; speak(); };
  show('The court is open. Burp for whoever you believe.');
}
