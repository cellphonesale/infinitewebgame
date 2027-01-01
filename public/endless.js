// Parts that never run out. The same number always gives the same thing, and no number is the last one.
export const rnd = (seed, salt = 0) => { let x = (Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(salt + 7, 0x85ebca6b)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; x ^= x >>> 12; x = Math.imul(x, 0x297a2d39) >>> 0; x ^= x >>> 15; return (x >>> 0) / 4294967296; };
export const pick = (list, seed, salt = 0) => list[Math.floor(rnd(seed, salt) * list.length)];
// Walks every combination of the parts once before any comes back, then starts again with a number on it.
export function combine(n, lists, join = parts => parts.join(' '), again = lap => `, Annex ${lap + 1}`) {
  const size = lists.reduce((a, l) => a * l.length, 1); let step = Math.floor(size * 0.618) | 1; const gcd = (a, b) => (b ? gcd(b, a % b) : a); while (gcd(step, size) > 1) step += 2;
  const lap = Math.floor(n / size); let i = (n % size) * step % size; const parts = lists.map(l => { const p = l[i % l.length]; i = Math.floor(i / l.length); return p; }); return join(parts) + (lap ? again(lap) : '');
}
// --- amounts. Everything is kept as a power of ten, so there is no biggest number. -Infinity is nothing at all.
export const NONE = -Infinity;
export const log = n => (n > 0 ? Math.log10(n) : NONE);
export const add = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return lo === NONE ? hi : hi - lo > 17 ? hi : hi + Math.log10(1 + 10 ** (lo - hi)); };
export const take = (a, b) => (b === NONE ? a : a <= b ? NONE : a - b > 17 ? a : a + Math.log10(1 - 10 ** (b - a)));
const BIG = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion'], ONE = ['b', 'gl', 'sn', 'w', 'f', 'cr', 'pl', 'd', 'h', 'z'], TWO = ['oo', 'u', 'i', 'a', 'o'], THREE = ['mp', 'bb', 'ngl', 'zz', 'rk', 'dg', 'ff', 'lb'];
export function illion(g) { if (g < BIG.length) return BIG[g]; let n = g - BIG.length, out = ''; do { out += pickAt(ONE, n % 10) + pickAt(TWO, Math.floor(n / 10) % 5) + pickAt(THREE, Math.floor(n / 50) % 8); n = Math.floor(n / 400) - 1; } while (n >= 0); return `${out}illion`; }
const pickAt = (l, i) => l[i];
export function say(v) { if (v === NONE || v < -2) return '0'; if (v < 2) return String(Math.round(10 ** v * 10) / 10); if (v < 6) return Math.floor(10 ** v + 1e-6).toLocaleString('en'); const g = Math.floor(v / 3 + 1e-9) - 2, n = 10 ** (v - (g + 2) * 3); return `${n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0)} ${illion(g)}`; }
// --- staff. A body, some eyes, a mouth, something on top and something to stand on.
const INK = 'stroke="#2a1038" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const BODY = ['M10 54Q6 16 30 16t20 38z', 'M12 54V26q0-10 18-10t18 10v28z', 'M30 14l22 40H8z', 'M8 40q0-24 22-24t22 24-10 14H18Q8 54 8 40z', 'M14 54q-8-12 2-20-6-14 14-18 20 4 14 18 10 8 2 20z', 'M9 54q2-20 12-22-2-16 9-16t9 16q10 2 12 22z', 'M10 20h40v34l-7-6-6 6-7-6-7 6-6-6-7 6z'];
const TOP = ['', 'M22 17V6h16v11', 'M18 18L30 2l12 16', 'M22 18Q14 4 8 8M38 18Q46 4 52 8', 'M14 20Q30-4 46 20', 'M30 16V6M24 6h12', 'M20 17l2-12 8 8 8-8 2 12', 'M16 18q-8-16 4-12 10-10 20 0 12-4 4 12'];
const LEGS = ['M22 54v6h-6M38 54v6h6', 'M18 54v6M26 54v6M34 54v6M42 54v6', 'M30 54v4M22 60h16', 'M20 54q-8 2-8 6M40 54q8 2 8 6'];
const MOUTH = ['M24 42q6 6 12 0', 'M24 44h12', 'M26 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0', 'M22 41q8 10 16 0z', 'M24 45q6-6 12 0', 'M23 42l3 3 3-3 3 3 3-3 3 3'];
export function critter(seed, cls = '') {
  const h = Math.floor(rnd(seed, 1) * 360), n = 1 + Math.floor(rnd(seed, 2) * 3.4), eyes = Array.from({ length: n }, (_, i) => { const x = 30 + (i - (n - 1) / 2) * (n > 2 ? 10 : 13), y = 31 + (i % 2 && n > 2 ? -5 : 0), r = n > 2 ? 4.6 : 6.2; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2a1038" stroke-width="2"/><circle class="cr-eye" cx="${x + 1}" cy="${y + 1}" r="${r * 0.42}" fill="#2a1038"/>`; }).join('');
  return `<svg class="critter ${cls}" viewBox="0 0 60 64" aria-hidden="true"><path fill="none" ${INK} d="${pick(LEGS, seed, 5)}"/><path ${INK} fill="hsl(${h} 82% 62%)" d="${pick(BODY, seed, 3)}"/><path ${INK} fill="hsl(${(h + 140) % 360} 88% 60%)" d="${pick(TOP, seed, 4)}"/>${eyes}<path ${INK} stroke-width="2.4" fill="#5b1230" fill-opacity="${seed % 2 ? 1 : 0}" d="${pick(MOUTH, seed, 6)}"/></svg>`;
}
