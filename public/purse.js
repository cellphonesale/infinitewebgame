// One purse of pretend socks for every casino and arcade game. It cannot be bought, sold or cashed in.
export const START = 26, LOAN = 2682;
export const readPurse = raw => { const n = Number(raw); return raw != null && raw !== '' && Number.isSafeInteger(n) && n >= 0 ? n : START; };
export function makePurse(store) {
  const watchers = [];
  const set = n => { store.set('purse', Math.max(0, Math.floor(n))); watchers.forEach(w => w()); };
  const get = () => readPurse(store.get('purse') ?? memory);
  let memory = null;   // private windows cannot save, so remember here as well
  return {
    get, watch: w => watchers.push(w),
    add: n => { memory = get() + Math.floor(n); set(memory); },
    take: n => { if (n < 1 || n > get()) return false; memory = get() - n; set(memory); return true; },
  };
}
export function h(tag, props = {}, ...kids) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids.filter(k => k != null));
  return el;
}
