// The one place where features tell each other things. send('name') from anywhere; listen for "idle" from anywhere.
// Everything that happens also makes the town hum, and the hum changes everything else: pay, prices, lights and speed.
export const FADE_S = 45, GIVE = 9;
export const louder = (h, same) => Math.min(100, h + (same ? GIVE / 3 : GIVE)), fade = (h, s) => Math.max(0, h * 0.5 ** (s / FADE_S));
let level = 0, at = 0, last = '';
export const hum = (now = Date.now()) => fade(level, Math.max(0, (now - at) / 1000));
export function send(id) { const now = Date.now(); level = louder(hum(now), id === last); at = now; last = id; dispatchEvent(new CustomEvent('idle', { detail: id })); }
// Takes some of the hum away, and says how much there was to take.
export function drain(n) { const now = Date.now(), h = hum(now), took = Math.min(n, h); level = h - took; at = now; return took; }
// Two tabs of the same town. When the other one saves, this one reads, so an old tab never writes an old town back.
export const shared = (key, read) => globalThis.addEventListener?.('storage', e => { if (e.key === `coming.${key}` && e.newValue !== null) read(e.newValue); });
// What the hum is worth, from ×1 in silence to ×2 at full volume.
export const lift = (h = hum()) => 1 + h / 100;
