import { NAMES } from './visits.js';
// Night Shift Complaint Office Act. The buildings are suing each other.
export const FIRST = 2378, EVERY_S = 49, SOCK_MS = 249000, LINE_MS = 3200;
export const CASES = [
  ['Your roof is looking at me.', 'I HAVE NO ROOF.', 'Then WHAT have I been looking at?!'], ['You are standing on my shadow.', 'IT WAS FREE PARKING.', 'I have been DARK for a WEEK!'],
  ['Your door keeps opening at me.', 'THAT IS HOW I BREATHE.', 'Then STOP BREATHING my LUNCH!'], ['You hum at night.', 'THAT IS YOU. I HUM BACK.', 'We have been in a CHOIR?!'],
  ['You moved one inch closer.', 'THE INCH MOVED. I STAYED.', 'Give me back my INCH!'], ['You told the horse I was a shed.', 'YOU TOLD ME YOU WERE A SHED.', 'I was in DISGUISE!'],
];
export const script = no => CASES[(no - FIRST) % CASES.length];
// The horse rules by coin. It has one coin, and it has eaten it.
export const ruling = (a, b, rnd = Math.random) => (rnd() < 0.5 ? { winner: a, loser: b } : { winner: b, loser: a });
export const record = (s, { winner, loser }) => { const key = `${winner}>${loser}`; return { next: s.next + 1, wins: { ...s.wins, [key]: (s.wins[key] ?? 0) + 1 } }; };
export function grudges(s) {
  const pairs = {}; for (const [key, n] of Object.entries(s.wins)) { const [w, l] = key.split('>'), [a, b] = [w, l].sort(), p = pairs[`${a}>${b}`] ??= { a, b, won: { [a]: 0, [b]: 0 } }; p.won[w] += n; }
  return Object.values(pairs).sort((p, q) => q.won[q.a] + q.won[q.b] - p.won[p.a] - p.won[p.b]);
}
export function readDocket(raw) {
  try {
    const s = JSON.parse(raw), fine = k => { const r = k.split('>'); return r.length === 2 && r[0] !== r[1] && r.every(x => Object.hasOwn(NAMES, x)); };
    if (Number.isSafeInteger(s.next) && s.next >= FIRST && s.wins && typeof s.wins === 'object' && !Array.isArray(s.wins) && Object.entries(s.wins).every(([k, n]) => fine(k) && Number.isSafeInteger(n) && n > 0)) return { next: s.next, wins: s.wins };
  } catch {}
  return { next: FIRST, wins: {} };
}
const SOCK = '<svg viewBox="0 0 70 90" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round"><path fill="#7fd1c0" d="M14 4h32v44l18 18q8 18-12 20-16 0-38-24z"/><path fill="#fff6e6" d="M12 4h36v12H12z"/><path fill="none" stroke="#d96a8a" stroke-width="6" d="M16 28h29M16 42h30"/></g></svg>';
export function setupComplaints({ store, say, calm }) {
  const $ = id => document.getElementById(id), at = room => document.querySelector(`.shelf [data-room="${room}"]`);
  let s = readDocket(store.get('docket')), seconds = 0, busy = false;
  const show = () => {
    $('suits').hidden = s.next === FIRST; $('suits-says').textContent = `Complaints heard: ${s.next - FIRST}.`;
    $('grudges').replaceChildren(...grudges(s).slice(0, 3).map(g => Object.assign(document.createElement('li'), { textContent: `${NAMES[g.a]} ${g.won[g.a]}, ${NAMES[g.b]} ${g.won[g.b]}` })));
  };
  const hushAll = () => document.querySelectorAll('.suit-bubble').forEach(b => b.remove());
  const speak = (room, text, horse) => { hushAll(); const b = document.createElement('b'); b.className = `suit-bubble${horse ? ' horse-says' : ''}`; b.textContent = text; at(room)?.append(b); };
  const sock = room => { const el = at(room); if (!el) return; el.querySelector('.suit-sock')?.remove(); const d = document.createElement('div'); d.className = 'suit-sock'; d.innerHTML = SOCK; el.append(d); setTimeout(() => d.remove(), SOCK_MS); };
  const sue = () => {
    const rooms = Object.keys(NAMES).filter(r => at(r) && !at(r).hidden).sort((a, b) => at(a).offsetTop - at(b).offsetTop || at(a).offsetLeft - at(b).offsetLeft);
    // Prefer two neighbours the visitor can see.
    // On a phone the puzzle stays on top, so a bubble has to start below it.
    const puzzle = $('room').getBoundingClientRect(), clear = r => { const top = Math.min(r.right, puzzle.right) > Math.max(r.left, puzzle.left) ? Math.max(0, puzzle.bottom) : 0; return r.top > top + 90 && r.top < innerHeight - 120; };
    const seen = rooms.slice(0, -1).map((_, i) => i).filter(i => clear(at(rooms[i]).getBoundingClientRect())), from = seen.length ? seen : rooms.slice(0, -1).map((_, i) => i);
    const i = from[Math.floor(Math.random() * from.length)]; if (i === undefined) return;
    const a = rooms[i], b = rooms[i + 1], no = s.next, lines = script(no), result = ruling(a, b); busy = true;
    const steps = [() => speak(a, `#${no}: ${lines[0]}`), () => speak(b, lines[1]), () => speak(a, lines[2]),
      () => { speak(result.loser, `THE HORSE RULES AGAINST ${NAMES[result.loser]}. WEAR THE SOCK.`, true); sock(result.loser); s = record(s, result); store.set('docket', JSON.stringify(s)); show(); say(`The horse rules against ${NAMES[result.loser]}.`); },
      () => speak(result.winner, 'I WON! I AM THE LEAST GUILTY BUILDING!'), () => { hushAll(); busy = false; }];
    steps.forEach((f, k) => setTimeout(f, k * LINE_MS));
  };
  setInterval(() => { if (busy || calm() || document.hidden || document.querySelector('dialog[open]')) return; if (++seconds >= EVERY_S) { seconds = 0; sue(); } }, 1000);
  show();
}
