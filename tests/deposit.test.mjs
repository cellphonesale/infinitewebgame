import test from 'node:test';
import assert from 'node:assert/strict';
import { readAccount, swallow, held, burp, drawStowaway, STOWAWAYS } from '../public/deposit.js';

test('each stowaway costs 18 crumbs until you are the deposit, then it reopens at 541', () => {
  const a = readAccount(null);
  assert.equal(a.balance, 542);
  assert.equal(swallow(a), 'a button'); assert.equal(a.balance, 524);
  while (!held(a)) swallow(a);
  assert.deepEqual(a, { balance: 0, riders: 31 });
  assert.equal(swallow(a), null); assert.equal(a.riders, 31);
  for (let i = 0; i < 3; i++) { burp(a); assert.deepEqual(a, { balance: 541, riders: 0 }); while (!held(a)) swallow(a); }
});
test('every stowaway has a drawing, and damaged accounts reopen', () => {
  STOWAWAYS.forEach((_, i) => assert.ok(!/undefined/.test(drawStowaway(i))));
  for (const bad of ['{', '1', '{"balance":9999,"riders":1}', '{"balance":5,"riders":-1}']) assert.deepEqual(readAccount(bad), { balance: 542, riders: 0 });
});
