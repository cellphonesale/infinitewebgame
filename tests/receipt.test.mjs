import test from 'node:test';
import assert from 'node:assert/strict';
import { feed, lengthCm, nearest, readReceipt } from '../public/receipt.js';
test('twelve feedings file the return and shrink it to 12 cm', () => {
  let fed = 0, r; assert.equal(lengthCm(fed), 12);
  for (let i = 1; i <= 12; i++) { r = feed(fed); fed = r.fed; assert.equal(r.filed, i === 12); assert.equal(lengthCm(fed), i === 12 ? 12 : 12 + i); }
  for (const bad of [null, '', 'x', '12', '-1']) assert.equal(readReceipt(bad), null); assert.equal(readReceipt('0'), 0);
});
test('the sticker finds the nearest button', () => {
  const b = (left, top) => ({ left, top, right: left + 50, bottom: top + 20 });
  assert.equal(nearest([b(0, 0), b(200, 200)], { x: 190, y: 190 }), 1); assert.equal(nearest([b(0, 0), b(200, 200)], { x: 10, y: 10 }), 0); assert.equal(nearest([], { x: 0, y: 0 }), -1);
});

test('the sign gives way to anything it must not cover', async () => { const { blocked } = await import('../public/receipt.js'), r = (left, top, right, bottom) => ({ left, top, right, bottom }); assert.ok(blocked(r(0, 50, 100, 120), [r(0, 0, 400, 60)])); assert.ok(!blocked(r(0, 61, 100, 120), [r(0, 0, 400, 60)])); assert.ok(!blocked(r(0, 0, 9, 9), [])); });

test('both hungry signs obey the same list', async () => { const { NEVER } = await import('../public/receipt.js'), { readFileSync } = await import('node:fs'); for (const x of ['.tally-pair', '.wait-row', '#districts', '.quiet-pair', 'dialog']) assert.ok(NEVER.includes(x)); for (const f of ['receipt', 'dependent']) assert.match(readFileSync(new URL(`../public/${f}.js`, import.meta.url), 'utf8'), /closest\(`?\$?\{?NEVER/); });
