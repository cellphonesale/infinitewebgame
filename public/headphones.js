// Utah has one pair of headphones. It is still 2016. Due back never.
export const BUILDINGS = 12, LIST = 3242, MORE = 12;
const SOUND = ['A LADLE', 'THE SEA, BUT BEIGE', 'ONE LONG DOOR', 'SOMEBODY ELSE’S LUNCH', 'A SALAD CLOSING', 'THE NUMBER FOUR', 'A HORSE THINKING', 'ITS OWN STAIRS', 'A POLITE AVALANCHE', 'CARPET', 'THE OTHER BUILDINGS'];
const VIEW = ['IT DISAGREES.', 'IT WANTS ANOTHER.', 'IT HAS MOVED ONE INCH.', 'IT IS CRYING GRAVEL.', 'IT KNEW.', 'IT WILL NOT SAY WHERE.', 'IT HAS SIGNED A PETITION.', 'IT IS TALLER NOW.', 'IT BLAMES IDAHO.', 'IT LIKED THE OLD ONE.'];
// 11 sounds and 10 opinions share no factor: 110 reports before one repeats.
export const report = (building, n) => `BUILDING ${building + 1} HEARD ${SOUND[n % SOUND.length]}. ${VIEW[n % VIEW.length]}`;
export const fresh = () => ({ loans: 0, had: [], holder: null, renewals: 0 });
export const waiting = s => LIST + s.loans * MORE;
export function lend(s, i) {
  if (s.holder === i) return { state: s, lent: false, renewed: false };
  const had = s.had.includes(i) ? s.had : [...s.had, i], renewed = had.length === BUILDINGS;
  return { state: { loans: s.loans + 1, had: renewed ? [] : had, holder: i, renewals: s.renewals + (renewed ? 1 : 0) }, lent: true, renewed };
}
export function readCity(raw) {
  const spot = i => Number.isInteger(i) && i >= 0 && i < BUILDINGS, count = n => Number.isSafeInteger(n) && n >= 0;
  try { const s = JSON.parse(raw); if (count(s.loans) && count(s.renewals) && Array.isArray(s.had) && s.had.length < BUILDINGS && s.had.every(spot) && new Set(s.had).size === s.had.length && (s.holder === null || spot(s.holder))) return { loans: s.loans, had: s.had, holder: s.holder, renewals: s.renewals }; } catch {}
  return fresh();
}
const SET = '<svg class="headset" viewBox="0 0 60 40" aria-hidden="true"><path fill="none" stroke="#2a1f3d" stroke-width="9" d="M10 30V24Q10 6 30 6t20 18v6"/><path fill="none" stroke="#dcc7a0" stroke-width="5" d="M10 30V24Q10 6 30 6t20 18v6"/><g fill="#dcc7a0" stroke="#2a1f3d" stroke-width="2.5"><rect x="3" y="22" width="13" height="16" rx="5"/><rect x="44" y="22" width="13" height="16" rx="5"/></g></svg>';
export function setupHeadphones({ store, say, burp }) {
  const $ = id => document.getElementById(id), room = $('utah'), city = $('city');
  let s = readCity(store.get('utah')), calm;
  const blocks = Array.from({ length: BUILDINGS }, (_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'building'; b.innerHTML = `<i></i><b>${i + 1}</b>`;
    b.onclick = () => {
      const r = lend(s, i); s = r.state;
      if (!r.lent) return tell(`BUILDING ${i + 1} ALREADY HAS IT. IT WILL NOT TAKE IT OFF.`);
      store.set('utah', JSON.stringify(s)); show();
      blocks.forEach(x => x.classList.remove('swollen')); void b.offsetWidth; b.classList.add('swollen');
      $('bingus').classList.remove('stamping'); void $('bingus').offsetWidth; $('bingus').classList.add('stamping');
      clearTimeout(calm); calm = setTimeout(() => b.classList.remove('swollen'), 3000);
      if (r.renewed) { burp(7); tell(`ALL TWELVE HAVE LISTENED. BINGUS HAS RENEWED 2016 FOR ANOTHER YEAR.`); } else tell(report(i, s.loans - 1));
    };
    city.append(b); return b;
  });
  const tell = text => { $('heard').textContent = text; say(text); };
  const show = () => {
    blocks.forEach((b, i) => {
      b.classList.toggle('had', s.had.includes(i)); b.querySelector('.headset')?.remove();
      if (s.holder === i) b.insertAdjacentHTML('beforeend', SET);
      b.setAttribute('aria-label', `Lend to building ${i + 1}${s.holder === i ? ', has the headphones' : s.had.includes(i) ? ', has listened' : ''}`);
    });
    $('utah-list').textContent = `Waiting list: ${waiting(s).toLocaleString('en')}`; $('utah-door').textContent = `Waiting list: ${waiting(s).toLocaleString('en')}. It goes up when you help.`;
    $('utah-year').textContent = `It is 2016. Renewed: ${s.renewals}. Listened: ${s.had.length} of ${BUILDINGS}.`;
  };
  $('utah-open').onclick = () => { room.showModal(); show(); };
  $('utah-leave').onclick = () => room.close();
  show();
}
