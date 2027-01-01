import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIRST_CRUMBS, readFed, lumps, burped, complaint, lumpName, drawHole, COMPLAINTS } from '../public/hole.js';

test('one lump and one degree per crumb, and press 59 burps', () => {
  assert.equal(FIRST_CRUMBS, 3816);
  for (let n = 1; n <= 118; n++) {
    assert.equal(burped(n), n === 59 || n === 118);
    assert.equal((drawHole(n).match(/class="lump"/g) || []).length, lumps(n));
    if (!burped(n)) assert.ok(drawHole(n).includes(`rotate(${n % 59} 60 40)`));
  }
});
test('every fifth press files a new complaint', () => {
  assert.deepEqual(Array.from({ length: 58 }, (_, i) => complaint(i + 1)).filter(Boolean), COMPLAINTS);
  assert.deepEqual([1, 2, 3, 4, 5].map(lumpName), ['Gerald', 'Ham', 'Trombone', 'Pamela', 'Gerald 2']);
  for (const bad of [null, 'x', '-1']) assert.equal(readFed(bad), 0);
});
test('there is no real camera', () => {
  assert.ok(!/getUserMedia|mediaDevices/.test(readFileSync(new URL('../public/hole.js', import.meta.url), 'utf8')));
});
