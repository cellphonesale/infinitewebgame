import { letter, goo, office, DOOR, DOUG, GADGETS, MOTH, ANVIL, balloon, FURNITURE, LAG, BEAST } from './studios-art.js';
// --- the numbers and names, which need no page -------------------------------
export const salary = depth => 4096 / 8 ** depth;
export const nibName = depth => (depth === 0 ? 'Nib' : depth < 4 ? `${'Smaller '.repeat(depth)}Nib` : `Nib, ${depth} doors down`);
export const MOST = 12;
export const heightOf = n => (n >= MOST ? 'He can see his house.' : ['On the floor, where he belongs.', 'One centimetre. He has noticed.', 'Four centimetres. He has gone quiet.', 'The height of a sandwich. Too high.', 'He is reciting the alphabet.', 'He has forgiven his brother.', 'He asks what the floor is doing now.', 'He is writing a will. He owns one thing. It is him.', 'He has met a pigeon.', 'The pigeon is also worried.', 'He can hear weather.', 'One more would be unwise.'][n]);
export const STEPS = 8;
export const SONG = ['x...x...', '..x..x.x', 'x.x...x.', '....x..x'].map(r => [...r].map(c => c === 'x'));
export const LATE_MS = 6000;
const FIRST = ['Ottoline', 'Brisket', 'Pim', 'Wendeline', 'Gusto', 'Marrow', 'Fennimore', 'Twill', 'Oona', 'Crispin', 'Dot', 'Halibut', 'Junie', 'Vesper', 'Lumpkin', 'Zsa'], LAST = ['Thump', 'Vandersock', 'Quill', 'Overlunch', 'Pudding-Jones', 'Halfpenny', 'Murk', 'Splendid', 'of the Stairs', 'Wobbleton', 'Ng-Trousers', 'Bellweather', 'Pocket', 'Underhill-Overhill', 'Tuesday', 'Crumbworth', 'Spoon'];
const JOBS = ['held the ladder', 'let go of the ladder', 'drew the left half of things', 'said no to the second horse', 'moved the sun', 'apologised to the sun', 'counted the doors', 'lost count', 'played the wind', 'made lunch', 'was lunch', 'stood in for the floor', 'taught the curtains to act', 'found the sock', 'hid the sock', 'kept saying “bigger”', 'is still in the cupboard', 'did the other seven fingers', 'translated the humming'];
// The same number is always the same person, so the credits could be read twice by somebody with the time.
export const credit = n => `${FIRST[(n * 7 + (n >> 4)) % FIRST.length]} ${LAST[(n * 5 + 3) % LAST.length]} ${JOBS[(n * 11 + 2) % JOBS.length]}`;
export const share = (gone, all) => gone / all;

