// SWIRLOPOLIS v. THE MAP. Population 1,314. Buildings: none yet.
export const EVERY_S = 18, ENOUGH = 13;
export const BUILDINGS = ['the Lunchbox', 'the Toaster', 'the Casino', 'the Goose Copier', 'the Disco Dome', 'Toilet Central', 'the Spa', 'the Waiting Room', 'the Hole', 'the Night Shift', 'the Museum', 'the Bazaar', 'the Staring Booth'];
const CLAIMS = ['A goose saw it lean our way.', 'It waved at us in 1936.', 'We have a drawing of it. In crayon.', 'It smells of Swirlopolis.', 'Nobody has said it is NOT ours.', 'It owes us a door.'];
export const fresh = () => ({ exhibit: 1, next: 0, moved: [], objected: 0 });
export const claim = s => `EXHIBIT ${s.exhibit}: ${BUILDINGS[s.next]}. “${CLAIMS[(s.exhibit - 1) % CLAIMS.length]}”`;
// Objecting puts a building at the back of the queue. It can always be claimed again.
export function rule(s, sure) {
  const moved = sure ? [...s.moved, s.next] : s.moved; let next = s.next;
  if (moved.length < ENOUGH) do { next = (next + 1) % BUILDINGS.length; } while (moved.includes(next));
  return { exhibit: s.exhibit + 1, next, moved, objected: s.objected + (sure ? 0 : 1) };
}
export const verdict = s => (s.moved.length >= ENOUGH ? 'lost' : s.objected >= ENOUGH ? 'won' : null);
export const mayor = d => d.getHours() % 12 === 3 && d.getMinutes() === 39;
export function setupSwirlSuit({ say, burp }) {
  const $ = id => document.getElementById(id), room = $('swl-room');
  const house = i => `<svg viewBox="0 0 30 34" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round"><path fill="hsl(${i * 47} 70% 68%)" d="M4 32V${14 - i % 3 * 3}h22v${18 + i % 3 * 3}z"/><path fill="hsl(${i * 47 + 150} 60% 45%)" d="M2 ${15 - i % 3 * 3}L15 ${4 - i % 3}l13 ${11 - i % 3 * 2}z"/><path fill="#fff3df" d="M12 32v-8h6v8z"/></g></svg>`;
  let s = fresh(), left = EVERY_S, waiting = false, suits = 0, timer;
  const show = text => {
    const end = verdict(s), lost = end === 'lost';
    $('swl-map').innerHTML = BUILDINGS.map((_, i) => house(i)).join(''); $('swl-swirl').innerHTML = s.moved.map(house).join('');
    $('swl-mapname').textContent = lost ? 'A SUBURB' : 'THE MAP'; $('swl-swirlname').textContent = lost ? 'THE MAP' : 'SWIRLOPOLIS'; $('swl-count').textContent = `Population 1,314. Buildings ${s.moved.length} of ${ENOUGH}.`;
    $('swl-exhibit').textContent = end ? 'The goose is out of paper.' : waiting ? 'Fax Goose 1715 is warming up. Poke it.' : claim(s); $('swl-says').textContent = text;
    $('swl-object').disabled = $('swl-sure').disabled = waiting || Boolean(end); $('swl-clock').textContent = end ? '' : waiting ? `Next exhibit in ${left} s` : `Silence becomes SURE in ${left} s`; $('swl-again').hidden = !end;
  };
  const stamp = (sure, silent) => {
    s = rule(s, sure); waiting = true; left = EVERY_S; const end = verdict(s); let text = sure ? `${silent ? 'You said nothing. That is a SURE. ' : 'SURE. '}A copy has arrived upside down.` : `OBJECTION ${s.objected} of ${ENOUGH}. The goose is hurt.`;
    if (end === 'lost') { suits++; burp(9); text = mayor(new Date()) ? 'You lost at 3:39. THE GOOSE IS MAYOR.' : 'Swirlopolis is legally THE MAP. It is countersuing you for being a suburb.'; $('swl-card').textContent = `Countersuits: ${suits}. Your town is a suburb.`; say(text); }
    if (end === 'won') { text = 'CASE DISMISSED. Swirlopolis will sue again when it finds its shoes.'; $('swl-card').textContent = 'Dismissed. They are looking for their shoes.'; say(text); }
    show(text);
  };
  const serve = () => { waiting = false; left = EVERY_S; show('OBJECT or SURE?'); };
  const tick = () => { if (document.hidden || verdict(s)) return; if (--left > 0) { $('swl-clock').textContent = waiting ? `Next exhibit in ${left} s` : `Silence becomes SURE in ${left} s`; return; } if (waiting) serve(); else stamp(true, true); };
  $('swl-object').onclick = () => stamp(false); $('swl-sure').onclick = () => stamp(true); $('swl-goose').onclick = () => { if (waiting && !verdict(s)) serve(); };
  $('swl-again').onclick = () => { s = fresh(); serve(); };
  $('swl-open').onclick = () => { room.showModal(); clearInterval(timer); timer = setInterval(tick, 1000); show('You have been served.'); };
  $('swl-leave').onclick = () => room.close(); room.addEventListener('close', () => clearInterval(timer));
}
