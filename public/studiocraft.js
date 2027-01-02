import { chipOf, setupGames } from './games.js';
import { setupCraft } from './craft.js';
import { BASE } from './lexicon.js';
import { addGame, brew, commit, learn, load, mind, pack, readLore } from './lore.js';
import { shared } from './hooks.js';
import { openStore } from './store.js';
import { letter } from './studios-art.js';
// Crafting inside Infinity Studios. Same bag, same words and same games as the town, because it is the same building from the other side.
if (typeof document !== 'undefined' && document.getElementById('lobby')) {
  const store = openStore(), mk = (t, c, x) => { const e = document.createElement(t); e.className = c; if (x) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }; load(store.get('lore'));
  const live = mk('p', 'sr'); live.setAttribute('aria-live', 'polite'); document.body.append(live); const say = t => { live.textContent = t; }, none = () => {}, save = () => store.set('lore', pack(mind));
  // The grid stands on the news desk, however tall that is today.
  const desk = document.querySelector('.news'), root = document.documentElement.style, sit = () => root.setProperty('--bar', `${desk?.offsetHeight ?? 0}px`); root.setProperty('--strip', '0px'); sit(); if (desk) new ResizeObserver(sit).observe(desk);
  // What you earn in here is paid out the next time you are in the town.
  const owe = s => store.set('owed-craft', String(Math.min(86400, (Number(store.get('owed-craft')) || 0) + s))), company = { gift: owe, rush: ms => owe(ms / 1000), crumb: () => owe(1) };
  const tabs = { now: 'studio', show: id => { store.set('tab', id); setTimeout(() => { location.href = './'; }, 1600); } }; let games = null;
  const craft = setupCraft({ store, say, beep: none, burp: none, company, calm: () => false, tabs, square: null, pins: () => null, loud: () => false, play: w => games.open(w), page: 'studio' });
  const floor = mk('section', 'f-make'), list = mk('div', 'gm-list'), head = mk('h2', ''), line = mk('p', '', 'Every game on this floor was made a moment ago by somebody who has since left. Drag one into the crafting grid and it will be made into something else. So will anything else on this page.'), row = mk('div', 'row'), pitch = mk('button', '', 'Pitch a new game'), fact = mk('p', 'fact'); floor.id = 'f-make'; head.id = 't-make'; head.innerHTML = `<span class="sr">Development</span>${letter('Development')}`; floor.setAttribute('aria-labelledby', 't-make'); list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Games in development'); fact.setAttribute('aria-live', 'polite'); row.append(pitch); floor.append(head, line, list, row, fact); document.getElementById('f-desk').after(floor);
  const draw = () => list.replaceChildren(...[...mind.games].reverse().sort((a, b) => (b.at === 'studio') - (a.at === 'studio')).slice(0, 24).map(g => chipOf(g, w => games.open(w))));
  games = setupGames({ say, beep: none, burp: none, company, craft, calm: () => false, save, page: () => 'studio' });
  pitch.onclick = () => { const all = [...BASE.keys()], pick = () => all[Math.floor(Math.random() * all.length)], a = pick(), b = pick(), r = brew([a, b]); if (!r) return; commit(r); learn(r.c); addGame(r.c.w, 'studio'); save(); draw(); fact.textContent = `Somebody said “${a}, but ${b}” in a meeting, and it was finished by lunch.`; };
  addEventListener('lore', e => { const d = e.detail; if (d?.item.word) { if (d.isNew) addGame(d.item.word.w, 'studio'); } save(); draw(); }); shared('lore', raw => { Object.assign(mind, readLore(raw)); draw(); });
  if (!mind.games.length) for (const w of ['goose', 'invoice', 'moon']) addGame(w, 'studio'); draw();
}
