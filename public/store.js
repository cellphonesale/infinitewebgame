import { heard } from './hooks.js';
// Everything the town remembers goes through here. Two tabs can be open at once, and the one you are not looking at must not undo what you did in the other.
// So each tab remembers what it last knew. A tab nobody is looking at may not write over something that has changed since, and when you come back to it, it loads again.
const ROOT = 'coming.', CHOICES = new Set(['tab', 'district', 'inside', 'visited', 'sound', 'calm', 'sedated', 'radio']);   // settings and places: the last word is the right one
export function makeStore({ box, looking, again }) {
  const known = new Map(), read = k => { try { return box().getItem(ROOT + k); } catch { return null; } }, changed = k => !CHOICES.has(k) && known.has(k) && read(k) !== known.get(k);
  return {
    get(k) { const v = read(k); if (!known.has(k)) known.set(k, v); return v; },
    set(k, v) { if (!looking() && changed(k)) return; try { box().setItem(ROOT + k, v); known.set(k, String(v)); } catch { /* private mode: just don't remember */ } },
    // Another tab wrote something, and somebody here is listening for it.
    told(k, v) { if (heard.has(k)) known.set(k, v); },
    stale: () => [...known.keys()].filter(changed),
    back() { if (looking() && [...known.keys()].some(changed)) again(); },
  };
}
export function openStore() {
  const store = makeStore({ box: () => localStorage, looking: () => !document.hidden && document.hasFocus(), again: () => location.reload() });
  addEventListener('storage', e => { if (e.key?.startsWith(ROOT)) store.told(e.key.slice(ROOT.length), e.newValue); });
  // Given a moment, so that news which was on its way is heard first.
  const back = () => setTimeout(store.back, 60); addEventListener('focus', back); addEventListener('pageshow', back); document.addEventListener('visibilitychange', back); return store;
}
