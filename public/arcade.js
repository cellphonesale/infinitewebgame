import { h } from './purse.js';
// The Arcade: Flappy Turd, Minecrap, the Burp Machine and The Keynote.
export const SKY = { w: 320, h: 440, x: 80, r: 14, gap: 146, every: 190, pipe: 54 };
export const newFlap = () => ({ y: 200, v: 0, pipes: [{ x: 420, gap: 200 }], score: 0, dead: false });
export function flapStep(s, dt, rnd = Math.random) {
  if (s.dead) return s;
  s.v += 1250 * dt; s.y += s.v * dt;
  for (const p of s.pipes) {
    p.x -= (125 + Math.min(60, s.score * 2)) * dt;
    if (!p.past && p.x + SKY.pipe < SKY.x - SKY.r) { p.past = true; s.score++; }
    if (p.x < SKY.x + SKY.r && p.x + SKY.pipe > SKY.x - SKY.r && Math.abs(s.y - p.gap) > SKY.gap / 2 - SKY.r) s.dead = true;
  }
  if (s.pipes.at(-1).x < SKY.w - SKY.every + 60) s.pipes.push({ x: s.pipes.at(-1).x + SKY.every, gap: Math.max(100, Math.min(SKY.h - 120, s.pipes.at(-1).gap + (rnd() - 0.5) * 220)) });
  if (s.pipes[0].x < -80) s.pipes.shift();
  if (s.y > SKY.h - 20 - SKY.r || s.y < -40) s.dead = true;
  return s;
}
export const flap = s => { s.v = -365; };

export const BLOCKS = { air: ['', 0], dirt: ['🟫', 1], poop: ['💩', 1], stone: ['🪨', 2], corn: ['🌽', 1], sock: ['🧦', 2], gas: ['💨', 1], throne: ['🚽', 1] };
export const MINE_W = 9, MINE_H = 9;
export function newWorld(rnd = Math.random) {
  return Array.from({ length: MINE_W * MINE_H }, (_, i) => {
    const deep = Math.floor(i / MINE_W);
    if (deep < 2) return { t: 'air', hp: 0 };
    const u = rnd(), t = deep === 2 ? 'dirt' : u < 0.26 ? 'poop' : u < 0.34 ? 'corn' : u < 0.40 ? 'gas' : u < 0.40 + deep * 0.012 ? 'sock' : u < 0.45 + deep * 0.045 ? 'stone' : 'dirt';
    return { t, hp: BLOCKS[t][1] };
  });
}
// Returns what was collected. Gas takes its neighbours with it, and sets off other gas.
export function mine(world, i) {
  const b = world[i], got = {};
  if (b.t === 'air') return got;
  if (--b.hp > 0) return got;
  const queue = [i], seen = new Set(queue);
  while (queue.length) {
    const c = queue.shift(), t = world[c].t;
    world[c] = { t: 'air', hp: 0 };
    if (t === 'air') continue;
    got[t] = (got[t] || 0) + 1;
    if (t !== 'gas') continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = c % MINE_W + dx, y = Math.floor(c / MINE_W) + dy, n = y * MINE_W + x;
      if (x >= 0 && x < MINE_W && y >= 0 && y < MINE_H && !seen.has(n)) { seen.add(n); queue.push(n); }
    }
  }
  return got;
}
export const burpWord = n => `B${'U'.repeat(Math.min(26, n * 2))}${'R'.repeat(Math.min(12, n))}P`;
const SLIDES = [
  ['The Button.', 'It does one thing. We removed the thing.'], ['A chair, without the chair.', 'People said, where do I sit? We said, exactly.'],
  ['Soup Pro.', 'It is the same soup. It is thinner.'], ['The Door.', 'Opens both ways. Sold separately.'], ['One sock.', 'You told us you lose the other one. So we lost it for you.'],
  ['Poop, in space grey.', 'We think you are going to step in it.'], ['The crumb.', 'Years of engineering. It was on the floor.'], ['A smaller keynote.', 'You are in it. It has started.'],
  ['The Hole.', 'The most advanced nothing we have ever made.'], ['Burp 2.', 'Twice the burp. Half the lunch.'], ['Ham Air.', 'So light it has left.'], ['The same thing again.', 'But now I am saying it slowly.'],
];
const CRUMBS = '<svg viewBox="0 0 120 130" aria-hidden="true"><g stroke="#2a1f3d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="#1b1b22" stroke="#555" d="M22 130q0-46 38-46t38 46z"/><path fill="#1b1b22" stroke="#555" d="M42 92V78h36v14z"/><path fill="#d99a52" d="M30 52q-6-22 14-32 10-12 28-5 22 4 22 26 6 18-10 30-18 14-38 7-16-6-16-26z"/><path d="M40 30l4 3M78 24l-3 5M84 62l-5-1M50 72l3-4" stroke="#a86a2c"/><circle cx="49" cy="46" r="10" fill="#fff6e6"/><circle cx="74" cy="46" r="10" fill="#fff6e6"/><path fill="none" d="M59 46h5"/><circle cx="50" cy="47" r="2.500" fill="#2a1f3d"/><circle cx="73" cy="47" r="2.500" fill="#2a1f3d"/><path fill="none" d="M54 64q8 5 16 0"/><path stroke="#1b1b22" stroke-width="9" d="M92 108l16-34"/></g></svg>'.replaceAll('2.500', '2.5');
const btn = (text, onclick) => h('button', { type: 'button', className: 'plain', textContent: text, onclick });

