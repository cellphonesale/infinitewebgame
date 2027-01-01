import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRound, check, sizeFor } from '../public/rules.js';

const items = n => Array.from({ length: n }, (_, i) => ({ id: 'i' + i, says: 'the thing ' + i }));

test('every generated round has the right number of demands and a real answer', () => {
  for (let round = 0; round < 12; round++) for (let t = 0; t < 25; t++) {
    const size = sizeFor(round);
    const { solution, rules } = makeRound(items(size.items), size.rules);
    assert.equal(rules.length, size.rules);
    assert.equal(new Set(Object.values(solution)).size, size.items);
    assert.equal(new Set(rules.map(r => r.text)).size, rules.length);
    for (const r of rules) {
      assert.ok(check(r, solution), r.text);
      assert.ok(!/undefined|null/.test(r.text + r.why), r.text);
    }
  }
});

test('demands about items still in the hall are not met', () => {
  assert.equal(check({ kind: 'apart', items: ['a', 'b'] }, { a: 0, b: null }), false);
  assert.equal(check({ kind: 'apart', items: ['a', 'b'] }, { a: 0, b: 8 }), true);
  assert.equal(check({ kind: 'touch', items: ['a', 'b'] }, { a: 2, b: 3 }), false);
});
