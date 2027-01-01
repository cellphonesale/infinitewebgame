import test from 'node:test';
import assert from 'node:assert/strict';
import { sitDown, swallow, fan, readSeat, FIRST, TICKET } from '../public/waitroom.js';
test('44 swallows with fanning reach the window', () => {
  let s = sitDown(), n = 0;
  while (!s.open) { if (s.pressure === 4) s = fan(s); s = swallow(s); n++; assert.ok(!s.burst); }
  assert.equal(n, 44); assert.equal(s.serving, TICKET); assert.deepEqual(swallow(s), s);
});
test('a fifth pressure loses your place, and fanning never moves the queue', () => {
  let s = sitDown(); for (let i = 0; i < 4; i++) s = swallow(s);
  assert.equal(s.serving, FIRST + 88); assert.equal(fan(s).serving, s.serving); assert.equal(fan(s).pressure, 2); assert.equal(fan(sitDown()).pressure, 0);
  s = swallow(s); assert.equal(s.burst, true); assert.equal(s.serving, FIRST); assert.equal(s.pressure, 0);
  for (const bad of [null, 'x', '{}', '{"serving":2323,"pressure":0}', '{"serving":2344,"pressure":5}']) assert.deepEqual(readSeat(bad), sitDown());
});
