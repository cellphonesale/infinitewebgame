import test from 'node:test';
import assert from 'node:assert/strict';
import { PRICE, PRESSES, readStall, haggle, balance, patter, PATTER } from '../public/bazaar.js';

test('59 presses pay exactly 3903, and each sale leaves one wobble behind', () => {
  const s = readStall(null);
  for (let sale = 1; sale <= 3; sale++) {
    let earned = 0;
    for (let p = 1; p <= PRESSES; p++) {
      const r = haggle(s);
      earned += r.paid;
      assert.equal(r.paid, p === 59 ? 75 : 66);
      assert.equal(r.sold, p === 59);
      if (p < 59) assert.equal(balance(s), sale - 1 + earned);
    }
    assert.equal(earned, PRICE);
    assert.equal(balance(s), sale);
  }
});
test('every fifth press has its own line', () => {
  const lines = Array.from({ length: 58 }, (_, i) => patter(i + 1)).filter(Boolean);
  assert.deepEqual(lines, PATTER);
  assert.equal(new Set(lines).size, 11);
});
test('a damaged ledger reopens the stall', () => {
  for (const bad of ['{', '8', '{"press":900,"spare":-1}']) assert.deepEqual(readStall(bad), { press: 0, spare: 0 });
});
