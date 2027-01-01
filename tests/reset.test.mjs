import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, sign, broken, order, readOrders, NOUNS, VERBS } from '../public/reset.js';
test('orders count up from 1732 and the board keeps five', () => {
  let s = sign(fresh(), 'LICK', 'HORSE'); assert.equal(order(s.orders[0]), 'Standing Order 1732: PLEASE DO NOT LICK THE HORSE.');
  for (let i = 0; i < 6; i++) s = sign(s, VERBS[i], NOUNS[i + 1]); assert.deepEqual(s.orders.map(o => o.no), [1734, 1735, 1736, 1737, 1738]); assert.deepEqual(readOrders(JSON.stringify(s)), s);
});
test('a button breaks an order only if it names the noun', () => {
  const s = sign(fresh(), 'LICK', 'SOCK'); assert.equal(broken(s, 'PAY ONE SOCK').no, 1732); assert.ok(broken(s, 'two socks')); assert.equal(broken(s, 'SOCKET'), null); assert.equal(broken(s, 'Open the door'), null); assert.equal(broken(fresh(), 'SOCK'), null);
  for (const bad of [null, '{}', '{"next":1733,"offences":0,"orders":[{"no":1732,"verb":"EAT","noun":"SOCK"}]}']) assert.deepEqual(readOrders(bad), fresh());
});
