import test from 'node:test';
import assert from 'node:assert/strict';
import { weigh, total, breached, readBox, sniff } from '../public/lunchbox.js';
test('five grams a letter, and 355 is a breach', () => { assert.equal(weigh('U-BEND'), 25); assert.equal(total(['hole', 'utah']), 40); assert.ok(!breached(Array(17).fill('hole'))); assert.ok(breached(Array(18).fill('hole'))); });
test('bad boxes are emptied', () => { for (const b of [null, '{}', '{"in":["quiet"],"breaches":0}', '{"in":[],"breaches":-1}']) assert.deepEqual(readBox(b), { in: [], breaches: 0 }); assert.ok(sniff(new Date(2027, 0, 1, 2, 38))); assert.ok(!sniff(new Date(2027, 0, 2, 2, 38))); });
