import { interrupting } from './bigshow.js';
// Update 1859. The town needs it. It always has.
export const UPDATE = 1859, AFTER = 151, TOWN = 12;
export const laters = n => Math.min(8, 2 ** n);
export const readTown = raw => { const n = Number(raw); return raw != null && Number.isInteger(n) && n > 0 && n <= TOWN ? n : 0; };
// The bar fills up while the time remaining also goes up.
export const remaining = (bar, done) => UPDATE + Math.round((bar * 100 + done) * 18.59);
export const song = n => (n >= TOWN ? 'The Final Warning Choir: “FINAL WARNING. FINAL WARNING. (In harmony.)”' : '“We love Steve Crumbs. We love Steve Crumbs.”');
const NECK = '<svg viewBox="0 0 24 36" aria-hidden="true"><path fill="#1b1b22" stroke="#777" stroke-width="1.5" d="M2 35q0-16 10-16t10 16zM8 20v-5h8v5z"/><circle cx="12" cy="9" r="7" fill="#d99a52" stroke="#2a1f3d" stroke-width="1.5"/><path fill="none" stroke="#2a1f3d" stroke-width="1.2" d="M7 9h10M9 12q3 2 6 0"/></svg>';
export function setupUpdate({ store, say, burp }) {
  const $ = id => document.getElementById(id), popup = $('update');
  let town = readTown(store.get('town')), asked = 0, seconds = 0, clear = 0, shown = false, timer;
  const show = () => {
    $('town-row').innerHTML = NECK.repeat(town); $('town-says').textContent = town ? song(town) : '';
    $('town-row').classList.toggle('choir', town >= TOWN);
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const later = () => { asked++; town = Math.min(TOWN, town + 1); store.set('town', town); show(); popup.close(); if (town === TOWN) burp(6); say(`A black turtleneck has moved into town. ${song(town)}`); };
  const open = () => {
    if (document.querySelector('dialog[open]')) return;
    shown = true; stop(); $('update-ask').hidden = false; $('update-bar').hidden = true; $('update-says').textContent = 'The town needs Update 1859. It always has.';
    $('laters').replaceChildren(...Array.from({ length: laters(asked) }, () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grey'; b.textContent = 'Remind Me Later'; b.onclick = later; return b; }));
    popup.showModal();
  };
  $('install').onclick = () => {
    let bar = 0, done = 0; $('update-ask').hidden = true; $('update-bar').hidden = false; $('update-says').textContent = 'Installing. Please do not turn off the town.';
    const draw = () => { $('bar-fill').style.width = `${done}%`; $('bar-left').textContent = `${remaining(bar, done).toLocaleString('en')} minutes remaining`; };
    draw(); stop();
    timer = setInterval(() => {
      if (!popup.open) return stop();
      done = Math.min(100, done + 2); draw(); if (done < 100) return;
      if (bar === 0) { bar = 1; done = 0; $('update-says').textContent = 'One more thing:'; say('One more thing: a second progress bar.'); draw(); return; }
      stop(); $('update-says').textContent = 'Update 1859 is installed. Nothing has changed. Update 1859 is now available.'; $('bar-left').textContent = ''; burp(4); say($('update-says').textContent);
    }, 160);
  };
  $('update-close').onclick = () => { stop(); popup.close(); }; popup.addEventListener('close', () => { if (!popup.open) stop(); });
  $('update-open').onclick = open;
  setInterval(() => {
    if (shown || document.hidden) return;
    clear = document.querySelector('dialog[open]') ? 0 : clear + 1;   // never straight after another room, least of all the quiet one
    if (++seconds >= AFTER && clear >= 10 && !document.body.classList.contains('sedated') && !interrupting() && store.get('update-day') !== new Date().toDateString()) { store.set('update-day', new Date().toDateString()); open(); }   // once a day, by itself. The chip opens it as often as you like.
  }, 1000);
  $('update-chip').hidden = false; show();
}
