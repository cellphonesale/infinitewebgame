import test from 'node:test';
import assert from 'node:assert/strict';
import { ENOUGH, LINES, ROUNDS, LOUDEST, fresh, burpFor, loudness, roundOf, settled, total, readCase } from '../public/debate.js';
test('burps are 1 to 459 decibels and the case ends at 3916', () => {
  assert.equal(loudness(() => 0), 1); assert.equal(loudness(() => 0.99999), LOUDEST);
  let s = fresh(), seen = new Set(); while (total(s) < ENOUGH - 1) { seen.add(roundOf(s)); s = burpFor(s, total(s) % 2 ? 'alarm' : 'booth', 1); }
  assert.equal(seen.size, ROUNDS); assert.equal(LINES.length, ROUNDS); assert.equal(settled(s), false); assert.equal(settled(burpFor(s, 'alarm', 1)), true);
  assert.equal(new Set(LINES.flat()).size, 18);
  for (const bad of [null, '{}', '{"alarm":-1,"booth":0,"appeals":0}', '{"alarm":3916,"booth":0,"appeals":0}']) assert.deepEqual(readCase(bad), { alarm: 0, booth: 0, appeals: 0 });
});

test('the weather debate says exactly its three lines, in order', async () => { const { WEATHER } = await import('../public/debate.js'); assert.deepEqual(WEATHER, [['FOR', 'It has its own weather.'], ['AGAINST', 'Weather is not size.'], ['FOR', 'Then why is it raining on your podium?']]); });
