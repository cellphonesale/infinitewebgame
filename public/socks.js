// The Ministry of Lost Left Socks. It is not your sock.
export const FIRST_MISSING = 1477;
export const ORDER = ['lamp', 'chair', 'fern', 'ham'];
export const isFriday = d => d.getDay() === 5;

export function readLedger(raw) {
  let saved;
  try { saved = JSON.parse(raw); } catch { /* ink spill */ }
  const whole = n => Number.isSafeInteger(n) && n > 0;
  const on = {};
  for (const [id, n] of Object.entries(saved?.on ?? {})) if (whole(n)) on[id] = n;
  return { missing: whole(saved?.missing) ? Math.max(FIRST_MISSING, saved.missing) : FIRST_MISSING, on };
}
// One click, one sock. On every 13th the Ministry recovers one and drapes it on
// whoever has fewest, lamp first. The ledger never goes down: recovered is not returned.
export function loseSock(ledger, furniture) {
  ledger.missing++;
  if ((ledger.missing - FIRST_MISSING) % 13 || !furniture.length) return null;
  const rank = id => (ORDER.indexOf(id) + ORDER.length + 1) % (ORDER.length + 1);
  const next = [...furniture].sort((a, b) => (ledger.on[a] || 0) - (ledger.on[b] || 0) || rank(a) - rank(b))[0];
  ledger.on[next] = (ledger.on[next] || 0) + 1;
  return next;
}

const SOCK = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M8 2h8v14q0 6-7 6H5q-4-1-3-5l6-3z" fill="#fff6e6" stroke="#2a1f3d" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 6h8" stroke="#a93a26" stroke-width="3"/></svg>';
export const drape = n => (n ? SOCK.repeat(Math.min(n, 3)) + (n > 3 ? `<b>${n}</b>` : '') : '');

export function setupSocks({ store, say, furniture }) {
  const $ = id => document.getElementById(id);
  let ledger = readLedger(store.get('socks')), notice = '', friday = null, noticeEnds;
  const desk = () => {
    friday = isFriday(new Date());
    document.body.classList.toggle('friday', friday);
    $('ledger').innerHTML = friday ? `<s>${ledger.missing}</s> 0 left socks missing` : `${ledger.missing} left socks missing`;
    $('ministry-says').textContent = notice || (friday ? 'All socks are RIGHT socks. The Ministry denies everything.' : 'Please do not ask about your sock.');
  };
  $('room').addEventListener('click', () => {
    const saved = readLedger(store.get('socks'));
    if (saved.missing > ledger.missing) ledger = saved;        // another tab lost some too
    const things = furniture(), id = loseSock(ledger, things.map(t => t.id));
    store.set('socks', JSON.stringify(ledger));
    if (id) {
      document.querySelectorAll(`[data-socks="${id}"]`).forEach(el => { el.innerHTML = drape(ledger.on[id]); });
      const label = things.find(t => t.id === id).says;
      notice = friday ? `A right sock has always been on ${label}.` : `One sock recovered. It lives on ${label} now.`;
      say(`Form 130-F: not your sock. ${notice}`);
      $('stamp').classList.remove('thump'); void $('stamp').offsetWidth; $('stamp').classList.add('thump');
      clearTimeout(noticeEnds); noticeEnds = setTimeout(() => { notice = ''; desk(); }, 6000);
    }
    desk();
  });
  setInterval(() => { if (isFriday(new Date()) !== friday) desk(); }, 1000);
  desk();
  return { on: id => `<span class="drape" data-socks="${id}">${drape(ledger.on[id])}</span>` };
}