export const arcadeGames = ({ store, burpTotal }) => [
  { id: 'flappy', icon: '💩', name: 'Flappy Turd', about: 'Tap, click or press space to flap. Mind the rolls. Every roll you pass pays one sock.', build(el, ctx) {
    const canvas = h('canvas', { width: SKY.w, height: SKY.h, className: 'flappy', tabIndex: 0, ariaLabel: 'Flappy Turd. Press space to flap.' }), pen = canvas.getContext('2d'), score = h('p', { className: 'play-big' });
    let s = newFlap(), on = false, last = performance.now(), ended = 0, best = Math.max(0, Number(store.get('flappy')) || 0);
    const draw = () => {
      pen.fillStyle = '#8fd0ee'; pen.fillRect(0, 0, SKY.w, SKY.h);
      pen.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { pen.beginPath(); pen.ellipse((i * 110 + 400 - (performance.now() / 60) % 440) % 440 - 50, 60 + i * 47, 34, 13, 0, 0, 7); pen.fill(); }
      pen.lineWidth = 3; pen.strokeStyle = '#2a1f3d';
      for (const p of s.pipes) for (const [y, hh] of [[-10, p.gap - SKY.gap / 2 + 10], [p.gap + SKY.gap / 2, SKY.h]]) {
        pen.fillStyle = '#fffdf6'; pen.fillRect(p.x, y, SKY.pipe, hh); pen.strokeRect(p.x, y, SKY.pipe, hh);
        const lip = y < 0 ? y + hh - 16 : y; pen.fillStyle = '#c9a06c'; pen.fillRect(p.x - 5, lip, SKY.pipe + 10, 16); pen.strokeRect(p.x - 5, lip, SKY.pipe + 10, 16);
      }
      pen.fillStyle = '#7a4a26'; pen.fillRect(0, SKY.h - 20, SKY.w, 20);
      pen.save(); pen.translate(SKY.x, s.y); pen.rotate(Math.max(-0.5, Math.min(1.3, s.v / 500)));
      pen.fillStyle = '#8f5a2c'; for (const [x, y, rx, ry] of [[0, 9, 18, 8], [0, 0, 13, 7], [1, -8, 8, 6], [4, -14, 3, 4]]) { pen.beginPath(); pen.ellipse(x, y, rx, ry, 0, 0, 7); pen.fill(); pen.stroke(); }
      pen.fillStyle = '#fff'; pen.beginPath(); pen.ellipse(-16, 0, 11, s.v < 0 ? 4 : 9, 0.4, 0, 7); pen.fill(); pen.stroke();
      for (const x of [3, 11]) { pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(x, 0, 4, 0, 7); pen.fill(); pen.stroke(); pen.fillStyle = '#2a1f3d'; pen.beginPath(); pen.arc(x + 1, 0, 1.5, 0, 7); pen.fill(); }
      pen.restore();
      score.textContent = `${s.score}  (best ${best})`;
    };
    const tick = () => {
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (on && !document.hidden) {
        for (let t = dt; t > 0 && !s.dead; t -= 1 / 120) flapStep(s, Math.min(t, 1 / 120));
        if (s.dead) {
          on = false; ended = now;
          if (s.score) ctx.purse.add(s.score);
          if (s.score > best) { best = s.score; store.set('flappy', best); }
          ctx.burp(2); for (let i = 0; i < 6; i++) ctx.poop(Math.random() * innerWidth, 60);
          ctx.msg(`Splat. ${s.score} ${s.score === 1 ? 'roll' : 'rolls'}, ${s.score} ${s.score === 1 ? 'sock' : 'socks'}. Tap to go again.`);
        }
      }
      draw();
    };
    const go = () => { if (!on) { if (performance.now() - ended < 500) return; s = newFlap(); on = true; last = performance.now(); ctx.msg('Flap.'); } flap(s); };
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); canvas.focus({ preventScroll: true }); go(); });
    canvas.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) go(); } });
    const t = setInterval(tick, 16);
    el.append(score, canvas); draw();
    return () => clearInterval(t);
  } },
  { id: 'minecrap', icon: '⛏️', name: 'Minecrap', about: 'Dig. Socks are treasure. 💨 explodes. Build a throne from 10 poop and 2 stone.', build(el, ctx) {
    let world = newWorld(), placing = false; const bag = { dirt: 0, poop: 0, stone: 0, corn: 0 };
    const grid = h('div', { className: 'mine' }), pack = h('p'), mode = btn('', () => { placing = !placing; draw(); });
    const craft = btn('Craft throne', () => { bag.poop -= 10; bag.stone -= 2; const at = world.findIndex((b, i) => b.t === 'air' && i >= MINE_W); if (at >= 0) world[at] = { t: 'throne', hp: 1 }; ctx.purse.add(20); ctx.burp(3); ctx.msg('THE THRONE. Twenty socks. You may sit.'); draw(); });
    const cells = world.map((_, i) => { const b = h('button', { type: 'button' }); b.onclick = () => use(i); grid.append(b); return b; });
    const use = i => {
      if (placing) {
        if (world[i].t !== 'air') return ctx.msg('There is already something there.');
        const t = ['poop', 'dirt', 'stone', 'corn'].find(k => bag[k]); if (!t) return ctx.msg('Your bag is empty.');
        bag[t]--; world[i] = { t, hp: BLOCKS[t][1] }; return draw();
      }
      const got = mine(world, i);
      for (const k in got) if (k in bag) bag[k] += got[k];
      if (got.sock) { ctx.purse.add(got.sock * 5); ctx.msg(`Treasure. ${got.sock * 5} socks.`); }
      if (got.gas) { ctx.burp(1 + got.gas); ctx.msg('It was gas. It was always gas.'); ctx.poop(Math.random() * innerWidth, 60); }
      if (got.throne) ctx.msg('You have destroyed the throne. History will be unkind.');
      draw();
    };
    const draw = () => {
      cells.forEach((b, i) => { const { t, hp } = world[i]; b.textContent = BLOCKS[t][0]; b.className = `block ${t}${hp && hp < BLOCKS[t][1] ? ' cracked' : ''}`; b.ariaLabel = `${t}, row ${Math.floor(i / MINE_W) + 1}, column ${i % MINE_W + 1}`; });
      pack.textContent = `💩 ${bag.poop}  🟫 ${bag.dirt}  🪨 ${bag.stone}  🌽 ${bag.corn}`;
      mode.textContent = placing ? 'Now placing. Switch to digging' : 'Now digging. Switch to placing';
      craft.disabled = bag.poop < 10 || bag.stone < 2;
    };
    el.append(pack, grid, h('div', { className: 'play-row' }, mode, craft, btn('New world', () => { world = newWorld(); ctx.msg('A new world. It smells the same.'); draw(); }))); draw();
  } },
  { id: 'burp', icon: '😮‍💨', name: 'The Burp Machine', about: 'Burp. Then more.', build(el, ctx) {
    let n = 0; const word = h('p', { className: 'burp-word', textContent: 'burp' }), tally = h('p');
    const count = () => { tally.textContent = `Lifetime burps: ${burpTotal()}`; };
    const more = btn('BURP', () => {
      n++; ctx.burp(n); ctx.poop(Math.random() * innerWidth, 60); count();
      word.textContent = burpWord(n); word.style.fontSize = `${Math.min(6, 1.4 + n * 0.3)}rem`;
      more.textContent = ['MORE', 'MORE.', 'MORE BURP', 'burp', 'MORE', 'AGAIN', 'BIGGER', 'more, burp'][n % 8];
      if (n >= 15) { n = 0; for (let i = 0; i < 20; i++) ctx.poop(Math.random() * innerWidth, 60); ctx.purse.add(5); ctx.msg('THE BIG ONE. The building has moved. Five socks fell out of the ceiling. LOL. XD.'); } else ctx.msg(n > 9 ? 'Something large is near.' : 'More.');
      el.classList.remove('rumble'); void el.offsetWidth; el.classList.add('rumble');
    });
    more.className = 'go'; count();
    el.append(word, more, tally);
  } },
  { id: 'keynote', icon: '🕴️', name: 'The Keynote', about: 'Steve Crumbs is on stage. He has one more thing.', build(el, ctx) {
    let n = 0; const pic = h('div', { className: 'crumbs' }), title = h('h3'), line = h('p'), claps = h('p');
    pic.innerHTML = CRUMBS;
    const show = () => { [title.textContent, line.textContent] = SLIDES[n % SLIDES.length]; claps.textContent = n ? `One more things: ${n}. The audience has been here for ${n * 4} hours.` : 'The lights go down. Somebody claps too early.'; };
    el.append(h('div', { className: 'stage' }, title, line, pic), claps, h('div', { className: 'play-row' }, btn('One more thing', () => { n++; show(); if (n % 5 === 0) { ctx.burp(4); ctx.msg('He has burped. They are giving it a standing ovation.'); } else ctx.msg('There is one more thing.'); }))); show();
  } },
];
