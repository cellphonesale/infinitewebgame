import test from 'node:test';
import assert from 'node:assert/strict';
import { argument, backwards, climb, flush, readDrain } from '../public/podiumdrain.js';
test('one down, two back up, and 3628 is the end', () => { assert.equal(flush(10), 11); assert.equal(climb(11), 9); assert.equal(climb(1), 0); assert.equal(flush(3627), 3628); assert.equal(flush(3628), 3628); assert.equal(climb(3628), 3628); });
test('the pipe runs backwards at 2:57 AM only', () => { assert.ok(backwards(new Date(2027, 0, 1, 2, 57)) && !backwards(new Date(2027, 0, 1, 14, 57))); assert.equal(flush(10, true), 9); assert.equal(flush(0, true), 0); });
test('bad counts are zero and every podium has a point', () => { assert.equal(readDrain('12'), 12); for (const b of [null, 'x', '-1', '3629']) assert.equal(readDrain(b), 0); assert.notEqual(argument(1), argument(2)); });
