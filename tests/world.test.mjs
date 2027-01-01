import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORLDS, GROUND, nextWorld, readWorld, street } from '../public/world.js';
test('every world is visited before any repeats, and the map never stays put', () => {
  for (let run = 0; run < 50; run++) { let now = 'guts', seen = ['guts'], met = new Set(seen); for (let i = 0; i < 8; i++) { const n = nextWorld(now, seen); assert.notEqual(n.id, now); ({ id: now, seen } = n); met.add(now); } assert.equal(met.size, WORLDS.length); assert.notEqual(nextWorld(now, seen).id, now); }
});
test('each world has its own ground and its own rules', () => {
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
  for (const { id } of WORLDS.slice(1)) { assert.match(GROUND[id], /gl_FragColor/); assert.ok(css.split(`data-world="${id}"`).length > 4, id); }
  assert.equal(readWorld('mars'), 'guts'); assert.equal(readWorld(null), 'guts'); assert.equal(readWorld('soup'), 'soup');
});
test('streets are different in every world', () => { const order = w => Array.from({ length: 26 }, (_, i) => street(i, w)).join(); assert.equal(new Set(WORLDS.map((_, w) => order(w))).size, WORLDS.length); assert.equal(new Set(order(3).split(',')).size, 26); });
