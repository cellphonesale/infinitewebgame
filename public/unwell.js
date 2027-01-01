import { scrolled } from './lefthand.js';
import { setupGut } from './gut.js';
import { GROUND } from './world.js';

// The page itself is not well. None of this touches the game: it only moves what you are looking at.
export const EPISODES = [
  { id: 'over', says: 'THE PAGE HAS TURNED OVER IN ITS SLEEP' },
  { id: 'behind', says: 'YOU ARE NOW BEHIND THE PAGE' },
  { id: 'melt', says: 'THE PAGE IS TOO WARM' },
  { id: 'tunnel', says: 'THE PAGE HAS REMEMBERED SOMETHING' },
  { id: 'parade', says: 'MANDATORY PARADE. PLEASE STAND.' },
  { id: 'watch', says: 'THE WALLPAPER WOULD LIKE A WORD' },
  { id: 'adrift', says: 'THE PAGE IS ON ITS LUNCH BREAK' },
  { id: 'jelly', says: 'THE PAGE HAS BEEN JELLY THE WHOLE TIME' },
  { id: 'cramp', says: 'THE PAGE HAS A CRAMP. IT WILL PASS. SO WILL YOU' },
  { id: 'rain', says: 'POOP RAIN. BRING A HAT. LOL. XD' },
  { id: 'flush', says: 'THE WEBSITE HAS BEEN FLUSHED', ms: 4600 },
];
export const EPISODE_MS = 8000, GAP_MS = 22000;

// Deals every episode once before any repeats, and never the same one twice running.
export function episodeDealer(rnd = Math.random) {
  let deck = [], last = null;
  return () => {
    if (!deck.length) {
      deck = [...EPISODES];
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      if (deck.at(-1) === last) deck.reverse();
    }
    return (last = deck.pop());
  };
}

