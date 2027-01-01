// Splits Customs House. Bingus only allows halves. Own ham, touch no other ham.
export const HAM = 583, STILL_MS = 5830, STEP_PX = 70, GAP_MS = 350;
// Halving is exact in binary, so every decimal printed is a true one.
export const chop = g => g / 2;
export const contraband = g => g < 1;
export const grams = g => `${g} g`;
export function readShelf(raw) {
  try { const s = JSON.parse(raw); if (Number.isSafeInteger(s.halves) && s.halves >= 0 && Number.isFinite(s.weight) && s.weight >= 0) return { halves: s.halves, weight: s.weight }; } catch {}
  return { halves: 0, weight: 0 };
}
export function setupCustoms({ store, say, burp }) {
  const $ = id => document.getElementById(id), room = $('customs');
  let shelf = readShelf(store.get('customs')), ham = HAM, at = null, moved = 0, still = 0, lastChop = 0, timer, over = true;
  const tell = (text, aloud = true) => { $('customs-says').textContent = text; if (aloud) say(text); };
  const sums = () => { $('customs-total').textContent = `AWAITING LAUNDERING (HORSE): ${shelf.halves} halves, ${Math.round(shelf.weight).toLocaleString('en')} g`; $('customs-door').textContent = `${shelf.halves} halves of ham have been taken.`; };
  const show = () => { $('ham-weight').textContent = grams(ham); $('ham').style.scale = String(Math.max(0.16, Math.cbrt(ham / HAM))); };
  const finish = text => { over = true; clearInterval(timer); $('still').textContent = ''; $('customs-again').hidden = false; tell(text); };
  const cut = () => {
    const now = performance.now(); if (over || now - lastChop < GAP_MS) return;
    lastChop = still = now; moved = 0; ham = chop(ham); shelf = { halves: shelf.halves + 1, weight: shelf.weight + ham }; store.set('customs', JSON.stringify(shelf));
    const li = document.createElement('li'); li.textContent = grams(ham); $('ham-shelf').prepend(li); show(); sums();
    if (contraband(ham)) { burp(5); finish(`${grams(ham)}. That is not a ham. That means YOU are the contraband. Please get on the shelf.`); } else tell('CHOP. You moved. HALVES ONLY.');
  };
  const start = () => {
    ham = HAM; at = null; moved = 0; over = false; still = performance.now(); $('ham-shelf').replaceChildren(); $('customs-again').hidden = true; show(); sums();
    tell('BINGUS: One ham. 583 grams. Hold perfectly still.'); clearInterval(timer);
    timer = setInterval(() => {
      const left = STILL_MS - (performance.now() - still);
      if (left > 0) { $('still').textContent = `Still for ${(left / 1000).toFixed(1)} more seconds`; return; }
      burp(2); finish(ham === HAM ? 'THROUGH. A WHOLE HAM. Bingus has never seen one before. He is shaking.' : `STAMPED THROUGH, with your crumb of ham: ${grams(ham)}. Exactly.`);
    }, 100);
  };
  room.addEventListener('pointermove', e => {
    if (over) return;
    if (at) { const d = Math.hypot(e.clientX - at.x, e.clientY - at.y); moved += d; if (d > 1) still = performance.now(); if (moved >= STEP_PX) cut(); }
    at = { x: e.clientX, y: e.clientY };
  });
  $('ham').onclick = () => { lastChop = 0; cut(); };   // for fingers and keyboards
  $('customs-open').onclick = () => { room.showModal(); start(); };
  $('customs-again').onclick = start; $('customs-leave').onclick = () => room.close();
  room.addEventListener('close', () => { if (!room.open) { over = true; clearInterval(timer); } });
  sums();
}
