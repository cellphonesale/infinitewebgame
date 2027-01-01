import test from 'node:test';
import assert from 'node:assert/strict';
import { caseName, answer, tick, readCase, VALID } from '../public/grievance.js';
test('cases reopen as B, C, D, and only the third apology works', () => {
  assert.deepEqual([0, 1, 2, 3, 25].map(caseName), ['Grievance 1038', 'Grievance 1038-B', 'Grievance 1038-C', 'Grievance 1038-D', 'Grievance 1038-Z']);
  assert.equal(new Set(Array.from({ length: 200 }, (_, i) => caseName(i))).size, 200);
  assert.match(answer(1), /REJECTED/); assert.match(answer(2), /REJECTED/); assert.match(answer(3), /ACCEPTED/);
});
test('ticks get louder, and a save cannot stretch forgiveness', () => {
  assert.deepEqual([1, 4, 8].map(tick), ['tick.', 'Tick.', 'TICK.']); assert.ok(tick(500).length < 15);
  for (const bad of [null, '{}', `{"n":0,"until":${VALID * 1000 + 6}}`, '{"n":-1,"until":0}']) assert.deepEqual(readCase(bad, 5), { n: 0, until: 0, open: false });
});
