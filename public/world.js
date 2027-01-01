// The entire map can become something else. Each world has its own ground, its own geography and its own physics.
export const WORLDS = [
  { id: 'guts', name: 'THE GUTS', says: 'THE MAP IS MEAT AGAIN. EVERYTHING IS NORMAL.' },
  { id: 'soup', name: 'SOUP', says: 'THE ENTIRE MAP IS NOW SOUP. PLEASE DO NOT STAND UP.' },
  { id: 'blocks', name: 'BLOCK COUNTY', says: 'THE ENTIRE MAP IS NOW CUBES. ROUND THINGS HAVE BEEN ASKED TO LEAVE.' },
  { id: 'moon', name: 'THE MOON', says: 'THE ENTIRE MAP IS NOW THE MOON. IT IS OVERDUE.' },
  { id: 'paper', name: 'PAPERWORK', says: 'THE ENTIRE MAP IS NOW A FORM. YOU ARE IN BOX 7.' },
  { id: 'bowl', name: 'THE BOWL', says: 'THE ENTIRE MAP IS GOING DOWN THE TOILET. KEEP LEFT.' },
  { id: 'carpet', name: 'CASINO CARPET', says: 'THE ENTIRE MAP IS NOW CARPET. IT HAS NO CLOCKS AND NO DOORS.' },
  { id: 'herd', name: 'ALL HORSE', says: 'THE ENTIRE MAP IS NOW HORSE. EVERYTHING HAS LEGS. IT IS LEAVING.' },
  { id: 'ceiling', name: 'THE CEILING', says: 'GRAVITY HAS RESIGNED. THE ENTIRE MAP IS HANGING.' },
];
export const readWorld = raw => (WORLDS.some(w => w.id === raw) ? raw : 'guts');
// Visits every world before any comes round again, and never stays where it is.
export function nextWorld(now, seen, rnd = Math.random) {
  const fresh = WORLDS.filter(w => w.id !== now && !seen.includes(w.id)), pool = fresh.length ? fresh : WORLDS.filter(w => w.id !== now);
  const id = pool[Math.floor(rnd() * pool.length)].id;
  return { id, seen: fresh.length ? [...seen, id] : [now, id] };
}
// The fixtures swap places, but the same world always has the same streets.
export const street = (i, world) => (world === 0 ? 0 : 1 + (i * 7 + world * 5) % 31);

