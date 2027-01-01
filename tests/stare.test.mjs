import test from 'node:test';
import assert from 'node:assert/strict';
import { readDebt, release } from '../public/stare.js';

test('3.172 seconds repays one, early costs two, past five seconds is a loan', () => {
  const b = readDebt(null);
  assert.equal(b.debt, 3172);
  assert.equal(release(b, 3172), 'repaid'); assert.equal(b.debt, 3171);
  assert.equal(release(b, 3171), 'late'); assert.equal(b.debt, 3173);
  assert.equal(release(b, 5000), 'repaid'); assert.equal(b.debt, 3172);
  assert.equal(release(b, 5001), 'lent'); assert.deepEqual(b, { debt: 3172, ious: 1 });
});
test('paying it off means the eye owes you, and it is never zero', () => {
  const b = { debt: 1, ious: 0 };
  assert.equal(release(b, 4000), 'settled'); assert.equal(b.debt, -1);
  assert.equal(release(b, 4000), 'repaid'); assert.equal(b.debt, -2);
  assert.equal(release(b, 10), 'late'); assert.equal(b.debt, 1);
});
test('damaged books reopen at 3172', () => {
  for (const bad of ['{', '5', '{"debt":0,"ious":-3}']) assert.deepEqual(readDebt(bad), { debt: 3172, ious: 0 });
});
