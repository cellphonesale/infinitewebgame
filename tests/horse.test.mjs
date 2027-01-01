import test from 'node:test';
import assert from 'node:assert/strict';
import { savedHorses, comesBack, boltLegs, drawHorse, ministryHorse, inkLength } from '../public/horse.js';

test('the counter opens at 2235 and survives a damaged save', () => {
  for (const bad of [null, '', 'neigh', '12', '-1']) assert.equal(savedHorses(bad), 2235);
  assert.equal(savedHorses('2300'), 2300);
});
test('exactly one horse in every 29 comes back', () => {
  const back = Array.from({ length: 290 }, (_, i) => 2236 + i).filter(comesBack);
  assert.equal(back.length, 10);
  assert.ok(back.every((n, i) => !i || n - back[i - 1] === 29));
});
test('any scribble gets four legs, with four socks out and three back', () => {
  const socks = s => s.match(/class="sock"/g).length;
  for (const art of [ministryHorse(), [[[50, 50]]], [[[10, 10], [10, 120]]], [[[0, 60], [200, 60]]]]) {
    assert.equal(boltLegs(art).legs.length, 4);
    assert.ok(boltLegs(art).legs.every(l => l.y < boltLegs(art).floor));
    assert.equal(socks(drawHorse(art)), 4);
    assert.equal(socks(drawHorse(art, 3)), 3);
    assert.equal(drawHorse(art, 3).match(/class="leg"/g).length, 4);
    assert.ok(!/NaN|Infinity|undefined/.test(drawHorse(art)));
  }
  assert.equal(inkLength([[[0, 0], [3, 4]], [[9, 9]]]), 5);
});
