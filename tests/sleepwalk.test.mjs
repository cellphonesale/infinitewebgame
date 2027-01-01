import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStep, offset, readVisited } from '../public/sleepwalk.js';
test('eight shuffles and then home', () => { let n = 0; const seen = []; for (let i = 0; i < 9; i++) seen.push(n = nextStep(n)); assert.deepEqual(seen, [1, 2, 3, 4, 5, 6, 7, 8, 0]); });
test('20.81 pixels at a time, towards the Globe, never past it or off the edge', () => { assert.equal(offset(500, 1, 999), 20.81); assert.equal(offset(-500, 2, 999), -41.62); assert.equal(offset(30, 8, 999), 30); assert.equal(offset(-500, 8, 8), -8); });
test('bad visited lists are forgotten', () => { assert.deepEqual(readVisited('["hole"]'), ['hole']); for (const b of [null, '{}', '["quiet"]', '["hole","hole"]']) assert.deepEqual(readVisited(b), []); });
