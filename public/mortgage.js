// Policy 1909. A mouse that rests has moved in. Resting is not clicking: nothing here ever presses anything.
export const REST_MS = 1909, DUE_MS = 19090, MOST = 3, REACH = 60;
export const newBank = () => ({ houses: [], towed: 0 });
const near = (h, x, y) => Math.hypot(h.x - x, h.y - y) < REACH;
export function rest(bank, x, y, t) {
  const home = bank.houses.find(h => near(h, x, y));
  if (home) return { bank: { ...bank, houses: bank.houses.map(h => (h === home ? { ...h, due: t + DUE_MS } : h)) }, event: 'paid', id: home.id };
  if (bank.houses.length >= MOST) return { bank, event: 'full' };
  const id = t;
  return { bank: { ...bank, houses: [...bank.houses, { id, x, y, due: t + DUE_MS }] }, event: 'built', id };
}
export function collect(bank, t) {
  const kept = bank.houses.filter(h => h.due > t), lost = bank.houses.length - kept.length;
  return lost ? { houses: kept, towed: bank.towed + lost } : bank;
}
const RECORD = { casino: 'IN A CASINO', repo: 'IN DEBT TO SOCKS', arcade: 'A FLYING TURD', ministry: 'NEAR A HORSE', stairs: 'ON ONE STAIR', ducks: 'UNDER DUCKS', plaza: 'IN THE LOBBY', signin: 'SIGNED IN', alarm: 'ASLEEP', warning: 'WARNED', bazaar: 'WOBBLED AT', booth: 'STARED AT', hole: 'IN A HOLE', deposit: 'IN OUR SAFE', meter: 'LOUD', bulge: 'BEHIND A PAINTING', waitroom: 'HOLDING IT IN', museum: 'IN FRONT OF THE HORSE', lostproperty: 'IN ROW 19', debate: 'IN COURT' };
export const credit = rooms => `APPLICANT HAS BEEN ${RECORD[rooms.at(-1)] ?? 'IN SOUP'}. DECLINED. APPROVED ANYWAY.`;

export function setupMortgage({ say }) {
  const $ = id => document.getElementById(id), street = $('street'), rooms = [];
  let bank = newBank(), timer, lastSaid = null;
  const open = () => !document.querySelector('dialog[open]') && !document.body.classList.contains('sedated');
  const show = (id, text) => {
    const wanted = new Set(bank.houses.map(h => String(h.id)));
    [...street.children].forEach(el => { if (!wanted.has(el.dataset.id)) el.remove(); });
    for (const h of bank.houses) {
      let el = [...street.children].find(e => e.dataset.id === String(h.id));
      if (!el) {
        el = document.createElement('div'); el.className = 'tiny-house'; el.dataset.id = h.id;
        el.innerHTML = '<svg viewBox="0 0 60 50"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#f4b942" d="M10 24h40v24H10z"/><path fill="#a93a26" d="M4 26L30 4l26 22z"/><path fill="#6b4a2b" d="M25 32h11v16H25z"/></g></svg><small></small>';
        el.style.left = `${h.x}px`; el.style.top = `${h.y}px`; street.append(el);
      }
      if (h.id === id) { const note = el.lastChild; note.textContent = text; clearTimeout(el.hush); el.hush = setTimeout(() => { note.textContent = ''; }, 6000); }
    }
    $('towed').hidden = !bank.towed; $('towed').textContent = bank.towed > 1 ? `FORMERLY MOUSE (${bank.towed})` : 'FORMERLY MOUSE';
  };
  addEventListener('click', e => { const r = e.target.closest?.('[data-room]')?.dataset.room; if (r) rooms.push(r); });
  addEventListener('pointermove', e => {
    clearTimeout(timer);
    if (e.pointerType !== 'mouse') return;
    const width = document.documentElement.clientWidth, x = document.documentElement.classList.contains('left-handed') ? width - e.clientX : e.clientX, y = e.clientY;
    timer = setTimeout(() => {
      if (!open()) return;
      const r = rest(bank, x, y, Math.round(performance.now())); bank = r.bank;
      if (r.event === 'built') { show(r.id, `1,909-year mortgage. ${credit(rooms)}`); if (lastSaid === null) say('Your mouse has moved in. The Main Branch has issued a 1,909-year mortgage. Press Escape to demolish it.'); lastSaid = r.id; }
      if (r.event === 'paid') show(r.id, 'Payment received. 1,909 years remain.');
    }, REST_MS);
  }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') { clearTimeout(timer); bank = newBank(); show(); } });
  setInterval(() => { street.hidden = !open(); const next = collect(bank, performance.now()); if (next !== bank) { bank = next; show(); } }, 1000);
}
