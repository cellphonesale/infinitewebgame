import test from 'node:test';
import assert from 'node:assert/strict';
import { right, verdict, ROUNDS, session } from '../public/nightcourt.js';
test('object to a judge who is awake, yawn at one who is not', () => { assert.ok(right(true, 'object') && right(false, 'yawn')); assert.ok(!right(true, 'yawn') && !right(false, 'object')); });
test('seven rounds, four to win, in session at 2:33', () => { assert.equal(ROUNDS.length, 7); assert.ok(verdict(4) && !verdict(3)); assert.ok(session(new Date(2027, 0, 1, 2, 33)) && !session(new Date(2027, 0, 1, 2, 34))); });
