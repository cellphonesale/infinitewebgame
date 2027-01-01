import test from 'node:test';
import assert from 'node:assert/strict';
import { litres, letters, readBowl, tidy, UNLOCK } from '../public/ubend.js';
test('six litres a letter, and only letters count', () => {
  assert.equal(letters('BRAP! 19'), 4); assert.equal(litres(['BRAP!', 'Go in']), 48); assert.equal(litres([]), 0);
  assert.ok(litres(['a'.repeat(115)]) < UNLOCK && litres(['a'.repeat(116)]) >= UNLOCK); assert.equal(tidy('  a \n b '), 'a b');
});
test('a damaged bowl is an empty bowl', () => { for (const bad of [null, '', '{}', '{"words":[1],"gone":0}', '{"words":[],"gone":-1}']) assert.deepEqual(readBowl(bad), { words: [], gone: 0 }); assert.deepEqual(readBowl('{"words":["BRAP"],"gone":2}'), { words: ['BRAP'], gone: 2 }); });
