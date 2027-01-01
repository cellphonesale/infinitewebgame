// The 2077 Tally Stick Incinerator. Every invoice is half a stick.
export const NOTCHES = 9, OWED = 45, TOAST = 45;
export function deal(rnd = Math.random) {
  const pool = Array.from({ length: NOTCHES }, (_, i) => i + 1), halves = Array.from({ length: 3 }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return { theirs: halves[Math.floor(rnd() * 3)], halves };
}
export const burn = (s, match) => (match ? { ...s, burns: s.burns + 1 } : { ...s, owed: s.owed + OWED });
export const toasted = n => n > 0 && n % TOAST === 0;
export function readLedger(raw) { try { const s = JSON.parse(raw), ok = x => Number.isSafeInteger(x) && x >= 0; if (ok(s.burns) && ok(s.owed)) return { burns: s.burns, owed: s.owed }; } catch {} return { burns: 0, owed: 0 }; }
// A half stick: notches are bites out of the top edge of yours, or the bottom edge of theirs.
export const stick = (n, top) => { let d = 'M3 4'; if (top) { for (let i = 0; i < n; i++) d += `H${12 + i * 15}l4 8 4-8`; d += 'H150V22H3z'; } else { d += 'H150V22'; for (let i = n - 1; i >= 0; i--) d += `H${20 + i * 15}l-4-8-4 8`; d += 'H3z'; } return `<svg viewBox="0 0 153 26" aria-hidden="true"><path fill="#d9a35a" stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round" d="${d}"/></svg>`; };
export function setupTallyFire({ store, say, burp }) {
  const $ = id => document.getElementById(id), oven = $('tal-oven'), picks = [...document.querySelectorAll('.tal-half')];
  let s = readLedger(store.get('tally')), hand = deal(), chosen = null;
  const show = text => {
    $('tal-theirs').innerHTML = stick(hand.theirs, false); $('tal-theirs').setAttribute('aria-label', `The Raland’s half: ${hand.theirs} notches`);
    picks.forEach((b, i) => { b.innerHTML = stick(hand.halves[i], true); b.setAttribute('aria-label', `Your half: ${hand.halves[i]} notches`); b.setAttribute('aria-pressed', String(chosen === i)); });
    $('tal-burn').disabled = chosen === null; $('tal-ledger').textContent = `Burned: ${s.burns}. Sandwiches owed: ${s.owed}.`; $('tal-says').textContent = text ?? 'Which half is yours? Then burn it.';
  };
  picks.forEach((b, i) => { b.onclick = () => { chosen = i; show('That one? Burn it.'); }; });
  $('tal-burn').onclick = () => {
    if (chosen === null) return; const match = hand.halves[chosen] === hand.theirs; s = burn(s, match); store.set('tally', JSON.stringify(s)); hand = deal(); chosen = null; const toast = match && toasted(s.burns); $('tal-sandwich').classList.toggle('tal-up', toast);
    oven.classList.remove('tal-lit'); if (match) { void oven.getBoundingClientRect(); oven.classList.add('tal-lit'); burp(toast ? 9 : 2); }
    const text = toast ? 'THE 1384th SANDWICH IS HERE. It is toasted and demands its own invoice.' : match ? 'A perfect match. Burned. Nobody owes anybody.' : '45 SANDWICHES OWED!'; show(text); if (toast || !match) say(text);
  };
  show();
}
