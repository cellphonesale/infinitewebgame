import { send } from './hooks.js';
// A suitcase, signed in since 1:53 AM. It contains a suitcase.
export const LATCH = 59, DEEP = 3, DUTY = 3567;
export function readCase(raw) {
  let c;
  try { c = JSON.parse(raw); } catch { /* seized at the border */ }
  const ok = Number.isSafeInteger(c?.depth) && c.depth >= 0 && c.depth <= DEEP && Number.isSafeInteger(c?.press) && c.press >= 0 && c.press < LATCH;
  return ok ? { depth: c.depth, press: c.depth === DEEP ? 0 : c.press } : { depth: 0, press: 0 };
}
export function press(c) {
  if (c.depth >= DEEP) return 'sock';
  if (++c.press < LATCH) return c.press % 5 ? 'click' : 'form';
  c.press = 0;
  return ++c.depth === DEEP ? 'sock' : 'opened';
}
export const pay = c => { c.depth = 0; c.press = 0; };
export const FORMS = ['Did you pack this yourself? Did it help?', 'Is the suitcase travelling for business or revenge?', 'List all socks. Now list them again, but sadder.', 'Has the suitcase ever been a handbag?', 'Are you now, or have you ever been, luggage?', 'Describe the inside without looking inside.', 'Tick here. No, lower. That was the table.', 'How many elbows are you bringing in?', 'Is this form a form? Attach the form.', 'Sock?', 'SOCK.'];
const RATTLE = ['Click.', 'Click. Something inside clicked back.', 'Click. It is warmer on the left.', 'Click. A zip somewhere disagreed.'];
export const rattle = n => RATTLE[n % RATTLE.length];
export const formFor = c => `Form ${131 + c.depth * 11 + c.press / 5}: “${FORMS[c.press / 5 - 1]}”`;

const ink = '#2a1f3d';
const CASE = ['#a8623a', '#4f7f9d', '#8d5aa0'];
export function drawCase({ depth, press: n }) {
  if (depth === DEEP) return `<svg viewBox="0 0 120 100" aria-hidden="true"><g stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path fill="#c98a5c" d="M18 50L8 14h104l-10 36z"/><path fill="#fff6e6" d="M50 14h22v36q0 16-18 16H42q-11-3-8-13l16-8z"/><path stroke="#a93a26" stroke-width="5" d="M52 24h18"/><circle cx="56" cy="36" r="2"/><circle cx="66" cy="36" r="2"/><path fill="none" d="M57 44h8"/><path fill="#a8623a" d="M14 52h92v40H14z"/></g></svg>`;
  const s = [1, 0.74, 0.5][depth];
  return `<svg viewBox="0 0 120 100" aria-hidden="true"><g transform="translate(${60 - 60 * s} ${96 - 96 * s}) scale(${s})" stroke="${ink}" stroke-width="${2.5 / s}" stroke-linejoin="round"><path fill="none" d="M44 26V12h32v14"/><rect x="10" y="26" width="100" height="66" rx="7" fill="${CASE[depth]}"/><path d="M28 26v66M92 26v66"/><rect x="50" y="48" width="20" height="16" fill="#d9a93c" transform="rotate(${n % 2 ? 9 : n ? -9 : 0} 60 56)"/></g></svg>`;
}

export function setupSuitcase({ store, say, company, tray }) {
  const $ = id => document.getElementById(id);
  let box = readCase(store.get('suitcase'));
  const show = text => {
    const sock = box.depth === DEEP;
    $('case-art').innerHTML = drawCase(box);
    $('case-count').textContent = sock ? `Duty owed: ${DUTY} lint` : `Suitcase ${box.depth + 1} of ${DEEP}. Latch: ${box.press} of ${LATCH}.`;
    $('latch').disabled = sock;
    $('lint').hidden = !sock;
    $('case-says').textContent = text;
  };
  const resting = () => (box.depth === DEEP ? 'The sock says: “I AM STILL SIGNED IN.”' : 'Signed in since 1:53 AM. It will not say why.');
  addEventListener('unpacked', () => $('latch').click());   // a Raland came out of one just like it
  $('latch').onclick = () => {
    box = readCase(store.get('suitcase') ?? JSON.stringify(box));
    const result = press(box);
    store.set('suitcase', JSON.stringify(box));
    company.gift(result === 'form' ? 10 : 1); if (result === 'form') company.file(); if (result === 'opened') tray(box.depth * 7);
    show({ click: rattle(box.press), form: '', opened: 'It is open. Inside is a smaller suitcase. It is also latched.', sock: resting() }[result] || `The Ministry of Lost Left Socks has stamped ${formFor(box)}`);
    if (result !== 'click') say($('case-says').textContent);
    if (result === 'sock') $('lint').focus();
    send('suitcase');
  };
  $('lint').onclick = () => {
    pay(box); store.set('suitcase', JSON.stringify(box));
    show('It accepts. Suspiciously. Everything has relatched.');
    say($('case-says').textContent); $('latch').focus();
  };
  show(resting());
}
