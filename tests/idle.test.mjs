import test from 'node:test';
import assert from 'node:assert/strict';
import { payslips, readSackings, times } from '../public/idle.js';
test('a payslip every 656 seconds of nothing', () => { assert.equal(payslips(655999), 0); assert.equal(payslips(656000), 1); assert.equal(payslips(1312000), 2); assert.equal(times(1), '1 time'); });
test('sackings survive, and damaged records start clean', () => { assert.equal(readSackings('7'), 7); for (const bad of [null, 'x', '-1', '1.5']) assert.equal(readSackings(bad), 0); });
