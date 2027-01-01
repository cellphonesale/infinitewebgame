import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BURST, coughed, hideout, grumble, readBulge } from '../public/bulge.js';
test('the lump always moves and stays behind the picture', () => {
  for (let n = 0; n < BURST; n++) {
    const a = hideout(n), b = hideout(n + 1);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 10, `shove ${n}`);
    assert.ok(a.x >= 26 && a.x < 94 && a.y >= 26 && a.y < 60);
  }
});
test('a letter every 59 shoves, and 97 different complaints', () => {
  assert.equal(coughed(58), ''); assert.equal(coughed(59), 'S'); assert.equal(coughed(485), 'S T I L L S I G');
  const all = Array.from({ length: BURST }, (_, i) => grumble(i + 1)).filter(Boolean);
  assert.equal(all.length, 97); assert.equal(new Set(all).size, 97);
  for (const bad of [null, 'x', '487', '-1']) assert.equal(readBulge(bad), 0);
  assert.ok(!/getUserMedia|mediaDevices/.test(readFileSync(new URL('../public/bulge.js', import.meta.url), 'utf8')));
});
