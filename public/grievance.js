// Grievance 1038. Somebody snoozed the 1:18 alarm clock, and it has a lawyer.
export const VALID = 1038;
export const caseName = n => { let s = ''; for (let m = n + 1; m > 0; m = Math.floor(m / 26)) { m--; s = String.fromCharCode(65 + m % 26) + s; } return `Grievance 1038${n ? `-${s}` : ''}`; };   // A is never spoken of
export const answer = n => ['REJECTED. Not sincere.', 'REJECTED. TOO sincere. Suspicious.', 'ACCEPTED.'][n - 1];
export const tick = n => (n < 1 ? '' : n < 4 ? 'tick.' : n < 8 ? 'Tick.' : n < 12 ? 'TICK.' : `T${'I'.repeat(Math.min(9, n - 10))}CK.`);
export function readCase(raw, now) {
  try { const s = JSON.parse(raw); if (Number.isInteger(s.n) && s.n >= 0 && s.n < 1000 && Number.isFinite(s.until) && s.until >= 0 && s.until <= now + VALID * 1000) return { n: s.n, until: s.until, open: s.open === true }; } catch {}
  return { n: 0, until: 0, open: false };
}
export function setupGrievance({ store, say, burp }) {
  const $ = id => document.getElementById(id), box = $('sulk'), paper = $('forgiven');
  let s = readCase(store.get('grievance'), Date.now()), sorry = 0, ignored = 0, count = 0;
  const save = () => store.set('grievance', JSON.stringify(s));
  const open = text => { s = { ...s, until: 0, open: true }; sorry = ignored = 0; save(); box.hidden = false; $('case-name').textContent = caseName(s.n); $('sulk-case-says').textContent = text; $('ticking').textContent = ''; say(`${caseName(s.n)}. ${text}`); };
  $('snooze').addEventListener('click', () => { if (!s.open && !s.until) open('Somebody snoozed me. I have a lawyer now.'); });
  $('sulk-apologise').onclick = () => {
    sorry++; ignored = 0; $('ticking').textContent = ''; $('sulk-case-says').textContent = `Apology ${sorry}: ${answer(sorry)}`; say($('sulk-case-says').textContent);
    if (sorry < 3) return;
    s = { n: s.n, until: Date.now() + VALID * 1000, open: false }; save(); box.hidden = true; burp(2); show();
  };
  const show = () => { const left = Math.ceil((s.until - Date.now()) / 1000); paper.hidden = left <= 0; if (left > 0) paper.textContent = `CERTIFICATE OF FORGIVENESS. Valid: ${left} s`; return left; };
  setInterval(() => {
    if (document.querySelector('dialog[open]') || document.hidden) return;
    if (s.until && show() <= 0) { s = { ...s, n: (s.n + 1) % 1000 }; return open('Your forgiveness has expired. I remember EVERYTHING.'); }
    if (s.open && ++count % 3 === 0) { $('ticking').textContent = tick(++ignored); $('ticking').style.fontSize = `${Math.min(2, 0.8 + ignored * 0.08)}rem`; }
  }, 1000);
  if (s.open) open('I am still waiting.'); else show();
}
