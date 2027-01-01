import test from 'node:test';
import assert from 'node:assert/strict';
import { HAM, chop, contraband, grams, readShelf } from '../public/customs.js';
test('a ham is halved exactly, and the tenth chop makes you contraband', () => {
  let g = HAM, shelf = 0; const seen = []; for (let i = 0; i < 10; i++) { assert.equal(contraband(g), false); g = chop(g); shelf += g; seen.push(grams(g)); }
  assert.deepEqual(seen.slice(0, 2), ['291.5 g', '145.75 g']); assert.equal(seen[9], '0.5693359375 g'); assert.equal(contraband(g), true); assert.equal(shelf + g, HAM);
  for (const bad of [null, '{}', '{"halves":-1,"weight":0}']) assert.deepEqual(readShelf(bad), { halves: 0, weight: 0 });
});
