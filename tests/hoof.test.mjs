import test from 'node:test';
import assert from 'node:assert/strict';
import { readMuseum, collect, hoofWatcher, isCuratorTime } from '../public/hoof.js';

test('only a new button under a still mouse is a hoof', () => {
  const w = hoofWatcher();
  assert.equal(w('a', true), null, 'moved onto it on purpose');
  assert.equal(w('a', false), null);
  assert.equal(w('b', false), 'hoof');
  assert.equal(w('b', false), null, 'counted once');
  assert.equal(w('b', true), 'withdrawn');
  assert.equal(w(null, false), null);
  assert.equal(w('c', false), 'hoof');
});
test('exhibits count up from 2688, five are kept, and the wing fills once', () => {
  const m = readMuseum(null), noon = new Date(2027, 0, 1, 12);
  const got = Array.from({ length: 7 }, () => collect(m, 'FLUSH', noon));
  assert.equal(got[0].card, "Exhibit 2688: Hoof, resting on 'FLUSH'. Did not mean it.");
  assert.deepEqual(got.map(g => g.full), [false, false, false, false, true, false, false]);
  assert.equal(m.shelf.length, 5);
  assert.match(m.shelf[4], /^Exhibit 2694/);
});
test('the night curator signs on Fridays at 1:47 AM, and damaged museums reopen', () => {
  assert.equal(isCuratorTime(new Date(2027, 0, 1, 1, 47)), true);
  assert.equal(isCuratorTime(new Date(2027, 0, 1, 13, 47)), false);
  assert.equal(isCuratorTime(new Date(2027, 0, 2, 1, 47)), false);
  assert.match(collect(readMuseum(null), 'x', new Date(2027, 0, 1, 1, 47)).card, /night curator/);
  for (const bad of ['{', '4', '{"total":-2,"shelf":9}']) assert.deepEqual(readMuseum(bad), { total: 0, shelf: [] });
});
