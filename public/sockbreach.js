import { DISTRICTS } from './districts.js';
// The lunchbox has eaten the left socks. Each district is still wearing the right one.
export const BELLY = 3778;
export const LOOKS = [['#e0262b', 'stripes'], ['#3b5ba8', 'dots'], ['#4c9a52', 'zigzag'], ['#8a4fb0', 'plain'], ['#f2c230', 'checks'], ['#e8862e', 'cross'], ['#2aa6a0', 'bars']];
export const breach = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 41;
export function shuffle(rnd = Math.random) { const a = LOOKS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const MARKS = { stripes: '<path d="M8 10h14M8 17h14"/>', dots: '<path stroke-linecap="round" d="M12 9h.1M18 14h.1M12 19h.1M22 29h.1"/>', zigzag: '<path fill="none" d="M8 15l3.5-5 3.5 5 3.5-5 3.5 5"/>', plain: '', checks: '<path d="M8 8h7v7H8zM15 15h7v7h-7z" stroke="none" fill="#fff"/>', cross: '<path d="M15 8v14M9 15h12"/>', bars: '<path d="M12 5v18M18 5v18"/>' };
export const sock = (i, left) => `<svg viewBox="0 0 40 40" aria-hidden="true"${left ? ' style="transform:scaleX(-1)"' : ''}><path fill="${LOOKS[i][0]}" stroke="#2a1f3d" stroke-width="2.5" stroke-linejoin="round" d="M8 3h14v20l12 6q4 8-4 8H16Q8 36 8 28z"/><g stroke="#fff" stroke-width="3">${MARKS[LOOKS[i][1]]}</g></svg>`;
export function setupSockBreach({ say, burp }) {
  const $ = id => document.getElementById(id), room = $('brc-room'), hopping = new Set();
  let lost = [], back = new Set(), held = null, stamped = null, order = shuffle();
  const town = DISTRICTS.map((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { stamped = i; show(held === null ? 'Now pick a sock.' : 'Stamped. Fling it in.'); }; $('brc-town').append(b); return b; });
  const show = text => {
    town.forEach((b, i) => { b.innerHTML = `${back.has(i) ? sock(i, true) : '<i></i>'}${sock(i)}<span>${DISTRICTS[i].name}</span>`; b.setAttribute('aria-label', `${DISTRICTS[i].name}, wearing a ${LOOKS[i][1]} sock`); b.setAttribute('aria-pressed', String(stamped === i)); b.disabled = back.has(i) || hopping.has(i); b.classList.toggle('brc-hop', hopping.has(i)); });
    $('brc-pile').replaceChildren(...lost.map(i => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = sock(i, true); b.setAttribute('aria-label', `A lost left sock, ${LOOKS[i][1]}`); b.setAttribute('aria-pressed', String(held === i)); b.onclick = () => { held = i; show(stamped === null ? 'Now stamp its district.' : 'Stamped. Fling it in.'); }; return b; }));
    $('brc-form').textContent = `FORM 41-L. Sock: ${held === null ? '____' : LOOKS[held][1]}. Owner: ${stamped === null ? '____' : DISTRICTS[stamped].name}.`; $('brc-fling').disabled = held === null || stamped === null; $('brc-says').textContent = text; $('brc-again').hidden = lost.length > 0;
  };
  const eat = text => { order = shuffle(); lost = order.filter(i => !hopping.has(i)); back = new Set(); held = stamped = null; show(text); };
  $('brc-fling').onclick = () => {
    if (held === null || stamped === null) return; const right = held === stamped, name = DISTRICTS[stamped].name, box = $('brc-box'); box.classList.remove('brc-gulp'); void box.getBoundingClientRect(); box.classList.add('brc-gulp');
    // A wrong stamp uses up the sock that district was waiting for, so every game can finish.
    if (right) { back.add(held); burp(5); } else { hopping.add(stamped); document.querySelectorAll('#districts button')[stamped]?.classList.add('brc-hop'); }
    lost = lost.filter(i => i !== (right ? held : stamped)); held = stamped = null;
    const text = right ? `BURP. ${name} has regrown its sock.` : `WRONG. ${name} hops on one foot forever.`; say(text); show(lost.length ? text : `${text} Form 41-L is complete. Belly: still ${BELLY}.`);
  };
  $('brc-again').onclick = () => eat(hopping.size === DISTRICTS.length ? 'There is nobody left with two feet.' : 'It ate them again.');
  $('brc-open').onclick = () => { if (!lost.length) eat('It ate all the left socks. Match each one to its twin.'); room.showModal(); };
  $('brc-leave').onclick = () => room.close();
  const check = () => { $('brc-label').textContent = breach(new Date()) ? 'SOCK BREACH! NOW!' : 'It ate the socks. Open it'; }; setInterval(check, 20000); check();
}
