import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { score, notice, inside } from '../public/tannoy.js';
test('the score falls by 7 from 3722 and stops at nothing', () => { assert.equal(score(0), 3722); assert.equal(score(1), 3715); assert.equal(score(9999), 0); });
test('143 different notices before one repeats', () => { assert.equal(new Set(Array.from({ length: 143 }, (_, i) => notice(i))).size, 143); assert.equal(notice(0), 'PLEASE DO NOT lick the ledger'); assert.equal(notice(1), 'PLEASE DO NOT encourage the fern'); });
test('a resting mouse is noticed, and no save is ever touched', () => {
  const r = { left: 10, right: 50, top: 10, bottom: 30 };
  assert.equal(inside(r, { x: 20, y: 20 }), true); assert.equal(inside(r, { x: 60, y: 20 }), false); assert.equal(inside(r, null), false);
  assert.ok(!/localStorage|store/.test(readFileSync(new URL('../public/tannoy.js', import.meta.url), 'utf8')));
});
