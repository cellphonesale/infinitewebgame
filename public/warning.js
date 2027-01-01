// The Final Warning Desk. It has never once been final. The stakes are socks, and only socks.
export const FIRST_WARNING = 2238;
export function readWarnings(raw) {
  let d;
  try { d = JSON.parse(raw); } catch { /* stamped through */ }
  const whole = (v, least, otherwise) => (Number.isSafeInteger(v) && v >= least ? v : otherwise);
  return { no: whole(d?.no, FIRST_WARNING, FIRST_WARNING), socks: whole(d?.socks, 1, 7), halves: whole(d?.halves, 0, 0) };
}
// Betting "not" always pays half a sock. Betting "final" always loses one.
// At zero the desk lends one, so nobody is ever without a sock to lose.
export function bet(desk, truly) {
  desk.no++;
  if (!truly) { desk.halves++; return 'won'; }
  if (--desk.socks > 0) return 'lost';
  desk.socks = 1;
  return 'lent';
}

export function setupWarning({ store, say }) {
  const $ = id => document.getElementById(id);
  let desk = readWarnings(store.get('warnings'));
  const show = text => {
    $('warning-no').textContent = `FINAL WARNING No. ${desk.no}`;
    $('warning-socks').textContent = `Socks: ${desk.socks}. LEFT HALVES: ${desk.halves}.`;
    $('warning-says').textContent = text;
  };
  const place = truly => () => {
    desk = readWarnings(store.get('warnings') ?? JSON.stringify(desk));
    const was = desk.no, result = bet(desk, truly);
    store.set('warnings', JSON.stringify(desk));
    show({
      won: `Correct. No. ${was} was not final. Here is half a sock. It is the left half.`,
      lost: `No. ${was} was not final. The desk keeps your sock and is as surprised as you are.`,
      lent: `That was your last sock. The desk has lent you one, with a FINAL WARNING.`,
    }[result]);
    say(`${$('warning-says').textContent} ${$('warning-no').textContent}.`);
    const stamp = $('warning-no');
    stamp.classList.remove('thump'); void stamp.offsetWidth; stamp.classList.add('thump');
  };
  $('bet-final').onclick = place(true);
  $('bet-not').onclick = place(false);
  show('Bet one sock. Is this warning truly final?');
}
