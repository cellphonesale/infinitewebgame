// The News At Again, with Mort Gleam. The page is the pinball table: scrolling moves the furniture, and the furniture hits the ball.
export const GRAVITY = 1500, BOUNCE = 0.72, KICK = 720, TOP_SPEED = 1700;
export const step = (b, dt, g = GRAVITY) => ({ ...b, vy: b.vy + g * dt, x: b.x + b.vx * dt, y: b.y + (b.vy + g * dt) * dt });
const cap = b => { const v = Math.hypot(b.vx, b.vy); return v > TOP_SPEED ? { ...b, vx: b.vx / v * TOP_SPEED, vy: b.vy / v * TOP_SPEED } : b; };
// Where a ball ends up after touching a round or a square thing, or null if it is not touching. It always leaves faster than it came.
export function smack(b, t) {
  const px = t.round ? t.x + t.w / 2 : Math.max(t.x, Math.min(b.x, t.x + t.w)), py = t.round ? t.y + t.h / 2 : Math.max(t.y, Math.min(b.y, t.y + t.h)), reach = b.r + (t.round ? t.w / 2 : 0);
  let dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d >= reach) return null;
  if (d < 0.001) { const out = [[b.x - t.x, -1, 0], [t.x + t.w - b.x, 1, 0], [b.y - t.y, 0, -1], [t.y + t.h - b.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; [dx, dy] = [out[1], out[2]]; d = 1; const far = out[0] + b.r; return cap({ ...b, x: b.x + dx * far, y: b.y + dy * far, vx: dx * KICK || b.vx, vy: dy * KICK || b.vy }); }
  const nx = dx / d, ny = dy / d, into = b.vx * nx + b.vy * ny, push = Math.max(KICK, -into * BOUNCE);
  return cap({ ...b, x: px + nx * reach, y: py + ny * reach, vx: b.vx - into * nx + nx * push, vy: b.vy - into * ny + ny * push });
}
export function walls(b, w, h) {
  let { x, y, vx, vy } = b; if (x < b.r) { x = b.r; vx = Math.abs(vx) * BOUNCE; } else if (x > w - b.r) { x = w - b.r; vx = -Math.abs(vx) * BOUNCE; }
  if (y < b.r) { y = b.r; vy = Math.abs(vy) * BOUNCE; } else if (y > h - b.r) { y = h - b.r; vy = -Math.abs(vy) * 0.5; vx *= 0.9; }
  return { ...b, x, y, vx, vy };
}
export const resting = (b, h) => b.y >= h - b.r - 1.5 && Math.abs(b.vy) < 60 && Math.abs(b.vx) < 30;
// How hard a scroll throws the ball. A long swipe is harder than a nudge, up to a point.
export const launch = scrolled => (Math.abs(scrolled) < 4 ? 0 : Math.min(1500, 620 + Math.abs(scrolled) * 9));
// Big news, one after another, so no two hits in a row do the same thing.
export const BIG = [
  ['jump', 'Title leaps. Witnesses call it “short”.'], ['sky', 'The sky has changed colour. It won’t say why.'], ['tooth', 'I have grown a tooth. More on my tooth at ten.'], ['rain', 'Light kettles expected. Take a hat.'], ['lean', 'Page leans. Nobody asked it to.'],
  ['multi', 'There are now three of it.'], ['doug', 'Doug’s heads nearly met. Doug is resting.'], ['flip', 'Headline goes in upside down. Crew at lunch.'], ['dark', 'The lights are out. I can still see my teeth.'],
];
// What he says when a floor comes into view, and when the ball goes through it. The id is the button the ball leans on.
export const FLOORS = {
  'f-lift': ['lift-any', 'Live from the lift. It has nine opinions.', 'Lift struck. It has gone somewhere else.'], 'f-desk': ['bill', 'The front desk would like a word. And a fee.', 'Ball billed. Ball has no pockets.'],
  'f-office': ['office-in', 'Nib’s office shrinks again. Nib unavailable.', 'Door smacked. We are further in now.'], 'f-press': ['lamp', 'A moth has our script. I am making this up.', 'Lamp hit. Moth thrilled.'],
  'f-stunt': ['tie', 'Anvil in the air. Anvil not happy.', 'The ball has tied on a balloon. Nobody saw how.'], 'f-music': ['', 'A wardrobe has found the beat.', 'Ball joins band. Band divided.'],
  'f-post': ['post-now', 'You have mail. It knows you’re here.', 'Post room shaken. Something fell out.'], 'f-intern': ['do-it', 'Intern six seconds behind. So is this report.', 'Stamped by a ball. The intern took notes.'],
  'f-mural': ['peel', 'The wallpaper is breathing. Stay with us.', 'Wallpaper down. Something blinked.'], 'f-credits': ['who-else', 'The credits continue. So does my contract.', 'More names knocked loose.'], 'f-end': ['', 'That’s the news. It will happen again.', 'The ball would like to go in first.'],
};
const INK = 'stroke="#3a0f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
export const grin = teeth => { const n = Math.max(6, Math.min(26, teeth)), w = 84 / n; return Array.from({ length: n }, (_, i) => { const x = 28 + i * w, sag = Math.sin((i + 0.5) / n * Math.PI) * 13; return `<path d="M${x.toFixed(1)} ${(70 + sag * 0.55).toFixed(1)}h${w.toFixed(1)}v${(7 + sag * 0.75).toFixed(1)}h-${w.toFixed(1)}z"/>`; }).join(''); };
export const MORT = `<svg viewBox="0 0 140 130" aria-hidden="true"><g ${INK}><path fill="#3fd0c0" d="M12 130Q4 52 34 34q4-22 18-16 10-16 20-2 12-12 20 2 16-4 16 16 30 20 20 96z"/><path fill="none" stroke="#ffb347" d="M98 32q14-24 27-16"/><path fill="#ffb347" d="M120 8h14v18h-14z"/><circle cx="48" cy="46" r="15" fill="#fff"/><circle cx="92" cy="46" r="15" fill="#fff"/><path fill="#fff" d="M52 104h36l10 26H42z"/><path fill="#ff3ea5" d="M65 106h10l6 24H59z"/></g><g class="pupils" fill="#3a0f4a"><circle cx="50" cy="47" r="6"/><circle cx="90" cy="47" r="6"/></g><path fill="#3a0f4a" d="M22 66q48 14 96 0-6 36-48 36T22 66z"/><g class="grin" fill="#fff3a3" stroke="#3a0f4a" stroke-width="1.6"></g></svg>`;
const BALL = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21.5" fill="#ff3ea5" stroke="#3a0f4a" stroke-width="5"/><path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" d="M24 13v13M24 35v.1"/></svg>`;
const bumper = (i, face) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g ${INK}><circle cx="50" cy="50" r="46" fill="#3a0f4a"/><circle cx="50" cy="50" r="37" fill="hsl(${i * 79 % 360} 95% 66%)"/><circle cx="50" cy="50" r="25" fill="#fff"/></g><g fill="#3a0f4a"><circle cx="42" cy="46" r="4.5"/><circle cx="58" cy="46" r="4.5"/></g><path fill="none" stroke="#3a0f4a" stroke-width="4" stroke-linecap="round" d="${face}"/></svg>`;
const FACES = ['M40 58q10 8 20 0', 'M42 60h16', 'M40 62q10-9 20 0', 'M46 59a4 5 0 1 0 8 0 4 5 0 1 0-8 0'];
export const tally = { hits: 0 };

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, desk = $('news'), main = document.querySelector('main'), floors = [...document.querySelectorAll('.floor')], keyOf = f => Object.keys(FLOORS).find(k => f.classList.contains(k)), storyOf = f => FLOORS[keyOf(f)] ?? ['', f.dataset.news, f.dataset.hit];
  $('mort').innerHTML = MORT; let teeth = 9, sound = null, big = 0, parked = still; const mouth = $('mort').querySelector('.grin'); mouth.innerHTML = grin(teeth);
  let hush = 0; const news = (text, hold = 1800) => { if (hold < 1800 && performance.now() < hush) return; hush = performance.now() + hold; $('headline').textContent = text; $('mort').classList.remove('talk'); void $('mort').offsetWidth; $('mort').classList.add('talk'); };
  const ding = (f = 660) => { if (!sound) return; const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.08); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 0.4); };
  // Bumpers stand in the gap under the goo, where there is nothing to read.
  const post = (f, i) => { const s = document.createElement('span'); s.className = 'bumper'; s.style.setProperty('--at', `${[62, 30, 74, 46, 82, 54, 26, 70, 40, 78, 58][i % 11]}%`); s.innerHTML = bumper(i, FACES[i % 4]); s.onclick = () => strike(s); s.setAttribute('aria-hidden', 'true'); f.append(s); }; floors.forEach(post);
  const near = () => floors.find(f => { const r = f.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3; });
  const brief = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const DO = {
    jump: () => (near()?.querySelector('h2') ?? document.querySelector('h1')).querySelectorAll('.lt').forEach((l, i) => { if (!still) l.animate([{ translate: '0 0' }, { translate: '0 -14px', rotate: `${i % 2 ? 30 : -30}deg` }, { translate: '0 0' }], { duration: 620, delay: i * 45, easing: 'ease-out' }); }),
    sky: () => document.documentElement.style.setProperty('--sky', ['#ffc2e6', '#c9ff9b', '#d3c4ff', '#ffd98a', '#9be7ff'][big % 5]), tooth: () => { teeth += 3; mouth.innerHTML = grin(teeth); brief($('mort'), 'proud', 1400); },
    rain: () => { if (still) return; const g = [...document.querySelectorAll('.gadget svg')]; for (let i = 0; i < 12; i++) { const d = document.createElement('i'); d.className = 'drop'; d.append(g[i % g.length].cloneNode(true)); d.style.left = `${(i * 37 + 9) % 94}%`; d.style.animationDelay = `${i * 0.13}s`; $('weather').append(d); setTimeout(() => d.remove(), 4200); } },
    lean: () => { if (still) return; main.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`; brief(main, 'lean', 2600); }, multi: () => { if (!parked) for (let i = 0; i < 2; i++) add(true); }, doug: () => { const s = document.querySelector('.doug'); if (!still) { s.pauseAnimations(); s.setCurrentTime(s.getCurrentTime() + 4); setTimeout(() => s.unpauseAnimations(), 1500); } },
    flip: () => brief(near()?.querySelector('h2') ?? document.querySelector('h1'), 'flipped', 2600), dark: () => brief($('dark'), 'on', 2600),
  };
  // Floors nobody is looking at hold still, so a phone only moves what is on the screen.
  { const eye = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('away', !e.isIntersecting); }, { rootMargin: '120px' }); floors.forEach(f => eye.observe(f)); addEventListener('newfloor', e => eye.observe(e.detail)); }
  const wait = new Map();
  // The one place where a hit turns into something. Each thing needs a moment before it can be hit again.
  function strike(el, ms = 700) {
    const now = performance.now(); if ((wait.get(el) ?? 0) > now) return; wait.set(el, now + ms); tally.hits++; $('hits').textContent = tally.hits; brief(el, 'struck', 300);
    if (el.matches('.bumper, .gadget')) { const [what, text] = BIG[big++ % BIG.length]; ding(520 + big % 9 * 60); news(text); DO[what](); } else ding(330);
  }
  const lean = floor => { const [id, , text] = storyOf(floor); strike(floor, 2600); news(text); const b = id ? $(id) : [...floor.querySelectorAll('.score button, .den button')].sort(() => Math.random() - 0.5)[0]; if (b && !b.disabled) b.click(); };

  const balls = []; let things = [], lastY = scrollY, moved = 0, running = false, then = 0;
  function add(extra) { const el = document.createElement('div'); el.className = 'ball'; el.innerHTML = BALL; $('table').append(el); const r = innerWidth < 600 ? 15 : 22; el.style.width = `${r * 2}px`; const b = { el, extra, r, x: balls[0]?.x ?? innerWidth * 0.5, y: balls[0]?.y ?? innerHeight - 140, vx: (Math.random() - 0.5) * 900, vy: -700, turn: 0, dies: extra ? performance.now() + 9000 : Infinity }; balls.push(b); wake(); return b; }
  const ground = () => innerHeight - desk.offsetHeight;
  const survey = () => { things = [...document.querySelectorAll('.bumper, .gadget, .floor .row button')].map(el => { const r = el.getBoundingClientRect(); return { el, round: !el.matches('button'), x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }).filter(t => t.w); };
  function frame(t) {
    const dt = Math.min(0.032, (t - then) / 1000 || 0.016); then = t; const h = ground(); let busy = false;
    for (const b of balls.slice()) {
      const m = { r: b.r, x: b.x, y: b.y, vx: b.vx, vy: b.vy }; let n = walls(step(m, dt), innerWidth, h);
      for (const k of things) { const y = k.y - scrollY; if (y > innerHeight || y + k.h < 0) continue; const s = smack(n, { ...k, y }); if (s) { n = s; if (k.round) strike(k.el); else brief(k.el, 'struck', 200); } }
      n = walls(n, innerWidth, h); Object.assign(b, n); b.turn += n.vx * dt * 2.4; b.el.style.transform = `translate(${(n.x - n.r).toFixed(1)}px,${(n.y - n.r).toFixed(1)}px) rotate(${b.turn.toFixed(0)}deg)`;
      if (!resting(n, h)) busy = true; if (t > b.dies) { b.el.remove(); balls.splice(balls.indexOf(b), 1); }
    }
    // Flying through the picture on a floor sets that floor off.
    const b = balls[0]; if (b && Math.hypot(b.vx, b.vy) > 260) { const s = document.elementsFromPoint(b.x, b.y).find(e => e.matches?.('.stage, .press, .score, .credits, .inbox')); const f = s?.closest('.floor'); if (f && (wait.get(f) ?? 0) < t) lean(f); $('dark').style.setProperty('--x', `${b.x}px`); $('dark').style.setProperty('--y', `${b.y}px`); }
    if (busy || balls.length > 1) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (running || parked || document.hidden) return; running = true; then = performance.now(); survey(); requestAnimationFrame(frame); }
  const fire = v => { if (parked || !v) return; if (!balls.length) add(false); const b = balls[0]; if (resting(b, ground()) || b.y > ground() - 60) { b.vy = -v; b.vx += (Math.random() - 0.5) * 900; } wake(); };
  addEventListener('scroll', () => { moved += scrollY - lastY; lastY = scrollY; if (Math.abs(moved) > 30) { fire(launch(moved)); moved = 0; } }, { passive: true });
  addEventListener('resize', () => { survey(); wake(); }); setInterval(() => { if (running) survey(); }, 600);
  const park = on => { parked = on; $('park').setAttribute('aria-pressed', on); $('table').hidden = on; if (on) { while (balls.length) balls.pop().el.remove(); } else { add(false); } };
  $('park').onclick = () => { park(!parked); news(parked ? 'The ball has been parked. It is sulking.' : 'The ball is back. Mind your tea.'); };
  // With the ball parked, or with less motion, the button still makes the news. It just skips the flying.
  $('launch').onclick = () => { if (parked) { const all = [...document.querySelectorAll('.bumper')]; strike(all[big % all.length], 0); } else { if (!balls.length) add(false); balls[0].y = Math.min(balls[0].y, ground() - balls[0].r); balls[0].vy = -1350; balls[0].vx = (Math.random() - 0.5) * 1100; wake(); } };
  $('sound').onclick = () => { if (sound) { sound.close(); sound = null; } else { try { sound = new AudioContext(); } catch {} ding(); } $('sound').setAttribute('aria-pressed', !!sound); };

  { const eye = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) news(storyOf(e.target)[1], 900); }, { rootMargin: '-45% 0px -45% 0px' }); floors.forEach(f => eye.observe(f)); addEventListener('newfloor', e => { floors.push(e.detail); post(e.detail, floors.length); eye.observe(e.detail); }); }
  if (still) { $('table').hidden = true; $('park').hidden = true; } else setTimeout(() => { if (!parked && !balls.length) { const b = add(false); b.x = innerWidth * 0.7; b.y = 60; b.vy = 0; } }, 900);
}