const HEAD = `precision highp float;
uniform vec2 size, eye; uniform float t, mood, watch, tunnel, depth; uniform vec3 poke[5];
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
vec2 place(){
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  for (int i = 0; i < 5; i++) { vec2 q = p - poke[i].xy; float l = length(q) + .01, w = poke[i].z * 460.; p += q / l * sin((l - w) * .055) * 30. * exp(-abs(l - w) * .018) * exp(-poke[i].z * 1.3); }
  vec2 c = p - size * .5;
  return mix(p, vec2(abs(atan(c.y, c.x)) * 285., 60000. / (length(c) + 60.) + t * 130.), tunnel);
}
`;
export const GROUND = {
  soup: HEAD + `void main(){ vec2 p = place(), q = p * .006; q += vec2(noise(q * 2. + t * .11), noise(q * 2. - t * .13 + 9.)) * 1.7; float n = noise(q * 2.3);
  vec3 col = mix(vec3(.80, .30, .06), vec3(.98, .66, .20), n); col += .13 * smoothstep(.47, .5, n) * smoothstep(.53, .5, n);
  float noodle = abs(sin(q.x * 5. + sin(q.y * 4. + t * .2) * 1.5)); col = mix(col, vec3(1., .90, .60), smoothstep(.15, .09, noodle) * step(.5, noise(q * .9 + 4.)));
  vec2 g = p / 130. + vec2(t * .05, sin(t * .3) * .1), id = floor(g), f = fract(g) - .5; float h = hash(id); f += (vec2(h, hash(id + 5.)) - .5) * .45; float r = length(f);
  if (h > .45) { vec3 food = h > .8 ? vec3(.93, .48, .12) : h > .62 ? vec3(.35, .62, .22) : vec3(.96, .92, .78); col = mix(col, food * (.8 + .5 * smoothstep(.2, .0, length(f + .05))), smoothstep(.19, .175, r)); col *= 1. - .3 * smoothstep(.03, 0., abs(r - .185)); }
  gl_FragColor = vec4(col, 1.); }`,
  blocks: HEAD + `void main(){ vec2 p = place(); float big = 42.; vec2 w = vec2(p.x + t * 9., p.y + depth * 2600.), b = floor(w / big), px = floor(w / 7.); float h = hash(b), grain = hash(px) * .16 - .08;
  float top = 5. + floor(noise(vec2(b.x * .22, 1.)) * 7.); vec3 col;
  if (b.y < top) { col = vec3(.45, .74, .93); vec2 c = floor(vec2(w.x - t * 26., w.y) / 42.); if (noise(c * vec2(.24, .7)) > .68) col = vec3(.96); }
  else if (b.y < top + 1.) col = mix(vec3(.33, .66, .22), vec3(.50, .32, .18), step(.45 + hash(vec2(px.x, 3.)) * .25, fract(w.y / big))) + grain;
  else { col = mix(vec3(.50, .32, .18), vec3(.46, .46, .50), step(top + 7. + h * 3., b.y)) + grain; if (h > .88 && hash(px + 7.) > .62) col = h > .96 ? vec3(.98, .84, .25) : h > .92 ? vec3(.45, .25, .10) : vec3(.95, .5, .6); }
  vec2 e = fract(w / big); if (b.y >= top) col *= 1. - .22 * step(.92, max(e.x, e.y)) + .10 * step(e.y, .08); gl_FragColor = vec4(col, 1.); }`,
  moon: HEAD + `void main(){ vec2 p = place(); vec3 col = mix(vec3(.03, .03, .09), vec3(.13, .07, .22), noise(p * .004 + t * .02)); vec2 g = p / 26. + vec2(t * .06, 0.), id = floor(g); float h = hash(id);
  if (h > .90) col += vec3(1., .95, .8) * smoothstep(.16, .02, length(fract(g) - .5)) * (.6 + .3 * sin(t * .8 + h * 90.));
  vec2 m = (p - size * vec2(.68, .36)) / (min(size.x, size.y) * .42); float r = length(m); if (r < 1.) { vec2 q = m * 3.2 + vec2(t * .03, 0.), c = floor(q), f = fract(q) - .5; float k = hash(c), d = length(f + (k - .5) * .3); float pit = smoothstep(.1 + .3 * k, .08 + .28 * k, d); col = vec3(.84, .82, .74) * (.55 + .45 * sqrt(1. - r * r)) - .16 * pit + .1 * noise(m * 14.); }
  col += .25 * vec3(.7, .7, 1.) * smoothstep(.18, 0., abs(r - 1.04)) * step(1., r); gl_FragColor = vec4(col, 1.); }`,
  paper: HEAD + `void main(){ vec2 p = place(); p += vec2(sin(p.y * .012 + t * .3), sin(p.x * .01 + t * .25)) * (4. + 12. * mood); vec3 col = vec3(.95, .93, .86) - noise(p * .4) * .035; float y = p.y + depth * 900.;
  col = mix(col, vec3(.55, .70, .86), .75 * step(fract(y / 30.), .055)); col = mix(col, vec3(.86, .35, .35), .8 * step(abs(p.x - size.x * .1), 1.)); vec2 g = vec2(p.x, y) / vec2(330., 240.), id = floor(g), f = (fract(g) - .5) * vec2(330., 240.); float h = hash(id), a = h * 1.2 - .6; f = mat2(cos(a), -sin(a), sin(a), cos(a)) * f;
  if (h > .4) { vec2 b = abs(f); float frame = step(b.x, 88.) * step(b.y, 30.) * (1. - step(b.x, 82.) * step(b.y, 24.)), text = step(b.x, 66.) * step(b.y, 9.) * step(.35, hash(floor(f / vec2(11., 30.)) + id)) * step(.2, fract(f.x / 11.)); col = mix(col, vec3(.78, .12, .14), max(frame, text) * (.35 + .3 * noise(f * .2))); }
  gl_FragColor = vec4(col, 1.); }`,
  bowl: HEAD + `void main(){ vec2 p = place() - size * vec2(.5, .45); float r = length(p) + 1., a = atan(p.y, p.x), s = a * 3. + log(r) * 5.5 + t * .9; float wave = .5 + .5 * sin(s), foam = smoothstep(.80, .98, sin(s + sin(r * .03 - t) * .5));
  vec3 col = mix(vec3(.16, .46, .62), vec3(.50, .80, .88), wave); col = mix(col, vec3(.94, .98, 1.), foam * .8); float crumb = sin(a * 3. + log(r) * 5.5 + t * .9 + 2.) * sin(log(r) * 9. + t * .6 + floor(s) * .0); col = mix(col, vec3(.40, .24, .12), smoothstep(.93, .97, crumb)); col *= smoothstep(4., 90., r); gl_FragColor = vec4(mix(vec3(.05, .08, .12), col, smoothstep(0., 60., r)), 1.); }`,
  carpet: HEAD + `void main(){ vec2 p = place(); p += vec2(sin(p.y * .008 + t * .25), cos(p.x * .008 - t * .2)) * 26.; p.y += depth * 700.; vec2 g = p / 120., id = floor(g), f = fract(g) - .5; float odd = mod(id.x + id.y, 2.), r = length(f), a = atan(f.y, f.x); vec3 col = mix(vec3(.42, .05, .16), vec3(.10, .12, .38), odd);
  float flower = .30 + .10 * sin(a * (odd > .5 ? 6. : 5.) + t * .3); col = mix(col, vec3(.93, .68, .16), smoothstep(flower, flower - .02, r)); col = mix(col, vec3(.08, .50, .42), smoothstep(flower - .07, flower - .09, r)); col = mix(col, vec3(.95, .86, .70), smoothstep(.10, .08, r)); col = mix(col, vec3(.95, .45, .2), smoothstep(.03, .01, abs(abs(f.x) - abs(f.y))) * step(.43, r)); gl_FragColor = vec4(col * (.88 + .12 * hash(floor(p / 2.))), 1.); }`,
  herd: HEAD + `void main(){ vec2 p = place(); vec2 q = p + vec2(noise(p * .01) * 90., 0.); float hair = noise(vec2(q.x * .35 + noise(q * .03) * 12., q.y * .03 - t * .25)); float patchy = smoothstep(.46, .54, noise(p * .0055 + 3.)); vec3 col = mix(vec3(.50, .28, .14), vec3(.93, .87, .76), patchy) * (.66 + .5 * hair);
  vec2 g = (p + vec2(t * 22., 0.)) / vec2(150., 190.); g.y += .5 * mod(floor(g.x), 2.); vec2 f = (fract(g) - .5) * vec2(150., 190.); float shoe = abs(length(f) - 30.); col = mix(col, vec3(.16, .11, .10), .75 * smoothstep(9., 6., shoe) * step(f.y, 15.)); gl_FragColor = vec4(col, 1.); }`,
  ceiling: HEAD + `void main(){ vec2 p = place(); vec2 g = p / 150., id = floor(g), f = fract(g); float h = hash(id); vec3 col = vec3(.80, .84, .80) - .10 * step(.55, noise(p * .5)) - .05 * h; float seam = step(.97, max(f.x, f.y)); if (h > .83) col = vec3(1., .98, .86) - .12 * step(.8, abs(sin(f.x * 25.))); if (h < .10) col = mix(col, vec3(.62, .50, .28), .7 * smoothstep(.5, .1, length(f - .5) + .15 * noise(p * .03)));
  if (h > .10 && h < .2) { vec2 k = f - .5; col = mix(col, vec3(.12), step(length(k * vec2(1., 1.7)), .30)); col = mix(col, vec3(.95, .92, .5), step(length(vec2(abs(k.x) - .11, k.y)), .045) * step(.15, abs(sin(t * .35 + h * 60.)))); } col = mix(col, vec3(.55, .58, .56), seam); gl_FragColor = vec4(col, 1.); }`,
};

