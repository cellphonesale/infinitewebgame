import test from 'node:test';
import assert from 'node:assert/strict';
import { steal, readSleep } from '../public/snooze.js';
test('the thirteenth visit wakes the map, and the burp number climbs', () => {
  let s = readSleep(null); for (let i = 1; i <= 26; i++) { const r = steal(s, 'hole'); assert.equal(r.woke, i === 13 ? 3290 : i === 26 ? 3291 : null, `visit ${i}`); s = { winks: r.winks, burp: r.burp, guilty: r.guilty }; }
  assert.deepEqual(s, { winks: 3066, burp: 3292, guilty: 'hole' }); assert.deepEqual(readSleep(JSON.stringify(s)), s);
  for (const b of ['{}', '{"winks":5,"burp":3290,"guilty":null}', '{"winks":3066,"burp":3290,"guilty":"quiet"}']) assert.equal(readSleep(b).winks + readSleep(b).burp, 3066 + 3290);
});
