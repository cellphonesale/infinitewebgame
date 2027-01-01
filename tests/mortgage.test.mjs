import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newBank, rest, collect, credit, DUE_MS } from '../public/mortgage.js';
test('houses are built, paid for and repossessed, three at most', () => {
  let b = newBank(), r = rest(b, 10, 10, 0); assert.equal(r.event, 'built'); b = r.bank;
  r = rest(b, 20, 20, 10000); assert.equal(r.event, 'paid'); b = r.bank; assert.equal(collect(b, DUE_MS + 1), b);
  b = rest(b, 300, 10, 10001).bank; b = rest(b, 600, 10, 10002).bank; assert.equal(rest(b, 900, 10, 10003).event, 'full');
  b = collect(b, 10002 + DUE_MS); assert.deepEqual([b.houses.length, b.towed], [0, 3]);
});
test('credit is always declined and always approved, and resting never clicks', () => {
  assert.equal(credit([]), 'APPLICANT HAS BEEN IN SOUP. DECLINED. APPROVED ANYWAY.'); assert.match(credit(['casino', 'hole']), /IN A HOLE/);
  assert.ok(!/\.click\(/.test(readFileSync(new URL('../public/mortgage.js', import.meta.url), 'utf8')));
});
