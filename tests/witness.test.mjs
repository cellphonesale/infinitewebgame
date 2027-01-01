import test from 'node:test';
import assert from 'node:assert/strict';
import { scoot, HOP, STEP, BLOWN, ALIASES } from '../public/witness.js';
test('ten clicks blow its cover, with a new alias each time', () => { assert.equal(BLOWN / STEP, 10); assert.equal(new Set(ALIASES).size, 10); });
test('it scoots exactly 127 pixels and stays on screen', () => {
  let p = { x: 0, y: 0 }; const box = { w: 180, h: 690 };
  for (let i = 0; i < 2000; i++) { const q = scoot(p, box); assert.ok(Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - HOP) < 1e-6); assert.ok(q.x >= 0 && q.y >= 0 && q.x <= box.w && q.y <= box.h); p = q; }
  assert.deepEqual(scoot({ x: 5, y: 5 }, { w: 20, h: 20 }), { x: 5, y: 5 });
});
