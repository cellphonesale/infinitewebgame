// The one place where features tell each other things. send('name') from anywhere; listen for "idle" from anywhere.
// Everything that happens also makes the town hum, and the hum changes everything else: pay, prices, lights and speed.
// Who has given up on you, by kind, with their name. Kept by the post office, and read by the company, the map and the pins.
export const sulking = new Map(), softened = new Set();   // softened: the ones who saw you look
export const slighted = new Map();   // Lamp, Chair and Ham count what you do to them. Once one has counted anything, it can be pinned.
export const FADE_S = 45, GIVE = 9;
export const louder = (h, same) => Math.min(100, h + (same ? GIVE / 3 : GIVE)), fade = (h, s) => Math.max(0, h * 0.5 ** (s / FADE_S));
let level = 0, at = 0, last = '';
export const hum = (now = Date.now()) => fade(level, Math.max(0, (now - at) / 1000));
export function send(id) { const now = Date.now(); level = louder(hum(now), id === last); at = now; last = id; dispatchEvent(new CustomEvent('idle', { detail: id })); }
// Takes some of the hum away, and says how much there was to take.
export function drain(n) { const now = Date.now(), h = hum(now), took = Math.min(n, h); level = h - took; at = now; return took; }
// Two tabs of the same town. When the other one saves, this one reads, so an old tab never writes an old town back.
export const heard = new Set();   // what this tab follows live, so it never has to load again for it
export const shared = (key, read) => (heard.add(key), globalThis.addEventListener?.('storage', e => { if (e.key === `coming.${key}` && e.newValue !== null) read(e.newValue); }));
// What the hum is worth, from ×1 in silence to ×2 at full volume.
export const lift = (h = hum()) => 1 + h / 100;

// Whatever is caught is claimed first and paid for second. Until it is let go, nobody else can claim it, finger or wire.
export function claims() { const held = new Set(); return { take: key => (held.has(key) ? false : (held.add(key), true)), free: key => held.delete(key) }; }
// A run of quick taps is one tap. Each one pushes the end of the run back.
export function onetap(ms) { let last = -Infinity; return now => { const first = now - last >= ms; last = now; return first; }; }
export const AWAY_MS = 800;   // how long before the next one drifts into the same spot
