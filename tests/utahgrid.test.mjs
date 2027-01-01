import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMES } from '../public/visits.js';
import { readTurns, roll, sign, survey } from '../public/utahgrid.js';
const spots = (dy = i => i * 150) => Object.keys(NAMES).map((id, i) => ({ id, dx: i % 2 ? 120 : -120, dy: dy(i) }));
test('no two rooms share an address, even stacked in one spot', () => { for (const s of [spots(), spots(() => 100), spots(i => -i * 90)]) { const out = survey(s); assert.equal(new Set(out.map(sign)).size, s.length); } const pile = survey(spots(() => 100)); assert.ok(pile.some(p => p.suburb) && pile.some(p => !p.suburb)); });
test('a quarter turn makes every North an East, and four turns is home', () => { assert.equal(sign({ x: -3, y: 1 }), '223 SOUTH 669 WEST'); assert.equal(sign(roll({ x: 0, y: -2 }, 1)), '0 NORTH 446 EAST'); for (const p of survey(spots())) assert.equal(sign(roll(p, 4)), sign(p)); });
test('addresses come from place and id, and saved turns are checked', () => { assert.deepEqual(survey(spots()), survey(spots())); assert.equal(readTurns('3'), 3); for (const b of [null, 'x', '-1']) assert.equal(readTurns(b), 0); });
