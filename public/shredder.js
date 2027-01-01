import { send } from './hooks.js';
import { NAMES } from './visits.js';
// Sock Tax 3263. Everybody is served. Everybody is fine afterwards.
export const FIRST = 3263, EVERY_MS = 23800, SHRED_MS = 4000, MOST = 7;
export const line = () => ({ next: FIRST, ticket: {}, socks: {} });
export const join = (s, room) => (room in s.ticket || s.socks[room] >= MOST ? s : { ...s, next: s.next + 1, ticket: { ...s.ticket, [room]: s.next } });
export const first = s => Object.keys(s.ticket).sort((a, b) => s.ticket[a] - s.ticket[b])[0];
// One sock each time, and a new ticket, until the building is legally a foot.
export function serve(s, room) { const { [room]: gone, ...ticket } = s.ticket; return join({ ...s, ticket, socks: { ...s.socks, [room]: (s.socks[room] ?? 0) + 1 } }, room); }
export const isFoot = (s, room) => (s.socks[room] ?? 0) >= MOST;
const SOCK = c => `<svg viewBox="0 0 70 90" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="${c}" d="M14 4h32v44l18 18q8 18-12 20-16 0-38-24z"/><path fill="#fff6e6" d="M12 4h36v12H12z"/><path fill="none" stroke="#fff6e6" stroke-width="6" d="M16 28h29M16 42h30"/></g></svg>`;
const COLOURS = ['#d3222a', '#3b5ba8', '#4c9a52', '#8a4fb0', '#e07b1f', '#d96a8a', '#2b8f8f'];
export function setupShredder({ say, calm, goTo }) {
  const $ = id => document.getElementById(id), at = r => document.querySelector(`.shelf [data-room="${r}"]`);
  let s = line(), last = Date.now(), waited = 0, busy = false;
  const tag = room => {
    const el = at(room); let t = el.querySelector(':scope > .tax-ticket'); if (!t) { t = document.createElement('small'); t.className = 'tax-ticket'; el.append(t); }
    const text = isFoot(s, room) ? 'DECLARED A FOOT' : `TICKET ${s.ticket[room]}`; if (t.textContent !== text) t.textContent = text;
  };
  const queue = () => { for (const r of Object.keys(NAMES)) if (at(r) && !at(r).hidden) { s = join(s, r); tag(r); } };
  const go = () => {
    queue(); const room = first(s); if (!room) { $('tax-serving').textContent = 'NOW SERVING: nobody'; $('busy-says').textContent = 'Everyone is a foot.'; return; }
    const el = at(room), no = s.ticket[room]; busy = true; $('tax-go').hidden = false; $('tax-go').onclick = () => goTo(room); $('tax-serving').textContent = `NOW SERVING ${no}`; $('busy-says').textContent = `${NAMES[room]} is being shredded. He has never been served himself.`;
    const ribbons = document.createElement('div'); ribbons.className = 'ribbons'; el.classList.add('hopping'); el.append(ribbons);
    setTimeout(() => {
      ribbons.remove(); el.classList.remove('hopping'); s = serve(s, room); tag(room); busy = false; dispatchEvent(new CustomEvent('shredded')); send('shred'); const n = s.socks[room], d = document.createElement('div');
      d.className = 'tax-sock'; d.innerHTML = SOCK(COLOURS[n - 1]); d.style.left = `${4 + (n - 1) * 11}%`; el.append(d);
      $('busy-says').textContent = isFoot(s, room) ? `${NAMES[room]} has seven socks. It is now a FOOT.` : `${NAMES[room]} is fine. Socks: ${n}. New ticket: ${s.ticket[room]}.`; if (isFoot(s, room)) say($('busy-says').textContent);
    }, SHRED_MS);
  };
  setInterval(() => { const now = Date.now(), dt = Math.min(2000, now - last); last = now; if (busy || calm() || document.hidden || document.querySelector('dialog[open]')) return; waited += dt; if (waited >= EVERY_MS) { waited = 0; go(); } }, 200);
  queue();
}
