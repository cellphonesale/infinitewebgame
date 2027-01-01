import test from 'node:test';
import assert from 'node:assert/strict';
import { bout, insult, readBelts } from '../public/puddleweighin.js';
test('a puddle past 2776 is a lake and the other one is champion', () => { let s = bout(), n = 0; while (s.lake === null && n < 200) { s = insult(s, 0); n++; } assert.equal(s.lake, 0); assert.ok(s.size[0] > 2776); assert.deepEqual(s.belts, [0, 1]); assert.ok(n > 7 && n < 20); assert.deepEqual(insult(s, 1).belts, [0, 1]); });
test('the sponge drinks on every seventh click', () => { let s = bout(); for (let i = 1; i <= 7; i++) { s = insult(s, i % 2); assert.equal(s.drank, i === 7); } assert.equal(s.size[0] + s.size[1], 2468 * 2 + 7 * 44 - 244); });
test('belts are checked', () => { assert.deepEqual(readBelts('[3,4]'), [3, 4]); for (const b of [null, '{}', '[1]', '[1,-1]']) assert.deepEqual(readBelts(b), [0, 0]); });
