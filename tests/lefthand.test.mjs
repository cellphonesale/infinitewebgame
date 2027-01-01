import test from 'node:test';
import assert from 'node:assert/strict';
import { spot, wantsH, offer } from '../public/lefthand.js';
test('the button lands on screen and never under the pointer', () => {
  for (const [w, h] of [[375, 812], [1200, 900]]) for (let i = 0; i < 500; i++) {
    const size = { w: 190, h: 50 }, m = { x: Math.random() * w, y: Math.random() * h }, p = spot(w, h, size, m);
    assert.ok(p.x >= 8 && p.x + size.w <= w - 8 + 1e-6 && p.y >= 8 && p.y + size.h <= h - 80);
    assert.ok(m.x < p.x || m.x > p.x + size.w || m.y < p.y || m.y > p.y + size.h);
  }
});
test('H works, but not in shortcuts, held keys or typing', () => {
  const at = typing => ({ closest: () => (typing ? {} : null) });
  assert.ok(wantsH({ key: 'h', target: at(false) }) && wantsH({ key: 'H', target: at(false) }));
  for (const e of [{ key: 'j' }, { key: 'h', ctrlKey: true }, { key: 'h', metaKey: true }, { key: 'h', repeat: true }]) assert.ok(!wantsH({ ...e, target: at(false) }));
  assert.ok(!wantsH({ key: 'h', target: at(true) })); assert.notEqual(offer(true, 0), offer(false, 0));
});
