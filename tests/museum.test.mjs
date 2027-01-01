import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAQUES, plaque, visitors, readPlaques, horseReads } from '../public/museum.js';
test('121 different plaques and 11 visitors, who stay', () => {
  assert.equal(new Set(Array.from({ length: PLAQUES }, (_, i) => plaque(i + 1))).size, 121);
  assert.deepEqual([0, 10, 11, 120, 121, 122].map(visitors), [0, 0, 1, 10, 11, 11]);
  for (const bad of [null, 'x', '123', '-1']) assert.equal(readPlaques(bad), 0); assert.equal(readPlaques('122'), 122);
});
test('the horse reads at 2:07 only', () => { const at = (h, m) => horseReads(new Date(2027, 0, 1, h, m)); assert.ok(at(2, 7) && at(14, 7)); assert.ok(!at(2, 8) && !at(3, 7)); });
