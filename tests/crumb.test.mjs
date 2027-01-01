import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, press, boast, BOASTS, atLarge, addCrumb, readCrumbs, SEATS, LARGE } from '../public/crumb.js';
test('59 presses split one crumb into two that each need 59', () => {
  let s = fresh(), said = [], r;
  for (let i = 1; i <= 59; i++) { r = press(s, 0); s = r.state; if (r.says) said.push(r.says); assert.equal(r.split, i === 59); }
  assert.deepEqual(said, BOASTS); assert.equal(boast(55), 'I AM THE BOARD NOW'); assert.deepEqual(s, { seats: [0, 0], over: 0 });
});
test('only eight are ever on screen, the rest overflow, and never more than 2367', () => {
  let s = fresh(); for (let i = 0; i < 5000; i++) s = addCrumb(s);
  assert.equal(s.seats.length, SEATS); assert.equal(atLarge(s), LARGE); assert.deepEqual(readCrumbs(JSON.stringify(s)), s);
  for (const bad of [null, '', '{}', '[]', '{"seats":[],"over":0}', '{"seats":[60],"over":0}', '{"seats":[1],"over":9}', '{"seats":["x"],"over":0}']) assert.deepEqual(readCrumbs(bad), fresh());
});
