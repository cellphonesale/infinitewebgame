// The Census Noodle House has counted everybody and owes 2,563 Ralands. The Toad handles the paperwork.
export const DEBT = 2563, BOWL = 12, FIRST = 7;
export const order = (debt, stamps, rnd = Math.random) => Math.min(debt, stamps ? 3 + Math.floor(rnd() * 7) : FIRST);
export const judge = (fed, wanted) => (fed === wanted ? 'exact' : fed > wanted ? 'over' : 'under');
export const pay = (s, n) => ({ debt: Math.max(0, s.debt - n), stamps: s.stamps + 1 });
export function readDebt(raw) { try { const s = JSON.parse(raw), ok = x => Number.isSafeInteger(x) && x >= 0; if (ok(s.debt) && s.debt <= DEBT && ok(s.stamps)) return { debt: s.debt, stamps: s.stamps }; } catch {} return { debt: DEBT, stamps: 0 }; }
export const due = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 44;
const NOODLE = '<svg viewBox="0 0 60 30" aria-hidden="true"><path fill="none" stroke="#2a1f3d" stroke-width="9" stroke-linecap="round" d="M7 20q8-18 16-4t15 0 15-6"/><path fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" d="M7 20q8-18 16-4t15 0 15-6"/></svg>';
const COIN = '<svg viewBox="0 0 60 30" aria-hidden="true"><ellipse cx="30" cy="15" rx="14" ry="12" fill="#8ccf5a" stroke="#2a1f3d" stroke-width="3"/><path fill="none" stroke="#2a1f3d" stroke-width="2.5" d="M23 14q3 3 6 0M32 14q3 3 6 0"/></svg>';
export function setupToadNoodle({ store, say, burp, office, calm }) {
  const $ = id => document.getElementById(id), room = $('ndl-room'), bowl = $('ndl-bowl');
  let s = readDebt(store.get('noodles')), wanted = order(s.debt, s.stamps), picked = new Set();
  const save = () => store.set('noodles', JSON.stringify(s));
  const show = text => {
    const soup = s.debt === 0; $('ndl-mail').textContent = soup ? '“We owe nobody. We are at peace. We are broth.”' : `“WE OWE YOU ${wanted} RALAND${wanted === 1 ? '' : 'S'}. SLURP RESPONSIBLY.”`; $('ndl-debt').textContent = `Census debt: ${s.debt.toLocaleString('en')}`; $('ndl-tray').textContent = `In the machine: ${picked.size}`;
    [...bowl.children].forEach((b, i) => { const on = picked.has(i); b.innerHTML = on ? COIN : NOODLE; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? `Raland ${i + 1}, was a noodle` : `Noodle ${i + 1}`); b.disabled = soup; });
    $('ndl-feed').textContent = soup ? 'HOLD ANOTHER CENSUS' : 'FEED THE TOAD'; $('ndl-feed').disabled = !soup && !picked.size; $('ndl-soup').hidden = !soup; if (text) $('ndl-says').textContent = text;
    $('ndl-card').textContent = soup ? 'The Leftover Main Branch is legally SOUP.' : `Owed to you: ${s.debt.toLocaleString('en')} Ralands. Stamped: ${s.stamps}.`;
  };
  for (let i = 0; i < BOWL; i++) { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { if (picked.has(i)) picked.delete(i); else { picked.add(i); burp(1); } show(picked.has(i) ? 'A noodle is now a Raland.' : 'It is a noodle again. It is relieved.'); }; bowl.append(b); }
  const burst = () => { if (calm()) return; for (let i = 0; i < 14; i++) { const n = document.createElement('i'); n.className = 'ndl-fly'; n.innerHTML = NOODLE; n.style.setProperty('--x', `${Math.random() * 280 - 140}px`); n.style.setProperty('--y', `${Math.random() * -300 - 20}px`); n.style.setProperty('--r', `${Math.random() * 900 - 450}deg`); room.append(n); setTimeout(() => n.remove(), 1300); } };
  $('ndl-feed').onclick = () => {
    if (s.debt === 0) { s = { debt: DEBT, stamps: s.stamps }; save(); wanted = order(s.debt, s.stamps); return show('Everybody has been counted again. They still owe you.'); }
    if (!picked.size) return; const fed = picked.size, verdict = judge(fed, wanted);
    if (verdict === 'under') return show(`He looks at ${fed}. He looks at you. MORE.`);
    picked = new Set(); if (verdict === 'over') { burp(8); burst(); say('BRAP. Noodles everywhere.'); return show(`BRAP! ${fed} was too many. NOODLES EVERYWHERE.`); }
    s = pay(s, fed); save(); office.earn(BigInt(fed), `THE TOAD → YOU: noodle invoice ${s.stamps}. ${fed} noodle${fed === 1 ? '' : 's'}, 1 crumb each. Slurped.`); burp(s.debt ? 3 : 14); wanted = order(s.debt, s.stamps);
    const text = s.debt ? `STAMPED. ${fed} Ralands are yours.` : 'THE TOAD DECLARES THE LEFTOVER MAIN BRANCH LEGALLY SOUP.'; show(text); say(text);
  };
  $('ndl-open').onclick = () => { show(picked.size ? 'He waited. He did not blink.' : 'Feed him exactly what the email says.'); room.showModal(); }; $('ndl-leave').onclick = () => room.close();
  const check = () => { $('ndl-due').hidden = !due(new Date()); }; setInterval(check, 20000); check(); show();
}