const VERTEX = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const WALLPAPER = `precision highp float;
uniform vec2 size, eye; uniform float t, mood, watch, tunnel, depth; uniform vec3 poke[5];
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 paint(float k){
  k = fract(k) * 6.;
  vec3 c0 = vec3(.16,.42,.38), c1 = vec3(.42,.16,.50), c2 = vec3(.78,.27,.20), c3 = vec3(.86,.58,.10), c4 = vec3(.82,.33,.52), c5 = vec3(.13,.25,.56);
  vec3 c = mix(c0, c1, smoothstep(0., 1., k)); c = mix(c, c2, smoothstep(1., 2., k)); c = mix(c, c3, smoothstep(2., 3., k));
  c = mix(c, c4, smoothstep(3., 4., k)); c = mix(c, c5, smoothstep(4., 5., k)); return mix(c, c0, smoothstep(5., 6., k));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), d = p - eye;
  p -= d * .6 * exp(-dot(d, d) / 24000.);
  for (int i = 0; i < 5; i++) {
    vec2 q = p - poke[i].xy; float l = length(q) + .01, w = poke[i].z * 460.;
    p += q / l * sin((l - w) * .055) * 30. * exp(-abs(l - w) * .018) * exp(-poke[i].z * 1.3);
  }
  vec2 c = p - size * .5;
  p = mix(p, vec2(abs(atan(c.y, c.x)) * 285., 60000. / (length(c) + 60.) + t * 130.), tunnel);
  p.x += sin(p.y * .010 + t * .7) * (16. + 46. * mood) + sin(p.y * .027 - t * .5) * (5. + 14. * mood);
  p.y += sin(p.x * .008 - t * .45) * (14. + 44. * mood);
  // Intestines: winding tubes, lit from above, squeezing their contents along.
  float v = p.y + sin(p.x * .0085 + 1.3) * 62. + sin(p.x * .021 - t * .22) * 20. + sin(p.y * .012 + p.x * .004) * 34.;
  float lane = floor(v / 74.), across = (fract(v / 74.) - .5) * 2., way = mod(lane, 2.) * 2. - 1.;
  float push = p.x * way - t * (70. + 60. * mood);
  float fat = .80 + .15 * sin(push * .026 + lane * 2.1), a = across / fat;
  float high = sqrt(max(0., 1. - a * a)), ring = .5 + .5 * sin(p.x * .115 + lane + a * .9);
  vec3 flesh = mix(vec3(.95,.50,.52), vec3(.80,.33,.36), smoothstep(0., .35, depth));
  flesh = mix(flesh, vec3(.66,.42,.20), smoothstep(.3, .7, depth)); flesh = mix(flesh, vec3(.43,.26,.13), smoothstep(.7, 1., depth));
  flesh = mix(flesh, vec3(.50,.62,.16), (.12 + .35 * mood) * smoothstep(.15, .9, sin(p.x * .0042 + lane * 1.9 + t * .09)));
  vec3 col = flesh * (.34 + .74 * high) * (.84 + .16 * ring);
  float meal = smoothstep(.45, .95, sin(push * .0135 + lane * 1.7)) * smoothstep(.15, .75, high);
  col = mix(col, vec3(.33,.19,.09) * (.55 + .75 * high), meal * (.55 + .3 * depth));
  col += vec3(1., .86, .80) * .55 * (1. - smoothstep(.05, .17, abs(a + .46))) * smoothstep(.25, .85, ring) * step(abs(a), 1.);
  col = mix(vec3(.20, .07, .12), col, smoothstep(1.02, .93, abs(a)));
  vec2 g = p / vec2(168., 120.); g.x += .5 * mod(floor(g.y), 2.);
  vec2 id = floor(g), f = (fract(g) - .5) * vec2(168., 120.); float h = hash(id);
  float open = smoothstep(h - .06, h + .06, .10 + .45 * mood + watch) * (1. - smoothstep(.95, 1., sin(t * (.5 + h) + h * 50.)));
  float lid = 27. * open * (1. - f.x * f.x / 2300.);
  if (open > .04 && abs(f.y) < lid + 4.) {
    vec2 to = eye - (p - f); vec2 iris = f - to / (length(to) + 1.) * vec2(17., 9.);
    float r = length(iris); vec3 e = vec3(1., .965, .9);
    e = mix(paint(h + .3) * .9, e, smoothstep(14., 15.5, r)); e = mix(vec3(.12, .08, .18), e, smoothstep(6.5, 8., r));
    e = mix(vec3(1.), e, smoothstep(1.8, 3., length(iris - vec2(-4., -4.))));
    col = mix(vec3(.16, .12, .24), e, smoothstep(0., -2.5, abs(f.y) - lid));
  }
  gl_FragColor = vec4(col, 1.);
}`;

