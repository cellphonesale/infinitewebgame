import { pick, rnd } from './endless.js';
import { send, shared } from './hooks.js';
import { readDepth } from './depth.js';
import { readRoom } from './mailroom.js';
import { drawSock, readLine, FIRST } from './shredder238.js';
import { LEDGES } from './town.js';
// The goose in the wig. It eats invoices, listens to horses, keeps a sock up there, and will not be ignored: it leaves.
export const BENCH = 'debate', STOPS = [BENCH, ...LEDGES.flat().map(([id]) => id).filter(id => id !== 'goose' && id !== 'burpline')];
export const fresh = () => ({ at: BENCH, prints: [], ate: 0, heard: 0, wrung: 0, sock: 0, walks: 0 });
const n = x => Number.isSafeInteger(x) && x >= 0;
export function readJudge(raw) { const f = fresh(); try { const s = JSON.parse(raw); for (const k of ['ate', 'heard', 'wrung', 'sock', 'walks']) if (n(s[k])) f[k] = s[k]; if (STOPS.includes(s.at)) f.at = s.at; if (Array.isArray(s.prints)) f.prints = s.prints.filter(x => STOPS.includes(x) && x !== f.at).slice(0, 3); } catch {} return f; }
// It never walks to where it already is, and leaves prints on the way.
export function walk(s) { const left = STOPS.filter(x => x !== s.at), at = pick(left, s.walks, 801), way = left.filter(x => x !== at), a = pick(way, s.walks, 802), b = pick(way.filter(x => x !== a), s.walks, 803); return { ...s, at, walks: s.walks + 1, prints: [s.at, a, b].filter((x, i, all) => all.indexOf(x) === i && x !== at) }; }
// Out of nine neighs. Most of them for, and the gavel leans to YES; otherwise it leans to NO.
export const votes = k => 1 + Math.floor(rnd(k, 804) * 9);
export const fate = k => (rnd(k, 805) < 0.5 ? 2 : 1);   // an overruled invoice is worth twice, or half
export const lostSock = (line, wrung) => (line.notices > wrung ? line.notices : 0);
const PRINTS = '<svg viewBox="0 0 60 30" aria-hidden="true"><g fill="#ff9a2e" stroke="#140c26" stroke-width="2" stroke-linejoin="round"><path d="M4 26l2-14 5 7 5-9 3 9 6-4-4 12zM34 18l2-14 5 7 5-9 3 9 6-4-4 12z"/></g></svg>';
export { PRINTS };
export function setupJudge({ store, say, burp, office, nameOf }) {
  const $ = id => document.getElementById(id), box = $('judge-room'); let s = readJudge(store.get('judge')); const put = next => { s = next; store.set('judge', JSON.stringify(s)); dispatchEvent(new CustomEvent('judged')); draw(); send('judge'); }, tell = t => { $('jg-says').textContent = t; say(t); }, ask = (name, detail) => { dispatchEvent(new CustomEvent(name, { detail })); return detail; };
  const sign = id => document.querySelector(`#town .tw-mark[data-goes="${id}"]`)?.lastElementChild.textContent ?? 'town';
  function draw() {
    const wall = readRoom(store.get('mailroom')), d = readDepth(store.get('depth')), horse = d.docket.find(c => c.kind === 'horse'), line = readLine(store.get('washing')), next = wall.album.find(p => p.sued !== 'open' && !p.away);
    $('jg-look').textContent = `Sitting at ${sign(s.at)}. Invoices eaten: ${s.ate}. Horses heard: ${s.heard}. Walks: ${s.walks}.${wall.over ? ' The next invoice will be overruled.' : ''}${d.lean ? ` The gavel leans to ${d.lean.toUpperCase()}.` : ''}`;
    $('jg-eat').textContent = next ? `Feed it invoice ${next.no}` : 'No invoice to feed it'; $('jg-eat').setAttribute('aria-disabled', !next || wall.over > 0); $('jg-horse').textContent = horse ? `Bring ${horse.who}` : 'No horse to bring'; $('jg-horse').setAttribute('aria-disabled', !horse || !!d.lean);
    $('jg-wig').textContent = s.sock ? 'Wring it again' : 'Wring the wig'; $('jg-sock').hidden = !s.sock; if (s.sock) { $('jg-pic').innerHTML = drawSock(s.sock); $('jg-back').textContent = line.line.includes(s.sock) ? 'Give it back to the Toad' : 'Keep the sock in the wig'; } $('jg-go').textContent = s.at === BENCH ? 'Ignore it' : 'Keep ignoring it';
  }
  $('jg-eat').onclick = () => { const wall = readRoom(store.get('mailroom')), p = wall.album.find(x => x.sued !== 'open' && !x.away); if (wall.over) return tell('It is still chewing the last one. Collect an invoice first.'); if (!p) return tell('It opens its beak. There is nothing on your wall. It closes it again.'); const up = fate(s.ate); ask('eaten', { no: p.no, over: up }); dispatchEvent(new CustomEvent('newruling', { detail: { text: `The judge ate invoice ${p.no}. The next one is overruled.`, yes: up === 2 } })); burp(3); put({ ...s, ate: s.ate + 1 }); tell(`It ate invoice ${p.no} and ruled on it from inside. The next one you collect is OVERRULED: ${up === 2 ? 'worth twice as much' : 'worth half'}.`); send('ruling'); };
  $('jg-horse').onclick = () => { const d = readDepth(store.get('depth')), c = d.docket.find(x => x.kind === 'horse'); if (d.lean) return tell(`It has made up its mind. The gavel already leans to ${d.lean.toUpperCase()}. Go and bang it.`); if (!c) return tell('It looks behind you for a horse. Lose a race, and ask one to complain.'); const v = votes(s.heard), lean = v > 4 ? 'yes' : 'no'; ask('leaning', { lean }); put({ ...s, heard: s.heard + 1 }); tell(`${c.who} neighed ${v} ${v === 1 ? 'time' : 'times'} out of 9. The gavel now leans to ${lean.toUpperCase()} for the next case.`); send('neigh'); };
  $('jg-wig').onclick = () => { if (s.sock) return tell('It is dry. There is only the sock.'); const id = lostSock(readLine(store.get('washing')), s.wrung); burp(1); if (!id) return tell(pick(['Warm water. It was not warm when it went in.', 'A hairpin, a small ticket and somebody’s lunch hour.', 'Nothing. The shredder has eaten nothing new.'], s.walks + s.ate + s.heard, 806)); put({ ...s, sock: id, wrung: id }); tell(`Sock ${FIRST + id - 1} fell out. The shredder ate it last.`); };
  $('jg-back').onclick = () => { const id = s.sock; if (!id) return; if (!readLine(store.get('washing')).line.includes(id)) { put({ ...s, sock: 0 }); return tell('It tucked the sock back in. It was cold up there.'); } ask('socked', { id }); put({ ...s, sock: 0 }); tell('The Toad took it back for nothing. It is a left sock now.'); };
  $('jg-proof').onclick = () => { if (!s.sock) return; const kept = ask('exhibit', { id: s.sock, taken: false }).taken; ask('leaning', { lean: 'yes' }); put({ ...s, sock: 0 }); tell(`Exhibit A: one sock. The gavel leans to YES for the next case.${kept ? ' The shredder has written it off.' : ''}`); };
  $('jg-go').onclick = () => { put(walk(s)); box.close(); const t = `The judge has adjourned itself and is holding court at ${sign(s.at)}. Follow the prints.`; $('tw-score').textContent = t; say(t); };
  $('jg-leave').onclick = () => box.close(); const open = () => { $('jg-art').innerHTML = document.querySelector('.tw-af-g3 svg')?.outerHTML ?? ''; draw(); tell(s.at === BENCH ? 'It looks at you with one eye. The other one is on a case.' : 'Court is wherever it sits. It is sitting.'); if (!box.open) box.showModal(); };
  shared('judge', raw => { s = readJudge(raw); dispatchEvent(new CustomEvent('judged')); draw(); }); return { open, at: () => s.at, prints: () => s.prints };
}
