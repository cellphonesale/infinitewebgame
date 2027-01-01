import { NAMES } from './visits.js';
// Office Reset. Nobody here has ever met soup. Visual only: it keeps no records at all.
export const EVERY_S = 779, TAGS_MS = 34000, WHISPERERS = 3, SHAME = 779;
export const pick = (rooms, rnd = Math.random) => { const left = [...rooms], out = []; while (left.length && out.length < WHISPERERS) out.push(left.splice(Math.floor(rnd() * left.length), 1)[0]); return out; };
export const violation = (name, n) => `INVOICE (NOT REAL) ${n} of ${WHISPERERS}. Soup Memory Violation: ${name}. Fine: ${SHAME} crumbs of SHAME.`;
export function setupSoupReset({ say, burp, calm }) {
  const $ = id => document.getElementById(id), ladle = $('sr-ladle');
  let seconds = 0, caught = 0, wanted = 0, on = false, end;
  const clear = text => { clearTimeout(end); on = false; document.querySelectorAll('.sr-tag').forEach(t => t.remove()); ladle.classList.remove('sr-bong'); $('sr-says').textContent = text; };
  const bong = () => {
    if (on) return; on = true; seconds = 0; caught = 0; ladle.classList.remove('sr-salute'); ladle.classList.add('sr-bong'); burp(4); $('sr-bill').hidden = true;
    const all = [...document.querySelectorAll('.shelf > .pair:not(.quiet-pair):not(.ladle-pair)')], guilty = pick(all.filter(p => p.offsetParent)); wanted = guilty.length;
    for (const p of all) {
      const whisper = guilty.includes(p), t = document.createElement(whisper ? 'button' : 'b'); t.className = `sr-tag${whisper ? ' sr-whisper' : ''}`; t.textContent = whisper ? 'NEW HERE ...minestrone?' : 'NEW HERE'; p.append(t);
      // Catching one is not a visit, so nothing else in town hears the click.
      if (whisper) { t.type = 'button'; t.onclick = e => { e.stopPropagation(); if (t.disabled) return; t.disabled = true; t.textContent = 'GUILTY OF SOUP'; caught++; $('sr-bill').hidden = false; $('sr-bill').textContent = violation(NAMES[p.dataset.room] ?? p.querySelector('h2').textContent, caught); say(`Soup Memory Violation. ${SHAME} crumbs of shame.`); if (caught === wanted) { clear('All of them confessed. The ladle salutes you.'); ladle.classList.add('sr-salute'); } else $('sr-says').textContent = `${wanted - caught} still remember soup.`; }; }
    }
    $('sr-says').textContent = `OFFICE RESET. ${wanted} buildings in this district remember soup. Catch them.`; say('Office reset. Nobody has met soup.'); end = setTimeout(() => clear(`The tags are off. You caught ${caught} of ${wanted}.`), TAGS_MS);
  };
  ladle.onclick = bong;
  setInterval(() => { if (calm() || document.hidden || document.querySelector('dialog[open]')) return; if (++seconds >= EVERY_S) bong(); }, 1000);
}
