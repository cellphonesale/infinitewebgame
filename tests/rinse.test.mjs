import test from 'node:test';
import assert from 'node:assert/strict';
import { toss, readRinse, LOAD } from '../public/rinse.js';
test('thirteen socks go in, one comes out, and the number climbs', () => {
  let s = readRinse(null), cards = []; for (let i = 1; i <= LOAD * 3; i++) { s = toss(s); if (s.card !== null) { cards.push(s.card); assert.equal(i % LOAD, 0); } }
  assert.deepEqual(cards, [3203, 3204, 3205]); assert.deepEqual(readRinse(JSON.stringify(s)), { drum: 0, next: 3206 });
  for (const bad of ['{}', '{"drum":13,"next":3203}', '{"drum":1,"next":9}']) assert.deepEqual(readRinse(bad), { drum: 0, next: 3203 });
});
