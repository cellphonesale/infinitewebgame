import test from 'node:test';
import assert from 'node:assert/strict';
import { overlaps, label, headroom } from '../public/pile.js';
import { spot } from '../public/lefthand.js';
import { scoot, HOP } from '../public/witness.js';
test('wandering buttons stay off the puzzle on a phone', () => {
  for (const room of [{ x: 7, y: 380, w: 360, h: 250 }, { x: 7, y: 0, w: 360, h: 255 }]) {
    let p = { x: 12, y: 690 };
    for (let i = 0; i < 1500; i++) {
      const s = spot(375, 812, { w: 190, h: 50 }, { x: -999, y: -999 }, Math.random, room);
      assert.ok(!overlaps({ ...s, w: 190, h: 50 }, room));
      const q = scoot(p, { w: 220, h: 690 }, Math.random, { w: 140, h: 44 }, room);
      assert.ok(!overlaps({ ...q, w: 140, h: 44 }, room)); assert.ok(q.x >= 0 && q.y >= 0 && q.x <= 220 && q.y <= 690);
      p = q;
    }
  }
});
test('the pile says how big it is', () => { assert.match(label(2, false), /SQUASH THE PILE \(2\)/); assert.match(label(5, true), /UNSQUASH/); assert.equal(HOP, 127); });
test('the pile leaves the puzzle alone', () => {
  const side = { x: 26, w: 250 };
  assert.ok(headroom(690, side, { x: 7, y: 380, w: 360, h: 250 }) < 130); assert.equal(headroom(690, side, { x: 7, y: 0, w: 360, h: 250 }), 400);
  assert.equal(headroom(690, { x: 900, w: 222 }, { x: 90, y: 400, w: 540, h: 300 }), Infinity);
});
