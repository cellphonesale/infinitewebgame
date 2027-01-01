import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL, readAffidavits, sign, statement } from '../public/nobody.js';

test('3992 strangers sign, every 37th shouts, and the last signature is yours', () => {
  let n = 0, clicks = 0, shouts = 0;
  while (n < ALL) {
    n = sign(n); clicks++;
    if (n < ALL) assert.equal(/LOVE THE GLOBE/.test(statement(n)), n % 37 === 0);
    if (/LOVE/.test(statement(n))) shouts++;
  }
  assert.equal(clicks, 3992);
  assert.equal(shouts, 107);
  assert.equal(statement(1), 'I, Dennis #1, did not build it.');
  assert.match(statement(ALL), /yours/);
  assert.equal(sign(ALL), ALL);
});
test('damaged affidavits start again at 0', () => {
  for (const bad of [null, '', 'me', '-2']) assert.equal(readAffidavits(bad), 0);
  assert.equal(readAffidavits('99999'), ALL);
});