function makeWallpaper(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  // One program for each world, made the first time that world is visited.
  const made = {}, get = world => (world in made ? made[world] : (made[world] = makeGround(gl, canvas, GROUND[world] ?? WALLPAPER)));
  if (!get('guts')) return null;
  return s => (get(s.world) ?? made.guts)(s);
}
function makeGround(gl, canvas, ground) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, ground]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.warn('wallpaper:', gl.getShaderInfoLog(shader)); return null; }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['size', 'eye', 't', 'mood', 'watch', 'tunnel', 'depth', 'poke'].map(n => [n, gl.getUniformLocation(program, n)]));
  return s => {
    gl.useProgram(program);
    const w = innerWidth, h = innerHeight, detail = 0.75;
    if (canvas.width !== Math.round(w * detail) || canvas.height !== Math.round(h * detail)) { canvas.width = Math.round(w * detail); canvas.height = Math.round(h * detail); }
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The shader works in canvas pixels, so positions are scaled to match.
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform2f(at.eye, s.x * detail, s.y * detail);
    for (const k of ['t', 'mood', 'watch', 'tunnel', 'depth']) gl.uniform1f(at[k], s[k]);
    gl.uniform3fv(at.poke, s.pokes.flatMap(p => [p.x * detail, p.y * detail, Math.min(20, (s.now - p.born) / 1000)]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function setupUnwell({ store, say, pictures }) {
  const $ = id => document.getElementById(id), body = document.body, main = $('game');
  const canvas = $('wallpaper'), paint = makeWallpaper(canvas), deal = episodeDealer();
  if (!paint) canvas.remove();
  const calmByDefault = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sedated = (store.get('sedated') ?? (calmByDefault ? '1' : '0')) === '1';
  let current = null, started = 0, nextAt = performance.now() + 12000, had = 0, last = performance.now();
  const view = { x: innerWidth * 0.7, y: innerHeight * 0.3, t: 40, world: 'guts', mood: 0.12, watch: 0, tunnel: 0, depth: 0, now: 0, pokes: Array.from({ length: 5 }, () => ({ x: 0, y: 0, born: -1e5 })) };
  const aim = { x: view.x, y: view.y };
  const draw = () => { view.now = performance.now(); paint?.(view); };

  // --- things fall out of wherever you click
  let falling = 0;
  const drop = (x, y) => {
    for (let i = 0; i < 3 && falling < 30; i++) {
      const el = document.createElement('div'), side = (Math.random() - 0.5) * 320, up = 60 + Math.random() * 130, turn = (Math.random() - 0.5) * 900;
      el.className = 'debris';
      el.innerHTML = pictures[Math.floor(Math.random() * pictures.length)];
      el.style.left = `${x - 20}px`; el.style.top = `${y - 20}px`;
      body.append(el); falling++;
      el.animate([
        { transform: 'scale(.3)', easing: 'ease-out' },
        { transform: `translate(${side * 0.4}px, ${-up}px) rotate(${turn * 0.3}deg) scale(1)`, offset: 0.3, easing: 'ease-in' },
        { transform: `translate(${side}px, ${innerHeight - y + 80}px) rotate(${turn}deg)` },
      ], { duration: 1500 });
      setTimeout(() => { el.remove(); falling--; }, 1480);
    }
  };
  addEventListener('pointermove', e => { aim.x = e.clientX; aim.y = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => {
    aim.x = e.clientX; aim.y = e.clientY;
    if (sedated || e.target.closest?.('#quiet, #quiet-door')) return;
    view.pokes.shift(); view.pokes.push({ x: e.clientX, y: e.clientY, born: performance.now() });
    drop(e.clientX, e.clientY);
  }, { passive: true });

  // --- episodes
  const parade = () => {
    for (let i = 0; i < 22; i++) {
      const el = document.createElement('div'), top = i % 2;
      el.className = 'marcher';
      el.innerHTML = pictures[i % pictures.length];
      el.style[top ? 'top' : 'bottom'] = `${4 + (i % 3) * 10}px`;
      body.append(el);
      const from = -90 - Math.floor(i / 2) * 84, to = innerWidth + 90, x = top ? [to - from - 90, -90] : [from, to];
      const hop = Array.from({ length: 17 }, (_, k) => ({ transform: `translate(${x[0] + (x[1] - x[0]) * k / 16}px, ${k % 2 ? -14 : 0}px) rotate(${k % 2 ? 9 : -9}deg)${top ? ' scaleX(-1)' : ''}` }));
      el.animate(hop, { duration: EPISODE_MS - 300, fill: 'both' });
      setTimeout(() => el.remove(), EPISODE_MS - 300);
    }
  };
  let later = [];
  const stop = () => {
    later.forEach(clearTimeout); later = [];
    if (!current) return;
    body.classList.remove('episode', `episode-${current.id}`);
    $('bulletin').hidden = true; $('episode').disabled = false;
    current = null; nextAt = performance.now() + GAP_MS;
  };
  const length = () => current.ms ?? EPISODE_MS;
  const start = (episode = deal()) => {
    stop();
    current = episode; started = performance.now(); had++;
    // Turn around the middle of what is on screen, not the middle of the whole document.
    main.style.transformOrigin = `50% ${scrolled() + innerHeight / 2 - main.offsetTop}px`;
    body.classList.add('episode', `episode-${episode.id}`);
    $('bulletin').textContent = episode.says; $('bulletin').hidden = false; $('episode').disabled = true;
    say(episode.says);
    if (episode.id === 'parade') parade();
    if (episode.id === 'rain') for (let i = 0; i < 45; i++) later.push(setTimeout(() => { if (!document.getElementById('quiet').open) gut.deposit(Math.random() * innerWidth, 0); }, i * 150));
  };
  const gut = setupGut({ store, say, isSedated: () => sedated, flushPage: () => start(EPISODES.find(e => e.id === 'flush')) });
  const sedate = yes => {
    sedated = yes; store.set('sedated', yes ? '1' : '0');
    if (yes) { stop(); gut.hide(); document.querySelectorAll('.marcher, .debris').forEach(el => { el.style.display = 'none'; }); view.watch = view.tunnel = 0; }
    body.classList.toggle('sedated', yes);
    $('sedate').textContent = yes ? 'Wake the page' : 'Sedate the page';
    $('episode').hidden = yes;
    nextAt = performance.now() + 8000;
    draw();
  };
  $('sedate').onclick = () => sedate(!sedated);
  $('episode').onclick = e => start(EPISODES.find(x => x.id === e.currentTarget.dataset.next));

  const ease = (from, to, dt, speed) => from + (to - from) * Math.min(1, dt * speed);
  const live = () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (sedated || document.hidden) return;
    if (current && now - started > length()) stop();
    else if (!current && now > nextAt) { if (document.querySelector('dialog[open]')) nextAt = now + 3000; else start(); }
    view.t += dt; view.depth = ease(view.depth, gut.depth(), dt, 4);
    view.x = ease(view.x, aim.x, dt, 7); view.y = ease(view.y, aim.y, dt, 7);
    view.mood = ease(view.mood, Math.min(1, 0.12 + had * 0.07), dt, 0.5);   // it does not get better
    view.watch = ease(view.watch, current?.id === 'watch' ? 1.2 : 0, dt, 2);
    view.tunnel = ease(view.tunnel, current?.id === 'tunnel' || current?.id === 'flush' ? 1 : 0, dt, 3);
    if (!['tunnel', 'flush'].includes(current?.id) && view.tunnel < 0.03) view.tunnel = 0;       // no seam left behind
    draw();
  };
  (function frame() { live(); requestAnimationFrame(frame); })();
  setInterval(() => { if (current && performance.now() - started > length()) stop(); }, 250);
  addEventListener('resize', draw);
  sedate(sedated);
  nextAt = performance.now() + 12000;

  // The title arrives as a ransom note. The heading still reads as ordinary text.
  const title = text => {
    const h = $('title'), note = document.createElement('span');
    h.replaceChildren(Object.assign(document.createElement('span'), { className: 'sr', textContent: text }), note);
    note.className = 'ransom'; note.setAttribute('aria-hidden', 'true');
    let n = 0;
    for (const word of text.split(' ')) {
      const w = document.createElement('span'); w.className = 'word';
      for (const letter of word) {
        const tile = document.createElement('span');
        tile.textContent = letter; tile.className = `tile tile-${(n * 7 + text.length) % 6}`;
        tile.style.setProperty('--lean', `${((n * 37) % 15) - 7}deg`); tile.style.setProperty('--wait', `${-((n * 13) % 29) / 10}s`);
        w.append(tile); n++;
      }
      note.append(w, ' ');
    }
  };
  return { title, paintAs: world => { view.world = world; draw(); }, quiet: () => sedated, deposit: (x, y) => { if (!sedated && !document.getElementById('quiet').open) gut.deposit(x, y); } };
}
