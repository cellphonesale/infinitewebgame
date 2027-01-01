// Main Branch Night Deposit, policy 542. Every part of the page you scroll past swallows a stowaway.
export const OPENING = 542, REOPENING = 541, RENT = 18;
export const STOWAWAYS = ['a button', 'a wet receipt', 'Gerald’s second-best spoon', 'half a sock', 'a very small door', 'somebody’s Tuesday'];
export function readAccount(raw) {
  let a;
  try { a = JSON.parse(raw); } catch { /* swallowed */ }
  const ok = Number.isSafeInteger(a?.balance) && a.balance >= 0 && a.balance <= OPENING && Number.isSafeInteger(a?.riders) && a.riders >= 0 && a.riders <= 40;
  return ok ? { balance: a.balance, riders: a.riders } : { balance: OPENING, riders: 0 };
}
export const held = a => a.balance === 0;
export function swallow(a) {
  if (held(a)) return null;
  a.balance = Math.max(0, a.balance - RENT);
  return STOWAWAYS[a.riders++ % STOWAWAYS.length];
}
export function burp(a) { a.balance = REOPENING; a.riders = 0; }   // never 542 again

const I = 'stroke="#2a1f3d" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const ART = [
  '<circle cx="12" cy="12" r="9" fill="#d96a8a"/><path d="M9 9v0M15 9v0M9 15v0M15 15v0" stroke-width="3"/>',
  '<path fill="#fff" d="M6 2h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h5"/>',
  '<ellipse cx="12" cy="7" rx="5" ry="6" fill="#c9d3d8"/><path d="M12 13v9" stroke-width="3"/>',
  '<path fill="#fff6e6" d="M9 3h8v10q0 7-8 7-7-1-5-5l5-3z"/><path stroke="#a93a26" d="M9 7h8"/>',
  '<path fill="#8a5a3c" d="M6 2h12v20H6z"/><circle cx="15" cy="12" r="1"/>',
  '<path fill="#fff" d="M3 5h18v16H3z"/><path stroke="#a93a26" stroke-width="3" d="M3 7h18"/><path d="M9 14h6"/>',
];
export const drawStowaway = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><g ${I} fill="none">${ART[i % ART.length]}</g></svg>`;

export function setupDeposit({ store, say, section }) {
  const $ = id => document.getElementById(id), edge = $('stowaways');
  let account = readAccount(store.get('account')), here = section();
  const show = text => {
    while (edge.children.length < account.riders) {
      const el = document.createElement('span');
      el.innerHTML = drawStowaway(edge.children.length);
      edge.append(el);
    }
    $('balance').textContent = `Balance: ${account.balance} crumbs`;
    $('slip').hidden = !held(account);
    if (text) $('deposit-says').textContent = text;
  };
  const passed = () => {
    const now = section();
    let count = Math.abs(now - here), last = null;
    here = now;
    while (count-- > 0) last = swallow(account) ?? last;
    if (!last) return;
    store.set('account', JSON.stringify(account));
    show(held(account) ? 'The Branch has run out of crumbs. YOU are now the deposit.' : `Swallowed ${last}. Rent: ${RENT} crumbs. Stowaways aboard: ${account.riders}.`);
    if (held(account)) say($('deposit-says').textContent);
  };
  $('slip').onclick = () => {
    [...edge.children].forEach((el, i) => {
      const clone = el.cloneNode(true), b = el.getBoundingClientRect();
      clone.className = 'burped'; clone.style.left = `${b.x}px`; clone.style.top = `${b.y}px`;
      document.body.append(clone);
      clone.animate([{ transform: 'none' }, { transform: `translate(${innerWidth * (0.3 + (i % 5) * 0.15)}px, ${(i % 7 - 3) * 50}px) rotate(${i % 2 ? 700 : -700}deg) scale(2.4)` }], { duration: 1100, easing: 'ease-out' });
      setTimeout(() => clone.remove(), 1080);
    });
    edge.replaceChildren();
    burp(account); store.set('account', JSON.stringify(account));
    show('BURP. Everybody is out. Your new balance is 541. Nobody will discuss the other crumb.');
    say($('deposit-says').textContent);
  };
  addEventListener('scroll', passed, { passive: true });
  show(held(account) ? 'You are the deposit.' : 'Scroll past something. It will be looked after.');
}
