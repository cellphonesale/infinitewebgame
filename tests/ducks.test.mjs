import test from 'node:test';
import assert from 'node:assert/strict';
import { hearing, minutes, soupTime } from '../public/ducks.js';

const noon = new Date(2027, 0, 1, 12, 0), soup = new Date(2027, 0, 1, 1, 33);
test('only two correct bribes carry the motion', () => {
  const kinds = ['', 'crumb', 'compliment', 'hat'], carried = [];
  for (const g of kinds) for (const p of kinds) for (const v of kinds) {
    const offers = { Gerald: g, Pamela: p, 'Vice-Gerald': v };
    if (hearing(offers, noon).carried) carried.push([g, p, v].join());
    assert.ok(minutes(offers, noon).every(Boolean));
  }
  assert.deepEqual(carried.sort(), [',compliment,crumb', 'hat,,crumb', 'hat,compliment,']);
});
test('one quack does nothing, and three ducks is not a valid form', () => {
  assert.deepEqual(hearing({ Gerald: 'hat', Pamela: 'hat' }, noon), { valid: true, quacks: ['Gerald'], carried: false });
  assert.equal(hearing({ Gerald: 'hat', Pamela: 'compliment', 'Vice-Gerald': 'crumb' }, noon).valid, false);
});
test('Pamela has her soup on Fridays at 1:33 AM only', () => {
  assert.equal(hearing({ Gerald: 'hat', Pamela: 'compliment' }, soup).carried, false);
  assert.match(minutes({ Gerald: 'hat', Pamela: 'compliment' }, soup)[1], /SOUP/);
  assert.equal(hearing({ Gerald: 'hat', 'Vice-Gerald': 'crumb' }, soup).carried, true);
  assert.equal(soupTime(new Date(2027, 0, 1, 13, 33)), false);
  assert.equal(soupTime(new Date(2027, 0, 2, 1, 33)), false);
});
