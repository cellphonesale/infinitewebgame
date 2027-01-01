// The Controller Disco Dome Act, 1936. The map is under disco law.
export const EVERY = 1155, FIRST = 1155, LASTS_MS = 20000, CHAIR_MS = 158000;
export const licence = i => `DANCE LICENCE DD-${FIRST + i}`;
export const readChair = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0; };
export function setupDisco({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), body = document.body;
  let seconds = 0, off, moved = null, stamped = false, chairs = readChair(store.get('chair'));
  const show = () => { $('chair').hidden = !chairs; $('chair').textContent = `LEGALLY A CHAIR${chairs > 1 ? ` (x${chairs})` : ''}`; };
  const end = () => { clearTimeout(off); body.classList.remove('disco'); document.querySelectorAll('.licence').forEach(l => l.remove()); $('dome-says').textContent = 'The dome is resting. It is always about to start.'; };
  const disco = () => {
    end(); seconds = 0;
    [...document.querySelectorAll('.shelf > .pair:not(.quiet-pair):not([hidden])')].forEach((p, i) => { const b = document.createElement('b'); b.className = 'licence'; b.textContent = licence(i); p.append(b); });
    body.classList.add('disco'); burp(3); $('dome-says').textContent = 'DISCO HAS BEEN DECLARED. Everything is licensed to dance for 20 seconds.'; say('Disco has been declared.'); off = setTimeout(end, LASTS_MS);
  };
  $('dome').onclick = disco;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { moved = Date.now(); stamped = false; } }, { passive: true });
  setInterval(() => {
    if (moved && !stamped && !document.hidden && Date.now() - moved >= CHAIR_MS) { stamped = true; store.set('chair', ++chairs); show(); say('You have not moved. You are legally a chair.'); }
    if (document.hidden || document.querySelector('dialog[open]') || calm()) return;
    if (++seconds >= EVERY) disco();
  }, 1000);
  end(); show();
}
