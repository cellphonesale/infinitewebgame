import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_STAIRS, readStairs, recall, stairName, excuseFor, drawStairs } from '../public/stair.js';

test('recalling everyone: every 131st request is asleep, and it ends upstairs', () => {
  const s = readStairs(null), seen = { recalled: 0, asleep: 0 };
  assert.equal(s.present, 1);
  let result;
  while ((result = recall(s)) !== 'upstairs') { seen[result]++; assert.equal(result === 'asleep', s.asked % 131 === 0); }
  assert.equal(s.present, ALL_STAIRS);
  assert.equal(seen.recalled, 2324);
  assert.equal(seen.asleep, Math.floor(s.asked / 131));
  recall(s);
  assert.equal(s.present, ALL_STAIRS);
});
test('all 2325 colleagues have their own name and an excuse', () => {
  const names = Array.from({ length: 2325 }, (_, i) => stairName(i + 1));
  assert.deepEqual(names.slice(0, 3), ['Gary', 'Other Gary', 'Gary’s Lawyer']);
  assert.equal(new Set(names).size, 2325);
  assert.ok(names.every((n, i) => !/undefined|NaN/.test(n + excuseFor(i + 1)) && excuseFor(i + 1)));
});
test('each stair is drawn, and damaged saves reset safely', () => {
  assert.equal(drawStairs(500).match(/h-10v8/g).length, 500);
  for (const bad of [null, '{', '{"present":-4}', '7']) assert.deepEqual(readStairs(bad), { present: 1, asked: 0 });
  assert.equal(readStairs('{"present":9999,"asked":5}').present, ALL_STAIRS);
});
