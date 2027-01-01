// A brass alarm clock. It is 1:18. Everything else you click steals a minute and hides it in here.
export const OWED = 438;
export const SNOOZE = 9;
export const readMinutes = raw => {
  const n = Number(raw);
  return raw != null && Number.isSafeInteger(n) && n > 0 ? Math.min(OWED, n) : 0;
};
export const stow = (minutes, more) => Math.min(OWED, minutes + more);

export function setupAlarm({ store, say }) {
  const $ = id => document.getElementById(id);
  let minutes = readMinutes(store.get('minutes'));
  const show = text => {
    $('owed').textContent = `Minutes owed: ${minutes} of ${OWED}.`;
    document.body.classList.toggle('night-manager', minutes >= OWED);
    if (text) $('alarm-says').textContent = text;
  };
  const add = (n, text) => {
    const before = Math.max(minutes, readMinutes(store.get('minutes')));
    minutes = stow(before, n);
    store.set('minutes', minutes);
    if (before < OWED && minutes >= OWED) {
      text = 'BRRRING. IT IS STILL 1:18. IT HAS ALWAYS BEEN 1:18. Gerald is now Night Manager.';
      $('snooze').classList.add('ringing');
      setTimeout(() => $('snooze').classList.remove('ringing'), 6000);
      say(text);
    }
    show(text);
  };
  $('snooze').onclick = () => add(SNOOZE, minutes >= OWED ? 'Night Manager Gerald has made a note of that.' : 'Of course. Nine more minutes. Take your time.');
  document.addEventListener('click', e => {
    const button = e.target.closest?.('button');
    if (button && !button.closest('#quiet') && button.id !== 'snooze' && minutes < OWED) add(1);
  });
  show(minutes >= OWED ? 'Gerald is Night Manager. It is 1:18.' : 'It is 1:18. Somebody is taking the minutes.');
}
