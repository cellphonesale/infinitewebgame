// Nap #599 must never be reviewed. It has appealed anyway.
export const FIRST = 2089, THUMP = 12, JUDGE = 477, PEEK = 20, HORSES = 41;
export const bed = () => ({ appeals: 0, pillows: 0, judges: 0 });
export const presiding = s => s.pillows >= JUDGE;
export const appeal = s => (presiding(s) ? { appeals: s.appeals + 1, pillows: 0, judges: s.judges + 1 } : { ...s, appeals: s.appeals + 1, pillows: s.pillows + THUMP });
export const peek = s => ({ ...s, pillows: Math.max(0, s.pillows - PEEK) });
export function readNapCase(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if (n(s.appeals) && n(s.pillows) && s.pillows < JUDGE + THUMP && n(s.judges)) return { appeals: s.appeals, pillows: s.pillows, judges: s.judges }; } catch {} return bed(); }
export function setupNapAppeal({ store, say, burp }) {
  const $ = id => document.getElementById(id), card = document.querySelector('.nap-pair'), votes = $('np-votes');
  let s = readNapCase(store.get('nap599')), peeking;
  votes.replaceChildren(...Array.from({ length: HORSES }, (_, i) => { const h = document.createElement('i'); if (i === 23) h.className = 'np-yea'; return h; }));
  const show = text => { $('np-count').textContent = `Pillows: ${s.pillows} of ${JUDGE}`; $('np-says').textContent = text ?? 'Nap #599 is asleep and would like to appeal.'; $('np-stack').style.height = `${8 + Math.min(1, s.pillows / JUDGE) * 62}px`; card.classList.toggle('np-judge', presiding(s)); $('np-appeal').textContent = presiding(s) ? 'APPEAL THE JUDGE' : `APPEAL #${FIRST + s.appeals}`; };
  const save = () => store.set('nap599', JSON.stringify(s));
  $('np-appeal').onclick = () => {
    const was = s; s = appeal(s); save(); burp(2); votes.classList.remove('np-neigh'); void votes.offsetWidth; votes.classList.add('np-neigh');
    const text = presiding(was) ? 'The nap has appealed the Judge. He was pillows. He has been removed.' : presiding(s) ? 'THE STACK IS NOW THE JUDGE. He has a sock for a wig.' : `Appeal #${FIRST + was.appeals}: NEIGH, 40 to 1. Twelve more pillows.`; show(text); if (presiding(was) || presiding(s)) say(text);
  };
  $('np-lump').onclick = () => { s = peek(s); save(); clearTimeout(peeking); card.classList.add('np-peek'); peeking = setTimeout(() => card.classList.remove('np-peek'), 1600); show('You peeked. REVIEWED! Minus 20 pillows.'); };
  show();
}
