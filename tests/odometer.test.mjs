import test from 'node:test';
import assert from 'node:assert/strict';
import { REST, JAM, reading, readMeter, gripe, GRIPES } from '../public/odometer.js';
test('57 presses of 19 reach burp 3290 exactly', () => {
  assert.equal(reading(0), 2207); assert.equal(reading(1), 2226); assert.equal(reading(JAM), 3290); assert.equal(REST, 2207);
});
test('every fifth press is a new gripe, and damaged meters read 2207', () => {
  assert.deepEqual(Array.from({ length: 56 }, (_, i) => gripe(i + 1)).filter(Boolean), GRIPES);
  for (const bad of [null, 'x', '57', '-2']) assert.equal(reading(readMeter(bad)), 2207);
});
