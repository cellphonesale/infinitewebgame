// Toilet Central. The toilets are trains. They always were. It is 2:29 AM on Friday.
export const AWAY = 345, FINE = 345, THINKS = 345;
export const TOILETS = [
  { name: 'The Flying Cistern', platform: 1, to: 'The Sea' }, { name: 'Pan Express', platform: 2, to: 'Upstairs' }, { name: 'The 2:29 Regret', platform: 3, to: 'Row 19' },
  { name: 'Lady Bidet', platform: 9, to: 'Utah, 2016' }, { name: 'Slow Porcelain', platform: 12, to: 'A Smaller Toilet' }, { name: 'Gerald', platform: 345, to: 'No' },
];
export const GERALD = 5;
export const fresh = () => ({ back: [0, 0, 0, 0, 0], socks: 0, fines: 0, gerald: 0 });
export function flush(s, i, now) {
  if (i === GERALD) return { state: { ...s, gerald: s.gerald + 1 }, event: s.gerald + 1 >= THINKS ? 'thinking' : 'stays' };
  if (s.back[i]) return { state: { ...s, fines: s.fines + 1 }, event: 'chasing' };
  return { state: { ...s, back: s.back.map((b, k) => (k === i ? now + AWAY * 1000 : b)) }, event: 'departs' };
}
// Everything that is due comes home, each with one sock.
export function arrive(s, now) {
  const home = s.back.map((b, i) => (b && b <= now ? i : -1)).filter(i => i >= 0);
  return { state: home.length ? { ...s, back: s.back.map((b, i) => (home.includes(i) ? 0 : b)), socks: s.socks + home.length } : s, home };
}
export const pounds = fines => `£${(fines * FINE / 100).toFixed(2)}`;
export function readStation(raw, now) {
  const count = n => Number.isSafeInteger(n) && n >= 0;
  try { const s = JSON.parse(raw); if (Array.isArray(s.back) && s.back.length === 5 && s.back.every(b => count(b) && b <= now + AWAY * 1000) && count(s.socks) && count(s.fines) && count(s.gerald)) return { back: s.back, socks: s.socks, fines: s.fines, gerald: s.gerald }; } catch {}
  return fresh();
}
const ART = '<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round"><path fill="#fffdf6" d="M4 4h16v24H4z"/><path fill="#fffdf6" d="M16 22h36q0 16-14 18H24q-8-2-8-18z"/><path fill="#b9bcc4" d="M14 18h40v6H14z"/><circle cx="22" cy="43" r="5" fill="#a93a26"/><circle cx="40" cy="43" r="5" fill="#a93a26"/></g></svg>';
export function setupToiletCentral({ store, say, burp }) {
  const $ = id => document.getElementById(id), room = $('station');
  let s = readStation(store.get('station'), Date.now());
  const save = () => store.set('station', JSON.stringify(s)), tell = text => { $('station-says').textContent = text; say(text); };
  const rows = TOILETS.map((t, i) => {
    const li = document.createElement('li'); li.innerHTML = `<span class="loo">${ART}</span><div><b></b><span class="to"></span><em></em></div><button type="button" class="plain">FLUSH</button>`;
    li.querySelector('b').textContent = t.name; li.querySelector('.to').textContent = `Platform ${t.platform}. To: ${t.to}`;
    li.querySelector('button').setAttribute('aria-label', `Flush ${t.name}`);
    li.querySelector('button').onclick = () => {
      const r = flush(s, i, Date.now()); s = r.state; save(); show();
      if (r.event === 'departs') { burp(4); tell(`${t.name.toUpperCase()} HAS DEPARTED. GURGLE. BACK IN ${AWAY} SECONDS.`); }
      else if (r.event === 'chasing') tell(`FINE: £3.45. CHASING A TOILET. ${t.name} is not here.`);
      else if (r.event === 'thinking') tell('GERALD IS THINKING ABOUT IT.');
      else tell(`GERALD HAS NEVER LEFT. He has been flushed ${s.gerald} ${s.gerald === 1 ? 'time' : 'times'}.`);
    };
    $('departures').append(li); return li;
  });
  const show = () => {
    const now = Date.now();
    rows.forEach((li, i) => {
      const left = i === GERALD ? 0 : Math.ceil((s.back[i] - now) / 1000); li.classList.toggle('away', left > 0);
      li.querySelector('em').textContent = i === GERALD ? (s.gerald >= THINKS ? 'THINKING ABOUT IT' : 'NOT GOING') : left > 0 ? `DEPARTED. Back in ${left} s` : 'READY';
    });
    $('station-sums').textContent = `Souvenir socks: ${s.socks}. Pretend fines: ${pounds(s.fines)}.`; $('station-door').textContent = `${s.back.filter(Boolean).length} toilets are away. ${s.socks} socks have come back.`;
  };
  setInterval(() => { const r = arrive(s, Date.now()); if (r.home.length) { s = r.state; save(); if (room.open) tell(`${TOILETS[r.home[0]].name.toUpperCase()} HAS RETURNED, WITH ONE STAMPED SOCK FROM THE 1:33 AM SOCK CASINO.`); } show(); }, 1000);
  $('station-open').onclick = () => { room.showModal(); show(); };
  $('station-leave').onclick = () => room.close();
  show();
}
