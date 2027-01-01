import test from 'node:test';
import assert from 'node:assert/strict';
import { ORGANS, organAt, settle, drawDeposit, savedCount } from '../public/gut.js';

test('scrolling passes through every organ in order', () => {
  const seen = [];
  for (let d = 0; d <= 1; d += 0.01) if (seen.at(-1) !== organAt(d)) seen.push(organAt(d));
  assert.deepEqual(seen, ORGANS);
  assert.equal(organAt(1), 'THE EXIT'); assert.equal(organAt(-1), 'THE MOUTH'); assert.equal(organAt(9), 'THE EXIT');
});
test('deposits roll downhill and the pile stays level', () => {
  const h = Array(20).fill(0);
  for (let i = 0; i < 200; i++) h[settle(h, (i * 7) % 20)]++;
  assert.equal(h.reduce((a, b) => a + b), 200);
  assert.ok(Math.max(...h) - Math.min(...h) <= 2, h.join());
  assert.equal(settle([0, 0], 99), 1); assert.equal(settle([0, 0], -5), 0);
});
test('deposits draw cleanly and damaged counts reset', () => {
  for (let i = 0; i < 60; i++) assert.ok(!/undefined|NaN/.test(drawDeposit(i)));
  for (const bad of [null, 'x', '-1']) assert.equal(savedCount(bad), 0);
});
