// Puddle Heavyweight Title, Sanction 2776. The referee is a sponge.
export const LIMIT = 2776, RAGE = 44, GULP = 244, START = 2468, NAMES = ['DAMP GARY', 'THE MOISTENER'];
export const bout = (belts = [0, 0]) => ({ size: [START, START], clicks: 0, lake: null, belts });
export function insult(s, who) {
  if (s.lake !== null) return { ...s, drank: false };
  const size = [...s.size], clicks = s.clicks + 1; size[who] += RAGE;
  // The sponge checks the scales first, then helps himself.
  if (size[who] > LIMIT) { const belts = [...s.belts]; belts[1 - who]++; return { size, clicks, lake: who, belts, drank: false }; }
  const drank = clicks % 7 === 0; if (drank) size[who] -= GULP; return { size, clicks, lake: null, belts: s.belts, drank };
}
export const readBelts = raw => { try { const b = JSON.parse(raw); if (Array.isArray(b) && b.length === 2 && b.every(n => Number.isSafeInteger(n) && n >= 0)) return b; } catch {} return [0, 0]; };
const INSULTS = ['“You call that a splash?”', '“I have seen deeper spoons.”', '“Your mother was a drizzle.”', '“A duck sat on you and got up DRY.”', '“You are mostly reflection.”', '“Somebody put a cone on you.”'];
export function setupPuddles({ store, say, burp }) {
  const $ = id => document.getElementById(id), both = [$('gary'), $('moist')];
  let s = bout(readBelts(store.get('belts')));
  const show = text => {
    both.forEach((b, i) => { b.querySelector('.inches').textContent = `${s.size[i].toLocaleString('en')} in`; b.querySelector('svg').style.scale = String(0.72 + (s.size[i] - 2000) / 2800); b.classList.toggle('is-lake', s.lake === i); b.disabled = s.lake !== null; });
    $('belts').textContent = `Belts: ${NAMES[0]} ${s.belts[0]}, ${NAMES[1]} ${s.belts[1]}.`; $('puddle-says').textContent = text; $('rematch').hidden = s.lake === null;
  };
  both.forEach((b, i) => { b.onclick = () => {
    s = insult(s, i);
    if (s.lake !== null) { store.set('belts', JSON.stringify(s.belts)); burp(7); show(`HONK! ${NAMES[i]} is disqualified for being a LAKE. ${NAMES[1 - i]} is champion!`); return say($('puddle-says').textContent); }
    show(s.drank ? `The referee drank ${GULP} inches. He says it was evaporation.` : `${INSULTS[s.clicks % INSULTS.length]} ${NAMES[i]} swells with RAGE.`);
  }; });
  $('rematch').onclick = () => { s = bout(s.belts); show('Insult a puddle. No knives. There is a sponge.'); };
  show('Insult a puddle. No knives. There is a sponge.');
}
