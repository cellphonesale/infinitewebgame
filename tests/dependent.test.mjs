import test from 'node:test';
import assert from 'node:assert/strict';
import { deducted, dollars, overfed, MEALS } from '../public/dependent.js';
test('six meals cost $12.84, which is one cent too many', () => { assert.equal(dollars(deducted(1)), '$2.14'); assert.equal(dollars(deducted(MEALS)), '$12.84'); assert.equal(overfed(MEALS), 1); });
