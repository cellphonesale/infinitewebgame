import test from 'node:test';
import assert from 'node:assert/strict';
import { lawsuit, readCase, crumbs, lonely, tilt } from '../public/plaza.js';

test('lawsuits are about the lamp, the soup or the ham', () => {
  const ids = new Set();
  for (let i = 0; i < 300; i++) { const s = lawsuit(); ids.add(s.id); assert.match(s.text, /: you will .* the (Lamp|Soup|Ham)\.$/); }
  assert.deepEqual([...ids].sort(), ['ham', 'lamp', 'soup']);
});
test('each denial costs exactly 2338 crumbs, and the third is lonely', () => {
  const at = n => readCase(JSON.stringify({ denials: n }));
  assert.deepEqual([0, 1, 2, 3].map(n => crumbs(at(n))), [0, 2338, 4676, 7014]);
  assert.deepEqual([2, 3, 4].map(n => lonely(at(n))), [false, true, true]);
});
test('apologies turn things 7 degrees, and damaged files start clean', () => {
  assert.equal(tilt(readCase('{"sorry":{"ham":3}}'), 'ham'), 21);
  for (const bad of [null, '{', '4', '{"denials":-1,"sorry":7}']) assert.deepEqual(readCase(bad), { denials: 0, sorry: { lamp: 0, soup: 0, ham: 0 } });
});
