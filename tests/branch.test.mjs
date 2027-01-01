import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_TWIGS, savedTwigs, isAlarmTime } from '../public/branch.js';
import { twigPath, drawBranch } from '../public/art.js';

test('the branch starts with exactly 859 twigs, all of them drawn', () => {
  assert.equal(FIRST_TWIGS, 859);
  assert.equal(twigPath(859).match(/M/g).length, 859);
  assert.ok(!/NaN|undefined/.test(drawBranch(859, true)));
});
test('growing adds one twig and moves none', () => {
  assert.ok(twigPath(860).startsWith(twigPath(859)));
  assert.equal(twigPath(860).match(/M/g).length, 860);
});
test('a missing or damaged save never costs twigs', () => {
  for (const bad of [null, '', 'ham', '-4', '12', '900.5', 'Infinity']) assert.equal(savedTwigs(bad), 859);
  assert.equal(savedTwigs('1203'), 1203);
});
test('the alarm covers 1:18 and nothing else', () => {
  const hits = [];
  for (let m = 0; m < 1440; m++) if (isAlarmTime(new Date(2027, 0, 1, 0, m))) hits.push(m);
  assert.deepEqual(hits, [78, 798]);
});
