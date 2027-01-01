import { combine, rnd } from './endless.js';
// Three places on the map that are not rooms. You poke them where they stand, and none of them is ever finished.
export const POKES = { mailbox: 'invoices', echo: 'court', arrest: 'sky' };
export const POKE_NAMES = { mailbox: 'PREGNANT MAILBOX', echo: 'MUNICIPAL ECHO', arrest: 'CLOUD UNDER ARREST' };
export const isPoke = r => Object.hasOwn(POKES, r);
// Each mailbox delivers a smaller one, which grows up and is expecting.
export const generation = n => (n === 0 ? 'PREGNANT MAILBOX' : n === 1 ? 'HER DAUGHTER' : n === 2 ? 'GRANDDAUGHTER' : `GREAT ×${(n - 2).toLocaleString('en')} GRANDBOX`);
// The Echo makes one more mistake every time. The mistakes are always the same ones, so a reload cannot correct it.
export function garble(name, times) {
  let a = [...name]; const seed = a.reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7), from = Math.max(0, times - 400);
  for (let t = from; t < times; t++) { const i = Math.floor(rnd(seed + t, 71) * (a.length - 1)), how = Math.floor(rnd(seed + t, 72) * 4), v = 'AEIOUBGMPZ'[Math.floor(rnd(seed + t, 73) * 10)]; if (how === 0 && a[i] !== a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; else if (how === 1 && a.length < 18) a.splice(i, 0, a[i] === ' ' ? v : a[i]); else if (how === 2 && a.length > 5) a.splice(i, 1); else a[i] = a[i] === v ? 'O' : v; }
  const out = a.join('').replace(/\s+/g, ' ').trim(); return times > 0 && out === name ? `${name.slice(0, -1)}B` : out;
}
const DID = ['Raining on', 'Impersonating', 'Following', 'Selling', 'Shouting at', 'Marrying', 'Hiding behind', 'Owing money to', 'Breathing near', 'Improving', 'Forgetting'], WHOM = ['a horse', 'a wedding', 'the moon', 'a bishop', 'lunch', 'a smaller cloud', 'the same duck', 'a puddle', 'Tuesday', 'a roof', 'the judge', 'an umbrella', 'soup'], HOW = ['', 'twice', 'on purpose', 'indoors', 'in a hat', 'for profit', 'again'];
export const charge = n => combine(n, [DID, WHOM, HOW], p => p.filter(Boolean).join(' '), lap => `, count ${lap + 1}`);
export const ESCAPE = 10;
export const fresh = () => ({ births: 0, heard: '', times: 0, charges: 0, loose: false });
export const deliver = s => ({ ...s, births: s.births + 1 });
export const hear = (s, name) => ({ ...s, heard: name, times: s.heard === name ? s.times + 1 : 1 });
// A loose cloud has to be caught before it can be charged with anything else.
export const book = s => (s.loose ? { ...s, loose: false } : { ...s, charges: s.charges + 1, loose: (s.charges + 1) % ESCAPE === 0 });
export function readPokes(raw) { try { const s = JSON.parse(raw), n = x => Number.isSafeInteger(x) && x >= 0; if ([s.births, s.times, s.charges].every(n) && typeof s.heard === 'string' && s.heard.length < 40) return { births: s.births, heard: s.heard, times: s.times, charges: s.charges, loose: s.loose === true && s.charges > 0 }; } catch {} return fresh(); }
const INK = 'stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const box = (n, x, y, k) => { const h = n * 53 % 360; return `<g transform="translate(${x} ${y}) scale(${k})"><g ${INK}><path fill="#8a5a3c" d="M25 44h8v18h-8z"/><path fill="hsl(${h} 82% 60%)" d="M6 42V20Q6 6 20 6h20q14 0 14 14v22q-6 7-24 7T6 42z"/><path fill="hsl(${h} 82% 74%)" d="M6 42V20Q6 6 19 6t13 14v28Q12 48 6 42z"/><path fill="#d3222a" d="M50 20V4h10v8H50"/></g><circle cx="14" cy="24" r="2.400"/><circle cx="24" cy="24" r="2.400"/><path ${INK} fill="none" stroke-width="2.400" d="M14 33q5 ${n % 2 ? 5 : -4} 10 0"/></g>`; };
export const mailboxArt = n => `<svg viewBox="0 0 66 64" aria-hidden="true"><g class="at-mum">${box(n, 0, 0, 1)}</g>${n ? `<g class="at-gran">${box(n - 1, 0, 0, 1)}</g>` : ''}</svg>`;
export const ECHO = `<svg viewBox="0 0 64 64" aria-hidden="true"><g ${INK}><path fill="none" d="M20 38l-7 24M34 38l7 24M16 51h22"/><path fill="#ffd84d" d="M8 18h14v20H8z"/><path fill="#ff8f6b" d="M22 18L48 5v46L22 38z"/><path fill="#5b1230" d="M48 5q9 23 0 46-7-23 0-46z"/></g><circle cx="31" cy="25" r="2.400"/><g class="at-ring" fill="none" stroke="#2a1f3d" stroke-width="3" stroke-linecap="round"><path d="M56 18q4 9 0 19M61 13q6 14 0 29"/></g></svg>`;
const CLOUD = `<g ${INK}><path fill="#aebbd0" d="M12 38q-8-1-7-9t10-8q3-12 16-11t15 12q11 0 11 8t-9 8z"/></g><circle cx="25" cy="27" r="2.600"/><circle cx="37" cy="27" r="2.600"/><path ${INK} fill="none" stroke-width="2.400" d="M26 34q5-4 10 0"/>`;
export const RAIN = `<svg viewBox="0 0 62 74" aria-hidden="true">${CLOUD}<g class="at-drops" stroke="#2f6fd0" stroke-width="4" stroke-linecap="round"><path d="M16 46v9M30 50v9M44 46v9M22 62v8M38 62v8"/></g></svg>`;
export const cageArt = loose => `<svg viewBox="0 0 62 62" aria-hidden="true">${loose ? '' : `<g transform="translate(6 12) scale(.8)">${CLOUD}</g>`}<g ${INK} fill="none"><path fill="#8a93a8" d="M3 54h56v6H3zM3 4h56v6H3z"/><path d="M8 10v44M19 10v44M43 10v44M54 10v44"/><path ${loose ? 'd="M31 10l14-5v44"' : 'd="M31 10v44"'}/></g></svg>`;
