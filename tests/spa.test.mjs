import test from 'node:test';
import assert from 'node:assert/strict';
import { poke, soak, towel } from '../public/spa.js';
test('one click and 9.23 seconds alone is a bath; clicking a bather is a retry', () => {
  let { rooms, retry } = poke({}, 'hole', 0); assert.ok(!retry); assert.deepEqual(soak(rooms, 9229).arrived, []); ({ rooms, retry } = poke(rooms, 'hole', 5000)); assert.ok(!retry); assert.deepEqual(soak(rooms, 10000).arrived, []);
  const r = soak(rooms, 14230); assert.deepEqual(r.arrived, ['hole']); assert.deepEqual(soak(r.rooms, 20000).arrived, []); const p = poke(r.rooms, 'hole', 20000); assert.ok(p.retry); assert.deepEqual(p.rooms, {}); assert.deepEqual(soak(r.rooms, 14230 + 90000).left, ['hole']);
});
test('towels cost triple on Fridays at 2:55', () => { assert.equal(towel(new Date(2027, 0, 1, 2, 55)), 15); assert.equal(towel(new Date(2027, 0, 1, 2, 56)), 5); assert.equal(towel(new Date(2027, 0, 2, 2, 55)), 5); });
