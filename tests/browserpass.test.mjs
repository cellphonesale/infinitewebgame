import test from 'node:test';
import assert from 'node:assert/strict';
import { stamp, readPass, NEEDED } from '../public/browserpass.js';
test('95 clicks reach 3515, one short, and then it resets', () => {
  let s = readPass(null), n = 0; do { s = stamp(s); n++; assert.ok(s.stamps < NEEDED); } while (!s.reset);
  assert.equal(n, 95); assert.equal(n * 37, 3515); assert.deepEqual([s.stamps, s.visa], [0, 2]);
  for (const bad of ['{}', '{"stamps":5,"visa":1}', '{"stamps":3515,"visa":1}', '{"stamps":0,"visa":0}']) assert.deepEqual(readPass(bad), { stamps: 0, visa: 1 });
});
