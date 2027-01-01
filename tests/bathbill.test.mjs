import test from 'node:test';
import assert from 'node:assert/strict';
import { accept, convenes, debate, held, letGo, pay, readBath, wet } from '../public/bathbill.js';
test('letting go returns the bill with a new number, and the eighth puddle calls the summit', () => { let s = wet(); for (let i = 1; i <= 8; i++) { s = letGo(s); assert.equal(s.bill, 2709 + i); assert.equal(s.puddle, 244 * i); assert.equal(convenes(s), i === 8); } assert.deepEqual(readBath(JSON.stringify(s)), s); s = accept(s); assert.deepEqual(s, { bill: 2718, puddle: 0, paid: 1 }); });
test('16.04 seconds pays, 16.03 does not, and the Bath bills again', () => { assert.ok(held(16040) && !held(16030)); assert.deepEqual(pay(wet()), { bill: 2710, puddle: 0, paid: 1 }); assert.equal(debate(1952).length, 3); for (const b of [null, '{}', '{"bill":1,"puddle":0,"paid":0}', '{"bill":2710,"puddle":5,"paid":0}']) assert.deepEqual(readBath(b), wet()); });
