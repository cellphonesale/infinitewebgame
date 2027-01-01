import { NAMES, onVisit } from './visits.js';
// Snooze Act, 1941. The map is asleep. Please visit quietly.
export const WINKS = 3066, STOLEN = 241, FIRST_BURP = 3290;
// Twelve visits leave 174 winks. The thirteenth wakes it.
export const steal = (s, room) => (s.winks - STOLEN <= 0 ? { winks: WINKS, burp: s.burp + 1, guilty: room, woke: s.burp } : { ...s, winks: s.winks - STOLEN, woke: null });
export function readSleep(raw) {
  try { const s = JSON.parse(raw); if (Number.isInteger(s.winks) && s.winks > 0 && s.winks <= WINKS && (WINKS - s.winks) % STOLEN === 0 && Number.isSafeInteger(s.burp) && s.burp >= FIRST_BURP && (s.guilty === null || s.guilty in NAMES)) return { winks: s.winks, burp: s.burp, guilty: s.guilty }; } catch {}
  return { winks: WINKS, burp: FIRST_BURP, guilty: null };
}
const CAP = '<svg viewBox="0 0 120 90" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#fff6e6" d="M14 66Q22 14 62 10q34-2 42 34-22-18-32 2-4 12-2 20z"/><path fill="#5f8fb0" d="M24 40q8-14 20-22l14 48H42zM66 10q14-1 24 10-14 2-20 16z"/><path fill="#d96a8a" d="M8 64h68q8 8 0 18H8q-8-10 0-18z"/><circle cx="104" cy="54" r="11" fill="#fff"/></g></svg>';
export function setupSnooze({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), map = document.querySelector('.map-pair');
  let s = readSleep(store.get('sleep')), awake = null;
  map.insertAdjacentHTML('beforeend', `<div class="nightcap big-cap">${CAP}</div>`);
  const show = () => {
    $('winks').textContent = awake ?? `The map is asleep. ${s.winks.toLocaleString('en')} winks left.${new Date().getDay() === 5 ? ' It mumbles: “not the soup... NOT THE SOUP.”' : ''}`;
    document.querySelectorAll('.room-cap').forEach(c => c.remove());
    const room = s.guilty && document.querySelector(`.shelf [data-room="${s.guilty}"]`);
    if (room) { const c = document.createElement('div'); c.className = 'nightcap room-cap'; c.innerHTML = `${CAP}<b>GUILTY OF NOISE</b>`; room.append(c); }
  };
  onVisit(room => {
    const r = steal(s, room); s = { winks: r.winks, burp: r.burp, guilty: r.guilty }; store.set('sleep', JSON.stringify(s));
    if (r.woke !== null) {
      burp(12); awake = `AWAKE! That was THE ${r.woke}th BURP. Snooze Court sat at 2:17. ${NAMES[room]} must wear the nightcap.`; say(awake); setTimeout(() => { awake = null; show(); }, 9000);
      if (!calm()) { document.body.classList.add('hop'); setTimeout(() => document.body.classList.remove('hop'), 1400); }
    }
    show(); return r.woke !== null ? 'YOU WOKE THE MAP.' : `Map: ${s.winks.toLocaleString('en')} winks left.`;
  });
  show();
}
