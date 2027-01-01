// The page grows. Each visitor you let in makes room for one more fixture, and it stays grown.
export const readArrivals = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0; };
export function setupUnlock({ store }) {
  const fixtures = [...document.querySelectorAll('[data-grow]')].sort((a, b) => a.dataset.grow - b.dataset.grow);
  let arrivals = readArrivals(store.get('arrivals'));
  const show = () => {
    fixtures.forEach(f => { f.hidden = Number(f.dataset.grow) > arrivals; });
    const left = new Set(fixtures.filter(f => f.hidden).map(f => f.dataset.grow)).size;
    document.getElementById('growing').textContent = left ? `${left} more ${left === 1 ? 'thing is' : 'things are'} growing in here. Let somebody in and one will finish.` : 'Everything has grown. Nothing can be done about it now.';
  };
  show();
  return { arrive: () => {
    store.set('arrivals', ++arrivals); show();
    return fixtures.find(f => Number(f.dataset.grow) === arrivals && f.dataset.name)?.dataset.name ?? null;
  } };
}
