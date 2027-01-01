// The lunchbox swallowed 313 podiums. They are still debating rain.
export const PODIUMS = 313, BITE = 33, BITES = 10;
export const yelling = bites => Math.max(0, PODIUMS - bites * BITE);
export const feed = s => (s.bites >= BITES ? { ...s, bites: 0 } : { bites: s.bites + 1, chewed: s.chewed + (s.bites + 1 === BITES ? 1 : 0) });
export const seconds = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 33;
export function readBites(raw) { try { const s = JSON.parse(raw); if (Number.isInteger(s.bites) && s.bites >= 0 && s.bites <= BITES && Number.isSafeInteger(s.chewed) && s.chewed >= 0) return { bites: s.bites, chewed: s.chewed }; } catch {} return { bites: 0, chewed: 0 }; }
export function setupLunchPodiums({ store, say, burp }) {
  const $ = id => document.getElementById(id), art = $('lp-crowd'), c = art.getContext('2d');
  let s = readBites(store.get('podiums'));
  const draw = () => { c.clearRect(0, 0, art.width, art.height); for (let i = 0; i < PODIUMS; i++) { const x = (i % 40) * 10 + 1, y = Math.floor(i / 40) * 14 + 1, loud = i < yelling(s.bites); c.fillStyle = loud ? '#8a5a3c' : '#b9c3cc'; c.fillRect(x, y + 3, 8, 3); c.fillRect(x + 2, y + 6, 4, 6); if (loud) { c.fillStyle = '#d3222a'; c.fillRect(x + 3, y, 2, 2); c.fillRect(x + 6, y - 1 + i % 2, 2, 2); } } };
  const show = text => { const n = yelling(s.bites), done = s.bites >= BITES; draw(); art.setAttribute('aria-label', `${n} podiums yelling`); $('lp-says').textContent = text ?? (n ? `${n} podiums are in here, yelling about rain.` : 'Silence. Chewed.'); $('lp-feed').textContent = done ? 'OPEN WIDE AGAIN' : 'FEED ME'; $('lp-invoice').hidden = !done; };
  $('lp-feed').onclick = () => {
    const was = s; s = feed(s); store.set('podiums', JSON.stringify(s)); if (!s.bites) return show('They have all come back. They heard there was a sandwich.');
    const shut = yelling(was.bites) - yelling(s.bites); if (s.bites === BITES) { burp(14); say('Invoice 3629-333: one rain, chewed.'); return show(`The last ${shut} went down. BUUUUURP.`); } show(`One sandwich. ${shut} shut up. ${yelling(s.bites)} to go.`);
  };
  setInterval(() => { if (s.bites && seconds(new Date())) { s = { ...s, bites: 0 }; store.set('podiums', JSON.stringify(s)); show('THE PODIUMS DEMAND SECONDS. All 313 are back.'); } }, 20000);
  show();
}
