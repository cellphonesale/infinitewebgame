import test from 'node:test';
import assert from 'node:assert/strict';
import { readWarnings, bet } from '../public/warning.js';

test('"not" always pays half a sock, "final" always loses one, and zero gets a loan', () => {
  const d = readWarnings(null);
  assert.deepEqual(d, { no: 2238, socks: 7, halves: 0 });
  for (let i = 1; i <= 5; i++) { assert.equal(bet(d, false), 'won'); assert.deepEqual(d, { no: 2238 + i, socks: 7, halves: i }); }
  assert.deepEqual(Array.from({ length: 8 }, () => bet(d, true)), ['lost', 'lost', 'lost', 'lost', 'lost', 'lost', 'lent', 'lent']);
  assert.deepEqual(d, { no: 2251, socks: 1, halves: 5 });
});
test('damaged paperwork starts a new file', () => {
  for (const bad of ['{', '3', '{"no":1,"socks":0,"halves":-1}']) assert.deepEqual(readWarnings(bad), { no: 2238, socks: 7, halves: 0 });
});
