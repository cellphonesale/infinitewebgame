// The Bath bills us, as it always has. Payment is by being held.
export const FIRST = 2709, HOLD_MS = 16040, DRIP = 244, SUMMIT = 1920;
export const wet = () => ({ bill: FIRST, puddle: 0, paid: 0 });
export const held = ms => ms >= HOLD_MS;
// Letting go early brings the bill back with a new number and a bigger puddle.
export const letGo = s => ({ ...s, bill: s.bill + 1, puddle: s.puddle + DRIP });
export const convenes = s => s.puddle >= SUMMIT;
export const accept = s => ({ bill: s.bill + 1, puddle: 0, paid: s.paid + 1 });
export const pay = s => ({ ...s, bill: s.bill + 1, paid: s.paid + 1 });
export function readBath(raw) { try { const s = JSON.parse(raw); if ([s.bill, s.puddle, s.paid].every(Number.isSafeInteger) && s.bill >= FIRST && s.paid >= 0 && s.puddle >= 0 && s.puddle % DRIP === 0 && s.puddle < SUMMIT + DRIP) return { bill: s.bill, puddle: s.puddle, paid: s.paid }; } catch {} return wet(); }
export const debate = ml => [`DELEGATE MOP: It is ${ml} ml. I have drunk it.`, 'DELEGATE WET SLEEVE: Size is a feeling. I feel LAKE.', 'DELEGATE BISCUIT: I was dry when this summit STARTED!'];
export function setupBathBill({ store, say, burp }) {
  const $ = id => document.getElementById(id), button = $('bath-hold');
  let s = readBath(store.get('bath')), since = null, tick, done;
  const save = () => store.set('bath', JSON.stringify(s));
  const show = text => { $('bath-no').textContent = `THE BATH: BILL #${s.bill}`; $('bath-says').textContent = text ?? `Hold it for exactly 16.04 seconds. Puddle: ${s.puddle} ml.`; $('bath-puddle').style.width = `${Math.min(100, s.puddle / SUMMIT * 100)}%`; if (since === null) { button.textContent = 'HOLD TO PAY'; button.style.setProperty('--held', '0%'); } };
  const summit = () => {
    button.disabled = true; $('bath-summit').hidden = false; $('bath-summit').replaceChildren(); say('The 2:44 Puddle Size Summit convenes.'); show('THE 2:44 PUDDLE SIZE SUMMIT CONVENES.');
    debate(s.puddle).forEach((line, i) => setTimeout(() => { $('bath-summit').append(Object.assign(document.createElement('li'), { textContent: line })); }, 900 + i * 1600));
    setTimeout(() => { s = accept(s); save(); burp(5); button.disabled = false; $('bath-stamp').hidden = false; show('The puddle has drained. The Bath has billed you again.'); say('Damp but accepted.'); }, 6400);
  };
  const stop = ok => {
    if (since === null) return; clearInterval(tick); clearTimeout(done); since = null; button.classList.remove('holding');
    if (ok) { s = pay(s); save(); burp(4); show('PAID. Thank you for holding. The Bath has billed you again.'); return say('Paid. The Bath has billed you again.'); }
    s = letGo(s); save(); show(`You let go. It is back as #${s.bill}, and the puddle is ${s.puddle} ml.`); if (convenes(s)) summit();
  };
  const start = () => {
    if (since !== null || button.disabled) return; since = performance.now(); button.classList.add('holding'); $('bath-stamp').hidden = $('bath-summit').hidden = true;
    done = setTimeout(() => stop(true), HOLD_MS);
    tick = setInterval(() => { const t = Math.min(HOLD_MS, performance.now() - since); button.textContent = `${(t / 1000).toFixed(2)} s. DO NOT LET GO`; button.style.setProperty('--held', `${t / HOLD_MS * 100}%`); }, 60);
  };
  const release = () => { if (since !== null) stop(held(performance.now() - since)); };
  // A swipe that starts here is scrolling, not letting go. The browser says so with pointercancel, and nobody is billed.
  const scrolled = () => { if (since === null) return; clearTimeout(done); clearInterval(tick); since = null; button.classList.remove('holding'); button.style.removeProperty('--held'); show('You were only passing. No charge.'); };
  button.addEventListener('pointercancel', scrolled);
  button.addEventListener('pointerdown', e => { if (e.button) return; try { button.setPointerCapture(e.pointerId); } catch {} start(); });
  for (const end of ['pointerup', 'lostpointercapture', 'blur']) button.addEventListener(end, release);
  button.addEventListener('contextmenu', e => e.preventDefault());
  button.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); } }); button.addEventListener('keyup', e => { if (e.key === ' ') { e.preventDefault(); release(); } });
  show(); if (convenes(s)) summit();
}
