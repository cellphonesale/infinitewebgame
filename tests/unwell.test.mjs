import test from 'node:test';
import assert from 'node:assert/strict';
import { EPISODES, episodeDealer } from '../public/unwell.js';
import { OWED, readMinutes, stow } from '../public/alarm.js';

test('every episode happens before any repeats, and never twice running', () => {
  for (let run = 0; run < 200; run++) {
    const deal = episodeDealer(), seen = Array.from({ length: EPISODES.length * 4 }, deal);
    for (let i = 0; i < 4; i++) assert.equal(new Set(seen.slice(i * EPISODES.length, (i + 1) * EPISODES.length)).size, EPISODES.length);
    assert.ok(seen.every((e, i) => !i || e !== seen[i - 1]));
  }
});
test('the alarm clock fills to exactly 438 and stops', () => {
  assert.equal(OWED, 438);
  assert.equal(stow(0, 1), 1);
  assert.equal(stow(100, 9), 109);
  assert.equal(stow(435, 9), 438);
  for (const bad of [null, '', 'late', '-9']) assert.equal(readMinutes(bad), 0);
  assert.equal(readMinutes('9000'), 438);
});
