// Bylaw 694. The words on every button you press go down the pipes. The button does not mind.
export const UNLOCK = 694, PER_LETTER = 6, MOST = 200;
export const letters = word => (word.match(/\p{L}/gu) ?? []).length;
export const litres = words => words.reduce((t, w) => t + letters(w) * PER_LETTER, 0);
export const tidy = text => text.replace(/\s+/g, ' ').trim().slice(0, 40);
export function labelOf(button) {
  const copy = button.cloneNode(true); copy.querySelectorAll('svg, [hidden]').forEach(x => x.remove());
  return tidy([...copy.childNodes].map(n => n.textContent).join(' '));
}
export function readBowl(raw) {
  try { const s = JSON.parse(raw); if (Array.isArray(s.words) && s.words.every(w => typeof w === 'string') && Number.isSafeInteger(s.gone) && s.gone >= 0) return { words: s.words.map(tidy).slice(-MOST), gone: s.gone }; } catch {}
  return { words: [], gone: 0 };
}
export function setupUbend({ store, say, burp }) {
  const $ = id => document.getElementById(id), room = $('ubend'), bowl = $('bowl');
  let s = readBowl(store.get('ubend')), busy = false;
  const save = () => store.set('ubend', JSON.stringify(s));
  const show = () => {
    const n = litres(s.words);
    $('ubend-level').textContent = `${n} of ${UNLOCK} litres`; $('ubend-door').textContent = `${n} litres of words are down there.`;
    $('bowl-water').style.height = `${20 + Math.min(1, n / UNLOCK) * 65}%`;
    if (!room.open) return;
    bowl.querySelectorAll('.bob').forEach(b => b.remove());
    const seen = new Map(); s.words.forEach(w => seen.set(w, (seen.get(w) ?? 0) + 1));   // repeats share one label, so they stay readable
    [...seen].slice(-8).forEach(([w, count], i) => { const b = document.createElement('span'); b.className = 'bob'; b.textContent = count > 1 ? `${w} x${count}` : w; b.style.left = `${i % 2 ? 51 : 10}%`; b.style.bottom = `${18 + Math.floor(i / 2) * 17}%`; b.style.animationDelay = `${-i * 0.4}s`; bowl.append(b); });
  };
  // Read the label before the button's own work changes it. Nothing is ever taken from the quiet room.
  addEventListener('click', e => {
    const b = e.target.closest?.('button');
    if (!b || b.closest('#ubend, #quiet, .quiet-pair')) return;
    const word = labelOf(b); if (!letters(word)) return;
    s.words = [...s.words, word].slice(-MOST); save(); show();
  }, true);
  // "Records were reset" on the tannoy. The only record it can reach is this one.
  $('obey').addEventListener('click', () => { if ($('obey').hidden) { s.words = []; save(); show(); } });
  $('ubend-open').onclick = () => { $('departed').hidden = true; $('ubend-says').textContent = 'Your words are in here. Please do not fish.'; room.showModal(); show(); };
  $('ubend-leave').onclick = () => room.close();
  $('chain').onclick = () => {
    if (busy) return;
    if (litres(s.words) < UNLOCK) { $('ubend-says').textContent = 'The chain says: insufficient vocabulary.'; say('Insufficient vocabulary.'); return; }
    busy = true; bowl.classList.add('swirl'); burp(6); $('ubend-says').textContent = 'It is going. It has all gone.';
    setTimeout(() => {
      const dead = [...new Set(s.words)]; s = { words: [], gone: s.gone + 1 }; save(); busy = false; bowl.classList.remove('swirl'); show();
      $('departed').hidden = false; $('departed').textContent = `CERTIFICATE OF DEPARTURE No. ${UNLOCK}-${s.gone}. Deceased: ${dead.join(', ')}.`; say(`Certificate of Departure number ${UNLOCK}-${s.gone}.`);
    }, 1600);
  };
  show();
}
