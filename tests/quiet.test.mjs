import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIGNS, WORDS, reflect } from '../public/quiet.js';

test('only a cluster that came together and caused trouble leads to the clearest advice', () => {
  assert.equal(reflect({ signs: 6, together: 'yes', trouble: 'serious' }), 'talk');
  assert.equal(reflect({ signs: 9, together: 'no', trouble: 'serious' }), 'mention');
  assert.equal(reflect({ signs: 9, together: 'yes', trouble: 'minor' }), 'mention');
  assert.equal(reflect({ signs: 0, low: 'yes' }), 'mention');
  assert.equal(reflect({ signs: 1, trouble: 'none', low: 'no' }), 'little');
  assert.equal(reflect({}), 'little');
  assert.equal(SIGNS.length, 9);
});
test('it never tells anyone they have or do not have bipolar disorder', () => {
  for (const words of Object.values(WORDS)) assert.ok(!/you (have|don.t have|do not have|are) bipolar/i.test(words.join(' ')));
});
test('answers are never saved or sent', () => {
  const code = readFileSync(new URL('../public/quiet.js', import.meta.url), 'utf8');
  assert.ok(!/localStorage|store\.|fetch\(|sendBeacon|XMLHttp/.test(code));
});
