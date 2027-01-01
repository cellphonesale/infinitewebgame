// Policy 159. The burp meter has always read 2207.
export const REST = 2207, STEP = 19, JAM = 57;
export const readMeter = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 && n < JAM ? n : 0; };
export const reading = presses => REST + presses * STEP;
export const GRIPES = ['I am trying to stare.', 'That one had furniture in it.', 'Were you raised in a tuba?', 'My eye is watering. That is not emotion.', 'You burp like a drawer.', 'I have heard ponds with more class.', 'Your lunch has filed for custody.', 'I am a crumb and I am above this.', 'You are the reason doors were invented.', 'Somewhere, a toilet is embarrassed for you.', 'I WILL NOT BLINK. STOP IT.'];
export const gripe = n => (n && n % 5 === 0 ? GRIPES[n / 5 - 1] : null);

export function setupOdometer({ store, say, burp }) {
  const $ = id => document.getElementById(id), button = $('brap');
  let n = readMeter(store.get('odometer'));
  const show = (value, text) => { $('meter').textContent = String(value).padStart(5, '0'); if (text) $('meter-says').textContent = text; };
  button.onclick = () => {
    n++; burp(1 + n % 9);
    const moan = gripe(n);
    if (n < JAM) { store.set('odometer', n); show(reading(n), moan ? `The Final Staring Crumb: “${moan}”` : 'BRAP. Nineteen more.'); if (moan) say($('meter-says').textContent); return; }
    n = 0; store.set('odometer', 0);
    button.disabled = true; $('game').classList.add('tilted'); $('meter-crumb').classList.add('blink'); $('certificate').hidden = false;
    show(reading(JAM), 'THE 3290th BURP. The meter has jammed. The Crumb has BLINKED.'); say($('meter-says').textContent);
    setTimeout(() => { button.disabled = false; $('game').classList.remove('tilted'); $('meter-crumb').classList.remove('blink'); show(REST, 'The Crumb denies blinking. The meter has always read 2207.'); }, 4000);
  };
  show(reading(n), 'The Final Staring Crumb is staring. It has never blinked.');
}
