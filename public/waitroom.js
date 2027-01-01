// Room 2322. The Waiting Room for The 3290th Burp. It is Friday, 2:05. It has always been Friday, 2:05.
export const FIRST = 2322, TICKET = 3290, MOVE = 22, LIMIT = 5;
export const sitDown = () => ({ serving: FIRST, pressure: 0, open: false });
export function swallow(s) {
  if (s.open) return s;
  if (s.pressure + 1 >= LIMIT) return { ...sitDown(), burst: true };
  const serving = Math.min(TICKET, s.serving + MOVE);
  return { serving, pressure: s.pressure + 1, open: serving === TICKET };
}
export const fan = s => (s.open ? s : { ...s, burst: false, pressure: Math.max(0, s.pressure - 2) });
export function readSeat(raw) {
  try {
    const s = JSON.parse(raw);
    if (Number.isInteger(s.serving) && s.serving >= FIRST && s.serving <= TICKET && (s.serving - FIRST) % MOVE === 0 && Number.isInteger(s.pressure) && s.pressure >= 0 && s.pressure < LIMIT) return { serving: s.serving, pressure: s.pressure, open: s.serving === TICKET };
  } catch {}
  return sitDown();
}
const SEATED = ['A man beside you is holding in a yawn from 1987.', 'The magazine is about this room.', 'Somebody has been called. It was not a name.', 'The plant has a ticket. It is ahead of you.', 'The chair is warm. Nobody was in it.', 'A child asks what you are in for. You cannot open your mouth.', 'The queue has shuffled. So has your lunch.'];

export function setupWaitroom({ store, say, burp }) {
  const $ = id => document.getElementById(id);
  let s = readSeat(store.get('waitroom')), turns = 0;
  const show = text => {
    store.set('waitroom', JSON.stringify(s));
    $('serving').textContent = `NOW SERVING ${s.serving}`;
    $('burp-pressure').textContent = `Pressure: ${'💨'.repeat(s.pressure)}${'▫️'.repeat(LIMIT - s.pressure)} ${s.pressure} of ${LIMIT}`;
    $('swallow').hidden = $('fan-self').hidden = s.open; $('let-one-go').hidden = !s.open;
    $('wait-says').textContent = text;
  };
  $('swallow').onclick = () => {
    s = swallow(s); $('approved').hidden = true;
    if (s.burst) { burp(9); show('BRAAAP. Everyone saw. Your ticket is still 3290. The sign is back to 2322.'); say($('wait-says').textContent); return; }
    show(s.open ? 'Ticket 3290. A tiny window has opened. You may release ONE burp.' : s.pressure === LIMIT - 1 ? 'It is right behind your teeth. Fan yourself.' : SEATED[turns++ % SEATED.length]);
    if (s.open) { say($('wait-says').textContent); $('let-one-go').focus(); }
  };
  $('fan-self').onclick = () => { s = fan(s); show('You fan yourself. The queue does not move. It respects this.'); };
  $('let-one-go').onclick = () => { s = sitDown(); burp(1); $('approved').hidden = false; show('burp. The window has closed. Please take a ticket. Your ticket is 3290.'); say('Approved. One burp.'); $('swallow').focus(); };
  show('Please sit down and hold it in.');
}
