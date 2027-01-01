import test from 'node:test';
import assert from 'node:assert/strict';
import { complaint, readToast, toast } from '../public/toaster.js';
test('five visits is crunch, and each room complains once', () => {
  let s = readToast(null); for (let i = 1; i <= 7; i++) { s = toast(s, 'hole'); assert.equal(s.slices.hole, Math.min(5, i)); assert.equal(complaint(s, 'hole'), i < 5 ? null : 3342); }
  for (let i = 0; i < 5; i++) s = toast(s, 'utah'); assert.equal(complaint(s, 'utah'), 3343); assert.deepEqual(readToast(JSON.stringify(s)), s);
});
test('bad bread is thrown out', () => { for (const b of ['{}', '{"slices":{"quiet":1},"filed":[]}', '{"slices":{"hole":6},"filed":[]}', '{"slices":{"hole":5},"filed":[]}', '{"slices":{},"filed":["hole"]}']) assert.deepEqual(readToast(b), { slices: {}, filed: [] }); });
