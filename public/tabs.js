// The bar at the bottom. One page at a time, and each page remembers where you had got to. Add a line here to add a tab.
const INK = 'stroke="#17121f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const TABS = [
  { id: 'home', name: 'Home', art: `<path ${INK} fill="#ff9ac4" d="M6 24L24 7l18 17v18H6z"/><path ${INK} fill="#5b1230" d="M15 31h18v8q-9 5-18 0z"/><path fill="#fff" d="M18 31h4v4h-4zM26 31h4v4h-4z"/>` },
  { id: 'company', name: 'My Company', art: `<path ${INK} fill="#ffd84d" d="M8 42V14h15v28zM23 42V6h17v36z"/><path ${INK} d="M13 21h5M13 28h5M28 14h7M28 22h7"/><path ${INK} fill="#8fe06a" d="M28 42V31h7v11z"/>` },
  { id: 'raland', name: 'Ralands', art: `<path ${INK} fill="#9fd37a" d="M4 36Q2 10 24 9t20 27z"/><path ${INK} fill="none" d="M12 24q4 4 8 0M28 24q4 4 8 0"/><path ${INK} fill="#fff" d="M25 30h17v12H25z"/><path ${INK} fill="none" stroke-width="2" d="M25 30l8.500 6 8.500-6"/>` },
  { id: 'map', name: 'Map', art: `<path ${INK} fill="#7fc9a5" d="M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z"/><path fill="none" stroke="#f0668f" stroke-width="5" stroke-linecap="round" d="M11 17q12 0 9 9t16 7"/>` },
  { id: 'more', name: 'More', art: `<path ${INK} fill="#a9c8ff" d="M8 20h32v22H8z"/><path ${INK} fill="#ffb07a" d="M5 12h38v9H5z"/><path ${INK} fill="none" d="M19 29h10"/>` },
];
export const readTab = raw => (TABS.some(t => t.id === raw) ? raw : 'home');
export function setupTabs({ store }) {
  const bar = document.getElementById('tabbar'), body = document.body, at = {}, buttons = new Map(), watchers = []; let now = null;
  const scroller = () => (document.documentElement.classList.contains('left-handed') ? body : document.scrollingElement);
  for (const t of TABS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.tab = t.id; b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${t.art}</svg><span>${t.name}</span><i class="tab-news" hidden></i>`; b.onclick = () => (t.id === now ? scroller().scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) : show(t.id)); bar.append(b); buttons.set(t.id, b); }
  const show = id => {
    id = readTab(id); if (id === now) return; if (now) at[now] = scroller().scrollTop; now = id; body.dataset.tab = id; store.set('tab', id);
    for (const t of TABS) { const on = t.id === id; buttons.get(t.id).setAttribute('aria-current', on ? 'page' : 'false'); const v = document.getElementById(`tab-${t.id}`); if (v) v.hidden = !on; }
    scroller().scrollTop = at[id] ?? 0; dispatchEvent(new Event('resize')); watchers.forEach(f => f(id));
  };
  // Something to see on another page. It goes away when there is nothing left, not when you look.
  const news = (id, n) => { const i = buttons.get(id).querySelector('.tab-news'); i.hidden = !n; const text = n > 99 ? '99+' : String(n || ''); if (i.textContent !== text) i.textContent = text; };
  document.querySelectorAll('.to-quiet').forEach(b => { b.onclick = () => document.getElementById('quiet-door').click(); });
  return { show, news, get now() { return now; }, watch: f => { watchers.push(f); f(now); } };
}
