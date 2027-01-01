import test from 'node:test';
import assert from 'node:assert/strict';
import { RING_MS, readCorner, ring, apologise } from '../public/friday.js';

test('complaints count up from 3633 and only five are kept', () => {
  const c = readCorner(null);
  assert.equal(RING_MS, 118000);
  for (let i = 0; i < 7; i++) ring(c, 'THE STOMACH');
  assert.deepEqual(c.list.map(x => x.no), [3635, 3636, 3637, 3638, 3639]);
  ring(readCorner(null), 'x');
  const first = readCorner(null); ring(first, 'THE MOUTH');
  assert.equal(first.list[0].text, 'THE MOUTH: You left at an angle.');
});
test('each apology forgives one, every 7th causes panic, and idle apologies count for nothing', () => {
  const c = readCorner(null), got = [];
  assert.equal(apologise(c), null);
  for (let i = 0; i < 14; i++) { ring(c, 'x'); got.push(apologise(c)); assert.equal(apologise(c), null); }
  assert.deepEqual(got.map((g, i) => g === 'panic' ? i + 1 : 0).filter(Boolean), [7, 14]);
});
test('a damaged corner starts again', () => {
  for (const bad of ['{', '2', '{"next":1,"list":[1]}']) assert.deepEqual(readCorner(bad), { next: 3633, sorry: 0, list: [] });
});
