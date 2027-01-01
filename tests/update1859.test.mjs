import test from 'node:test';
import assert from 'node:assert/strict';
import { laters, remaining, readTown, song, TOWN } from '../public/update1859.js';
test('the time remaining only ever goes up', () => { assert.equal(remaining(0, 0), 1859); let last = 0; for (const bar of [0, 1]) for (let d = 0; d <= 100; d += 2) { const r = remaining(bar, d); assert.ok(r >= last && (d === 0 || r > last)); last = r; } });
test('Later doubles, and twelve turtlenecks are a choir', () => { assert.deepEqual([0, 1, 2, 3, 9].map(laters), [1, 2, 4, 8, 8]); assert.match(song(TOWN), /Choir/); assert.doesNotMatch(song(11), /Choir/); for (const bad of [null, 'x', '13', '-1']) assert.equal(readTown(bad), 0); assert.equal(readTown('12'), 12); });
