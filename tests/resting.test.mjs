import test from 'node:test';
import assert from 'node:assert/strict';
import { walk, pocket, readMouse, name, YEAR, RETIRES, BELLY } from '../public/resting.js';
test('a mouse ages by distance and is replaced at 65', () => {
  let m = readMouse(null), r = walk(m, YEAR - 1); assert.equal(r.mouse.age, 0); r = walk(r.mouse, 1); assert.equal(r.mouse.age, 1); assert.equal(r.retired, null);
  r = walk(pocket(r.mouse, 'repo'), YEAR * (RETIRES - 1)); assert.equal(r.retired, 1); assert.deepEqual([r.mouse.n, r.mouse.age, r.mouse.belly], [2, 0, []]); assert.equal(name(2), 'Gerald II'); assert.equal(name(14), 'Gerald XIV');
});
test('its belly holds five things, and bad saves hatch a new mouse', () => {
  let m = readMouse(null); for (let i = 0; i < 9; i++) m = pocket(m, 'hole'); assert.equal(m.belly.length, BELLY); assert.equal(pocket(m, 'ministry').belly.at(-1), 'a HOOF');
  for (const bad of ['{}', '{"n":0,"age":1,"belly":[]}', '{"n":1,"age":65,"belly":[]}']) assert.deepEqual(readMouse(bad), readMouse(null));
});
