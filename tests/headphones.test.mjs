import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, lend, waiting, report, readCity, BUILDINGS } from '../public/headphones.js';
test('each loan makes the list longer, and twelve buildings renew 2016', () => {
  let s = fresh(), r; assert.equal(waiting(s), 3242);
  for (let i = 0; i < BUILDINGS; i++) { r = lend(s, i); s = r.state; assert.equal(waiting(s), 3242 + 12 * (i + 1)); assert.equal(r.renewed, i === 11); }
  assert.equal(s.renewals, 1); assert.deepEqual(s.had, []); r = lend(s, 11); assert.equal(r.lent, false); assert.equal(r.state, s);
  s = lend(lend(lend(fresh(), 0).state, 1).state, 0).state; assert.deepEqual(s.had, [0, 1]); assert.equal(s.loans, 3);
});
test('110 different reports, and bad saves start over', () => {
  assert.equal(new Set(Array.from({ length: 110 }, (_, i) => report(6, i))).size, 110); assert.equal(report(6, 0), 'BUILDING 7 HEARD A LADLE. IT DISAGREES.');
  for (const bad of [null, '{}', '{"loans":1,"had":[12],"holder":0,"renewals":0}', '{"loans":1,"had":[1,1],"holder":1,"renewals":0}']) assert.deepEqual(readCity(bad), fresh());
});
