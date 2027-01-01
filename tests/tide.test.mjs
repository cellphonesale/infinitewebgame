import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, pass, forecast } from '../public/tide.js';
test('soup climbs 11.58% at a time, is a bowl for 36 seconds, then drains', () => {
  let s = pass(fresh(), 18.2); assert.equal(s.level, 0); s = pass(s, 0.02); assert.equal(s.level, 1158);
  let t = 18.22; while (!s.bowl) { s = pass(s, 1); t++; } assert.equal(s.level, 10000); assert.ok(t > 163 && t < 166); for (let i = 0; i < 35; i++) s = pass(s, 1); assert.ok(s.bowl); assert.deepEqual(pass(s, 1), fresh());
  assert.ok(new Set(Array.from({ length: 200 }, (_, i) => forecast(i))).size >= 100);
});
