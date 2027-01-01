import { NAMES, onVisit } from './visits.js';
import { loot } from './resting.js';
// 555-BURP. The rooms have phones. They always did.
export const FIRST = 1500, WAIT_MS = 40000, GUARDIAN = 15;
export const extension = (list, room) => FIRST + list.indexOf(room);
export const book = (list, room) => (list.includes(room) ? list : [...list, room]);
const ENDS = ['I am not upset. I am a room.', 'Do not come back. Come back.', 'I have told the other rooms.', 'I have kept your side warm.', 'Anyway. How is your mother?', 'I am going to hang up first. No, you.'];
export const grievance = (room, n) => [`This is ${NAMES[room]}. You left without saying the word.`, `You also took ${loot(room)}. I only had one.`, ENDS[n % ENDS.length]];
export const everyone = d => d.getDay() === 5 && d.getHours() % 12 === 2 && d.getMinutes() === 34;
export function readBook(raw) {
  try { const s = JSON.parse(raw); if (Array.isArray(s.list) && s.list.every(r => r in NAMES) && new Set(s.list).size === s.list.length && Number.isSafeInteger(s.missed) && s.missed >= 0) return { list: s.list, missed: s.missed }; } catch {}
  return { list: [], missed: 0 };
}
export function setupExtensions({ store, say, burp }) {
  const $ = id => document.getElementById(id);
  let s = readBook(store.get('phones')), due = [], ringing = null, calls = 0, talk = [], asked = null;
  const save = () => store.set('phones', JSON.stringify(s));
  const show = () => {
    $('feelings').textContent = `Missed Feelings: ${s.missed}. Extensions in the book: ${s.list.length}.`;
    $('guardian').hidden = s.missed < GUARDIAN;
  };
  const end = () => { talk.forEach(clearTimeout); talk = []; ringing = null; $('phone').hidden = true; };
  const ring = (room, text) => {
    ringing = room; $('phone').hidden = false; $('phone').classList.add('ringing-card'); $('caller').textContent = text;
    $('caller-ext').textContent = room === 'all' ? '555-BURP, every extension' : `555-BURP, extension ${extension(s.list, room)}`; $('grievance').replaceChildren();
    $('answer').hidden = $('let-ring').hidden = false; $('hang-up').hidden = true; show(); say(text);
  };
  onVisit((room, before) => {
    s = { ...s, list: book(s.list, room) }; save(); show();
    due = due.filter(d => d.room !== room);   // you went back, so it has nothing to say
    if (before) due = [...due.filter(d => d.room !== before), { room: before, at: Date.now() + WAIT_MS }].slice(-4);
  });
  setInterval(() => {
    if (ringing || document.hidden || document.querySelector('dialog[open]')) return;
    const now = new Date(), day = now.toDateString();
    if (s.list.length && asked !== day && everyone(now)) { asked = day; return ring('all', 'EVERY ROOM IS CALLING. THEY WANT TO KNOW IF YOU CALLED.'); }
    const i = due.findIndex(d => d.at <= Date.now()); if (i < 0) return;
    const [{ room }] = due.splice(i, 1); ring(room, `THE ${NAMES[room]} NOTICED YOU LEFT.`);
  }, 1000);
  $('answer').onclick = () => {
    $('phone').classList.remove('ringing-card'); $('answer').hidden = $('let-ring').hidden = true; $('hang-up').hidden = false; $('hang-up').focus({ preventScroll: true });
    const lines = ringing === 'all' ? ['Did you call?', 'We thought you called.', 'Nobody called. Good night.'] : grievance(ringing, calls++);
    $('caller').textContent = 'hhhhhhh. hhhhhhh.'; say('It is breathing.');
    lines.forEach((line, i) => talk.push(setTimeout(() => { const li = document.createElement('li'); li.textContent = line; $('grievance').append(li); say(line); }, 1500 + i * 1500)));
  };
  $('let-ring').onclick = () => {
    s = { ...s, missed: s.missed + 1 }; save(); const first = s.missed === GUARDIAN; end(); show();
    if (first) { burp(6); say('You have fifteen Missed Feelings. The Staring Booth is now your legal guardian.'); }
  };
  $('hang-up').onclick = end; $('book-hidden').hidden = false; show();
}
