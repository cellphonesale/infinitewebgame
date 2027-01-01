// Policy 1133. The sentence never finished. Every ending is now law. Nothing is ever reset.
export const LAST = 1133;
const DO = ['lick', 'reassure', 'laminate', 'inherit', 'apologise to', 'outlive', 'salt', 'nickname', 'interview', 'fold', 'wake', 'burp near', 'vote for'];
const IT = ['Row 19', 'the Fern', 'the seventh sock', 'the horse', 'a closed door', 'the clerk', 'Friday', 'the big soup', 'this stamp', 'your own ticket', 'the crumb'];
const HOW = ['', ' again', ' with both hands', ' in front of Gerald', ' for money', ' until it likes you', ' sideways', ' on behalf of the moon'];
// 13, 11 and 8 share no factors, so all 1,132 assembled endings are different.
export const ending = n => (n >= LAST ? 'finish this sentence.' : `${DO[n % 13]} ${IT[n % 11]}${HOW[n % 8]}.`);
export const readLaws = raw => { const n = Number(raw); return raw != null && Number.isInteger(n) && n > 0 && n <= LAST ? n : 0; };
export const selfStamp = d => (d.getDay() === 5 && d.getHours() === 2 && d.getMinutes() === 10 ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : null);

export function setupPleaseDoNot({ store, say, burp, now = () => new Date() }) {
  const $ = id => document.getElementById(id);
  let n = readLaws(store.get('laws'));
  const show = extra => {
    $('law').textContent = n ? `PLEASE DO NOT ${ending(n)}` : 'PLEASE DO NOT';
    $('laws').textContent = n >= LAST ? 'RESET COMPLETE' : `Ending ${n} of ${LAST}. Laws in force: ${n}.${extra ?? ''}`;
  };
  const stamp = extra => { if (n < LAST) { n++; store.set('laws', n); } show(extra); };
  $('do-not').onclick = () => { stamp(); burp(1, true); say($('law').textContent); };
  setInterval(() => { const day = selfStamp(now()); if (day && store.get('laws-day') !== day) { store.set('laws-day', day); stamp(' It stamped itself.'); } }, 5000);
  show();
}
