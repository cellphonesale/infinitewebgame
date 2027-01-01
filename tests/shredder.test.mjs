import test from 'node:test';
import assert from 'node:assert/strict';
import { first, isFoot, join, line, serve } from '../public/shredder.js';
test('tickets start at 3263, go in order, and seven socks is a foot', () => {
  let s = line(); for (const r of ['hole', 'utah', 'hole']) s = join(s, r); assert.deepEqual(s.ticket, { hole: 3263, utah: 3264 });
  s = serve(s, first(s)); assert.equal(s.socks.hole, 1); assert.equal(s.ticket.hole, 3265); assert.equal(first(s), 'utah');
  for (let i = 0; i < 13; i++) s = serve(s, first(s)); assert.ok(isFoot(s, 'hole') && isFoot(s, 'utah')); assert.equal(first(s), undefined); assert.equal(join(s, 'hole'), s);
});