export function setupWorld({ store, say, paintAs, quiet }) {
  const $ = id => document.getElementById(id), root = document.documentElement, banner = $('map-says');
  let now = readWorld(store.get('world')), seen = [now], changes = 0, hush;
  const fixtures = [...document.querySelectorAll('.shelf > .pair:not(.quiet-pair):not(.map-pair):not(.lunch-pair):not(.dome-pair):not(.goose-pair):not(.toaster-pair)')];
  const show = () => {
    const w = WORLDS.findIndex(x => x.id === now), world = WORLDS[w];
    root.dataset.world = now; paintAs(now);
    fixtures.forEach((f, i) => { f.style.order = street(i, w); });
    $('map-name').textContent = `You are in: ${world.name}`; $('map-home').hidden = now === 'guts';
    // Anything watching the game can read the map from here, or listen for "mapchange".
    root.dataset.mapName = world.name; root.dataset.mapChanges = changes;
    dispatchEvent(new CustomEvent('mapchange', { detail: { world: now, name: world.name, changes } }));
    dispatchEvent(new Event('resize'));
  };
  const become = id => {
    now = id; changes++; store.set('world', now); show();
    const world = WORLDS.find(w => w.id === now);
    banner.textContent = world.says; banner.hidden = false; say(world.says); clearTimeout(hush); hush = setTimeout(() => { banner.hidden = true; }, 5000);
    if (!quiet()) { root.classList.remove('quake'); void root.offsetWidth; root.classList.add('quake'); setTimeout(() => root.classList.remove('quake'), 1300); }
  };
  const transform = () => { const n = nextWorld(now, seen); seen = n.seen; become(n.id); };
  $('map-lever').onclick = transform; $('map-home').onclick = () => become('guts');
  addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.closest?.('textarea, select, input:not([type=checkbox]):not([type=radio])')) transform(); });
  show();
  return { transform: () => { if (!quiet()) transform(); } };
}