// --- the page ------------------------------------------------------------------
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Tells a floor when somebody is looking at it, so nothing runs on a floor nobody is on.
  const whenSeen = (el, f) => new IntersectionObserver(e => f(e.at(-1).isIntersecting && !document.hidden), { threshold: 0.25 }).observe(el);
  for (const h of document.querySelectorAll('[data-melt]')) { const text = h.textContent; h.innerHTML = `<span class="sr">${text}</span>${letter(text)}`; }
  document.querySelectorAll('.floor').forEach((f, i) => f.insertAdjacentHTML('afterbegin', goo(i + 3)));
  $('doug').innerHTML = DOUG; if (still) $('doug').firstElementChild.pauseAnimations();
  GADGETS.forEach((g, i) => { const s = document.createElement('span'); s.className = `gadget gadget-${i}`; s.innerHTML = g; $('lobby').append(s); });
  addEventListener('pointermove', e => { const x = (e.clientX / innerWidth - 0.5) * 9, y = (e.clientY / innerHeight - 0.5) * 9; for (const p of document.querySelectorAll('.pupils')) p.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }, { passive: true });

  // 1. The Smaller Office
  { const view = $('office-view'), art = $('office-art'); let depth = 0, busy = false;
    // The one point that does not move while you go through the door.
    const px = DOOR.x / (1 - DOOR.k), py = DOOR.y / (1 - DOOR.k); art.style.transformOrigin = `${px / 4}% ${py / 3}%`;
    const tell = () => { const s = salary(depth); $('office-says').textContent = `${nibName(depth)}. Paid ${s >= 1 ? s.toLocaleString('en') : s.toPrecision(2)} crumb${s === 1 ? '' : 's'} a year.`; $('office-out').disabled = depth === 0; };
    const draw = () => { art.innerHTML = office(depth, 4); tell(); };
    const move = way => {
      if (busy || (way < 0 && !depth)) return; if (still) { depth += way; return draw(); } busy = true; if (way < 0) { depth--; draw(); }
      const big = `scale(${1 / DOOR.k})`, a = art.animate(way > 0 ? [{ transform: 'none' }, { transform: big }] : [{ transform: big }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.6,0,.3,1)' });
      a.onfinish = a.oncancel = () => { if (way > 0) { depth++; draw(); } busy = false; };
    };
    $('office-in').onclick = () => move(1); view.onclick = () => move(1); $('office-out').onclick = () => move(-1); draw(); }

  // 2. The moth
  { const bio = $('bio'), moth = $('moth'), words = bio.textContent.trim().split(/\s+/); bio.innerHTML = words.map(w => `<span>${w}</span>`).join(' '); moth.innerHTML = MOTH; const spans = [...bio.children]; let left = spans.slice(), timer = null, lamp = false;
    const to = el => { const a = el.getBoundingClientRect(), b = $('press').getBoundingClientRect(); moth.style.transform = `translate(${a.left - b.left + a.width / 2 - 44}px, ${a.top - b.top - 34}px)`; };
    const eat = () => { if (lamp) return; if (!left.length) { $('moth-says').textContent = 'She is full. She says the piece was fair but dry.'; return; } const w = left.splice(Math.floor(Math.random() * left.length), 1)[0]; to(w); setTimeout(() => { if (!lamp) w.classList.add('eaten'); }, still ? 0 : 420); $('moth-says').textContent = `Words left: ${left.length}.`; };
    whenSeen($('press'), on => { clearInterval(timer); timer = on ? setInterval(eat, 1100) : null; });
    $('lamp').onclick = () => { lamp = !lamp; $('press').classList.toggle('lit', lamp); $('lamp').setAttribute('aria-pressed', lamp); $('lamp').textContent = lamp ? 'Turn the lamp off' : 'Turn on a lamp'; if (lamp) { to($('bulb')); left = spans.slice(); spans.forEach((s, i) => setTimeout(() => { if (lamp) s.classList.remove('eaten'); }, still ? 0 : i * 22)); $('moth-says').textContent = 'She has seen the lamp. The words are coming back.'; } else $('moth-says').textContent = 'She remembers that she was eating.'; }; }

  // 3. The anvil
  { const sky = $('stunt'), him = $('plonk'); let n = 0, away = false; him.innerHTML = `<svg class="bunch" viewBox="0 0 120 150" aria-hidden="true"></svg>${ANVIL}`; const bunch = him.firstElementChild;
    const show = () => { bunch.innerHTML = Array.from({ length: n }, (_, i) => balloon(i)).join(''); him.style.setProperty('--up', n / MOST); him.classList.toggle('scared', n > 1); $('plonk-says').textContent = heightOf(n); $('untie').disabled = n === 0 || away; $('tie').disabled = away; };
    const drop = () => { n = 0; him.classList.remove('gone'); him.classList.add('falling'); show(); $('plonk-says').textContent = 'PLONK. He would like to go again.'; setTimeout(() => { him.classList.remove('falling'); away = false; $('tie').disabled = false; if (!still) sky.animate([{ transform: 'none' }, { transform: 'translateY(14px) rotate(-.6deg)' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], 380); }, still ? 0 : 450); };
    $('tie').onclick = () => { if (away) return; n++; if (n < MOST) return show(); away = true; show(); him.classList.add('gone'); setTimeout(drop, still ? 1200 : 2600); };
    $('untie').onclick = () => { if (!away && n) { n--; show(); } }; show(); }

  // 4. The furniture
  { const grid = $('score'), song = SONG.map(r => r.slice()), players = []; let at = 0, timer = null, sound = null;
    FURNITURE.forEach((f, r) => { const p = document.createElement('span'); p.className = 'player'; p.innerHTML = f.art; grid.append(p); players.push(p); for (let c = 0; c < STEPS; c++) { const b = document.createElement('button'); b.type = 'button'; b.dataset.step = c; b.style.setProperty('--h', r * 70 + 320); b.setAttribute('aria-label', `${f.name}, beat ${c + 1}`); b.setAttribute('aria-pressed', song[r][c]); b.onclick = () => { song[r][c] = !song[r][c]; b.setAttribute('aria-pressed', song[r][c]); if (song[r][c]) hit(r); }; grid.append(b); } });
    const NOTES = [[98, 98, 131, 98, 117, 98, 147, 131], [392, 440, 523, 440, 392, 587, 523, 440], [1175, 1047, 880, 1319, 1175, 1047, 880, 784]];
    const voice = (r, c) => {
      if (!sound) return; const t = sound.currentTime, g = sound.createGain(); g.connect(sound.destination); g.gain.setValueAtTime(r === 0 ? 0.22 : 0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + [0.4, 0.22, 0.7, 0.12][r]);
      if (r === 3) { const b = sound.createBuffer(1, 4000, sound.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = sound.createBufferSource(); s.buffer = b; s.connect(g); s.start(t); } else { const o = sound.createOscillator(); o.type = ['triangle', 'square', 'sine'][r]; o.frequency.value = NOTES[r][c]; o.connect(g); o.start(t); o.stop(t + 0.8); }
    };
    function hit(r, c = 0) { voice(r, c); if (!still) players[r].animate([{ transform: 'none' }, { transform: `translateY(-12px) rotate(${r % 2 ? 7 : -7}deg)` }, { transform: 'none' }], 200); }
    const beat = () => { grid.querySelectorAll('.now').forEach(b => b.classList.remove('now')); grid.querySelectorAll(`[data-step="${at}"]`).forEach(b => b.classList.add('now')); song.forEach((row, r) => { if (row[at]) hit(r, at); }); at = (at + 1) % STEPS; };
    const stop = () => { clearInterval(timer); timer = null; $('play').textContent = 'Play the furniture'; $('play').setAttribute('aria-pressed', false); };
    $('play').onclick = () => { if (timer) return stop(); try { sound ??= new AudioContext(); sound.resume(); } catch {} at = 0; beat(); timer = setInterval(beat, 210); $('play').textContent = 'Hush'; $('play').setAttribute('aria-pressed', true); };
    whenSeen(grid, on => { if (!on) stop(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); }

  // 5. The intern. What you do here is remembered for six seconds, by him, and then by nobody.
  { const desk = $('desk'), lag = $('lag'); lag.innerHTML = LAG; let last = 0, stamps = 0;
    const where = e => { const r = desk.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
    const stamp = (x, y, his) => { const s = document.createElement('i'); s.className = his ? 'stamp his' : 'stamp'; s.textContent = his ? 'ALSO ME' : 'ME'; s.style.left = `${x}%`; s.style.top = `${y}%`; desk.append(s); setTimeout(() => s.remove(), 14000); if (his) { lag.classList.remove('thump'); void lag.offsetWidth; lag.classList.add('thump'); $('lag-says').textContent = ++stamps === 1 ? 'He did it too. He thinks it was his idea.' : `He has copied you ${stamps} times.`; } };
    const later = f => setTimeout(f, LATE_MS), go = (x, y) => { lag.style.left = `${x}%`; lag.style.top = `${y}%`; };
    desk.addEventListener('pointermove', e => { if (e.timeStamp - last < 50) return; last = e.timeStamp; const [x, y] = where(e); later(() => go(x, y)); }, { passive: true });
    const act = (x, y) => { stamp(x, y, false); later(() => { go(x, y); stamp(x, y, true); }); if (!stamps) $('lag-says').textContent = 'Wait for him.'; };
    desk.addEventListener('click', e => act(...where(e))); $('do-it').onclick = () => act(15 + Math.random() * 70, 20 + Math.random() * 60); }

  // 6. The mural. Sideways strokes peel; up and down still scrolls the page on a phone.
  { const wall = $('wall'), paint = $('paint'), c = paint.getContext('2d'), COLS = 24, ROWS = 14, gone = new Set(); let down = null, awake = false; $('beast').innerHTML = BEAST;
    const coat = () => { paint.width = wall.clientWidth; paint.height = wall.clientHeight; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#9be7ff'; c.fillRect(0, 0, paint.width, paint.height); c.fillStyle = '#b8ffe9'; for (let y = 0; y < paint.height; y += 56) for (let x = (y / 56 % 2) * 40; x < paint.width; x += 80) { c.beginPath(); c.arc(x, y + 20, 14, 0, 7); c.fill(); } gone.clear(); awake = false; wall.classList.remove('awake'); $('wall-says').textContent = 'Nice wallpaper. It is breathing.'; };
    const peel = (x, y, from) => { const r = Math.max(26, paint.width / 16); c.globalCompositeOperation = 'destination-out'; c.lineWidth = r * 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(...(from ?? [x, y])); c.lineTo(x + 0.1, y); c.stroke(); for (let i = 0; i < COLS * ROWS; i++) { const cx = (i % COLS + 0.5) / COLS * paint.width, cy = (Math.floor(i / COLS) + 0.5) / ROWS * paint.height; if (Math.hypot(cx - x, cy - y) < r) gone.add(i); }
      const p = share(gone.size, COLS * ROWS); if (!awake && p > 0.5) { awake = true; wall.classList.add('awake'); $('wall-says').textContent = 'That was Undercoat. He was asleep. He thinks you have a kind face.'; } else if (!awake) $('wall-says').textContent = p > 0.25 ? 'That is not plaster.' : 'Something is under here.'; };
    const at = e => { const r = paint.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * paint.width, (e.clientY - r.top) / r.height * paint.height]; };
    paint.addEventListener('pointerdown', e => { down = at(e); peel(...down); }); paint.addEventListener('pointermove', e => { if (!down || !e.buttons) return; const p = at(e); peel(...p, down); down = p; }); for (const end of ['pointerup', 'pointercancel', 'pointerleave']) paint.addEventListener(end, () => { down = null; });
    $('peel').onclick = () => { for (let i = 0; i < 4; i++) peel(Math.random() * paint.width, Math.random() * paint.height); }; $('repaint').onclick = coat; coat(); let w = paint.width; addEventListener('resize', () => { if (wall.clientWidth !== w) { w = wall.clientWidth; coat(); } }); }

  // 7. The credits. There is no last one.
  { const box = $('credits'), list = $('names'); let n = 0; const more = (k = 20) => { for (let i = 0; i < k; i++) { const li = document.createElement('li'); li.textContent = credit(n++); list.append(li); } $('credits-says').textContent = `${n.toLocaleString('en')} so far. We are not nearly done.`; };
    more(); box.addEventListener('scroll', () => { if (box.scrollTop + box.clientHeight > box.scrollHeight - 120) more(); }, { passive: true }); $('who-else').onclick = () => { more(); box.scrollTo({ top: box.scrollHeight - box.clientHeight - 160, behavior: still ? 'auto' : 'smooth' }); }; }
  document.documentElement.dataset.open = '1';
}
