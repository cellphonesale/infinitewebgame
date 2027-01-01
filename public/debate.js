// Policy 3916. The Alarm Clock and the Staring Booth are suing each other for Friday, 2:09.
export const ENOUGH = 3916, LOUDEST = 459, ROUNDS = 9;
export const LINES = [
  ['I rang first.', 'You cannot even blink.'], ['I have a snooze button and a mother.', 'I have seen your mother. I saw her for eleven hours.'],
  ['You are a cupboard with an eye in it.', 'You are a saucepan with anxiety.'], ['You lost a contest to a painting of a pear.', 'You have been 1:18 since you were born.'],
  ['You cry when people cut onions NEAR you.', 'You wake people up and then have NOTHING TO SAY.'], ['YOUR PUPIL IS A BUTTON FROM A COAT.', 'YOUR BELLS ARE TWO SMALL HATS.'],
  ['2:09 TOLD ME IT FEELS WATCHED.', '2:09 TOLD ME IT FEELS RUNG.'], ['I WILL RING INSIDE YOUR LID.', 'I WILL LOOK AT YOU UNTIL YOU ARE A SUNDIAL.'], ['BRRRRRRRRRRRRING.', '. . . . . . . . . .'],
];
// Side matters. Each has one prop, which comes out for the last line. Some props stay on the podium until the next motion opens.
export const MOTIONS = [
  { asks: 'Is it large?', prop: 'rain', lines: [['FOR', 'It has its own weather.'], ['AGAINST', 'Weather is not size.'], ['FOR', 'Then why is it raining on your podium?']] },
  { asks: 'Is one stair a staircase?', prop: 'step', lines: [['FOR', 'I went up it.'], ['AGAINST', 'And where are you now?'], ['FOR', 'Upstairs. Slightly.']] },
  { asks: 'May a horse abstain?', prop: 'ballot', lines: [['FOR', 'Neigh is not an answer.'], ['AGAINST', 'It got 40 of them.'], ['FOR', 'From 41 horses. WHO IS QUIET?']] },
  { asks: 'Is the sock shredder a witness?', prop: 'sock', lines: [['FOR', 'It saw the sock last.'], ['AGAINST', 'It saw the sock MOST.']] },
  { asks: 'Does it have a postcode?', prop: 'parcel', stays: true, lines: [['FOR', 'It has a postcode.'], ['AGAINST', 'Mail is not size.'], ['FOR', 'Then sign for this parcel.']] },
  { asks: 'Can you get lost in it?', prop: 'shoe', stays: true, lines: [['FOR', 'People have got lost in it.'], ['AGAINST', 'Confusion is not size.'], ['FOR', 'Then where is your other shoe?']] },
  { asks: 'Does it cast a shadow?', prop: 'dark', stays: true, lines: [['FOR', 'It casts a shadow on Tuesday.'], ['AGAINST', 'Shadows are not size.'], ['FOR', 'Then why are you whispering in the dark?']] },
  { asks: 'The hole is a tenant.', prop: 'hole', lines: [['FOR', 'It has lived here longer than the floor.'], ['AGAINST', 'It is made entirely of not living here.'], ['FOR', 'Then who signed for the parcel?']] },
  { asks: 'The goose on the photocopier is forty geese.', prop: 'geese', lines: [['FOR', 'Count the copies.'], ['AGAINST', 'Copies are not geese.'], ['FOR', 'One of them just bit the clerk.']] },
  { asks: 'The 41st horse’s vote should count.', prop: 'tuesday', lines: [['FOR', 'Forty said neigh. He said Tuesday.'], ['AGAINST', 'Tuesday is not a position.'], ['FOR', 'It is on your calendar.']] },
];
export const SPEAK_MS = 2400, PROP_MS = 6000;
export const leftover = m => (m.stays ? m.prop : '');
// Everything one motion does, in order. The prop belongs to the last line and nothing else.
export const script = m => [{ who: '', text: `MOTION: ${m.asks}`, prop: '', ms: SPEAK_MS }, ...m.lines.map(([who, words], i) => { const last = i === m.lines.length - 1; return { who, text: `${who}: “${words}”`, prop: last ? m.prop : '', ms: last ? PROP_MS : SPEAK_MS }; })];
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
  const stage = $('wd-stage'), line = $('wd-line'); let motion = 0, next = null;
  const set = (text, who = '', prop = '') => { line.textContent = text; stage.dataset.says = who; stage.dataset.prop = prop; $('wd-go').classList.toggle('tuesday', prop === 'tuesday'); };
  // A Wet Raland leaves one podium soaked until somebody wrings it out, however long that takes.
  let soak = Math.min(4, Math.max(0, Math.floor(Number(store.get('soak'))) || 0)); const soaked = () => { if (soak && next === null) set('This podium is soaked. A Wet Raland went over. Wring it.', '', 'rain'); };
  const rest = (text, left = '') => { clearTimeout(next); next = null; set(text, '', left); $('wd-label').textContent = `Hear motion ${motion + 1} of ${MOTIONS.length}`; soaked(); };
  const play = steps => {
    if (!steps.length) { const over = MOTIONS[motion]; motion = (motion + 1) % MOTIONS.length; return rest('Nobody won. The next motion is ready.', leftover(over)); }
    const [step, ...more] = steps; set(step.text, step.who, step.prop); say(step.text); next = setTimeout(play, step.ms, more);
  };
  // Pressing again while they are talking does nothing, so a double press cannot skip or stack a motion.
  $('wd-go').onclick = () => { if (next === null) play(script(MOTIONS[motion])); };
  // The wet podium can be wrung out, for as long as it is raining on it.
  let cups = 0; $('wd-wring').onclick = () => { if (stage.dataset.prop !== 'rain') return; cups++; const b = $('wd-wring'); b.classList.remove('wd-squelch'); void b.offsetWidth; b.classList.add('wd-squelch'); line.textContent = `You wring out the podium. ${cups} ${cups === 1 ? 'cup' : 'cups'} of weather. ${['AGAINST says it is sweat.', 'FOR drinks it.', 'The cup has asked for a lawyer.'][cups % 3]}`; say(line.textContent); if (soak) { store.set('soak', --soak); if (!soak) { stage.dataset.prop = ''; line.textContent = 'The podium is dry. It has asked not to be debated on today.'; say(line.textContent); } } };
  addEventListener('soak', () => { soak = 4; store.set('soak', soak); soaked(); });
  // If you leave in the middle, the court waits and starts that motion again.
  addEventListener('districtchange', () => { if (next !== null) rest('You left. They will start that one again.'); else { stage.dataset.prop = ''; soaked(); } });
  rest('FOR and AGAINST are ready.');
  show('The court is open. Burp for whoever you believe.');
}
