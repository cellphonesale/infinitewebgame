import test from 'node:test';
import assert from 'node:assert/strict';
import { LAST, ending, readLaws, selfStamp } from '../public/pleasedonot.js';
test('1133 different endings, and the last finishes the sentence', () => {
  assert.equal(new Set(Array.from({ length: LAST }, (_, i) => ending(i + 1))).size, LAST); assert.equal(ending(LAST), 'finish this sentence.');
  for (const bad of [null, 'x', '1134', '-1']) assert.equal(readLaws(bad), 0); assert.equal(readLaws('1133'), LAST);
});
test('it stamps itself at 2:10 AM on Friday only', () => { assert.ok(selfStamp(new Date(2027, 0, 1, 2, 10))); assert.equal(selfStamp(new Date(2027, 0, 1, 14, 10)), null); assert.equal(selfStamp(new Date(2027, 0, 2, 2, 10)), null); });
