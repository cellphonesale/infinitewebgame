// Clause 656. Doing nothing is a paid position. It pays nothing.
export const SHIFT = 656;
export const readSackings = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0; };
export const payslips = idleMs => Math.floor(idleMs / (SHIFT * 1000));
export const times = n => `${n} ${n === 1 ? 'time' : 'times'}`;
export function setupIdle({ store, say }) {
  const $ = id => document.getElementById(id), slip = $('payslip');
  let last = Date.now(), printed = 0, sacked = readSackings(store.get('sackings'));
  const desk = () => { $('sackings').textContent = `You have been sacked ${times(sacked)}. They cannot be. Nobody knows why.`; };
  const touch = e => {
    last = Date.now();
    if (!printed) return;
    printed = 0; store.set('sackings', ++sacked); desk();
    $('sack-stamp').hidden = false; $('payslip-says').textContent = `You touched something. You have been sacked ${times(sacked)}.`; say($('payslip-says').textContent);
    // The press that gets you sacked should not also throw away the notice.
    if (e.target.closest?.('#payslip-bin')) e.stopPropagation();
  };
  addEventListener('click', touch, true); addEventListener('keydown', touch, true);
  setInterval(() => {
    if (document.querySelector('dialog[open]:not(#update)')) {   // the update opens by itself, which is not you doing something
       last = Date.now(); return; }
    const due = payslips(Date.now() - last);
    if (document.hidden || due <= printed) return;
    printed = due; slip.hidden = false; $('sack-stamp').hidden = true;
    $('payslip-says').textContent = `HIRED. Payslip ${due}: 0.00, less 656 tax on nothing. You owe Toilet Central a nothing.`; say($('payslip-says').textContent);
  }, 1000);
  $('payslip-bin').onclick = () => { slip.hidden = true; };
  desk();
}
