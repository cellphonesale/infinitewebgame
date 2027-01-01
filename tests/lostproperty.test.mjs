import test from 'node:test';
import assert from 'node:assert/strict';
import { HELD, readHeld, claim, brap, clerkAway } from '../public/lostproperty.js';
test('the count starts at 3946 and a save can never lower it', () => { for (const bad of [null, 'x', '3', '-9', '3946.5']) assert.equal(readHeld(bad), HELD); assert.equal(readHeld('4000'), 4000); });
test('every claim has three different BRAPs and one is right', () => { for (let i = 0; i < 300; i++) { const c = claim(); assert.equal(new Set(c.options.map(brap)).size, 3); assert.ok(c.options.includes(c.right)); } });
test('the clerk is away at 2:08 on Fridays only', () => { assert.ok(clerkAway(new Date(2027, 0, 1, 14, 8))); assert.ok(!clerkAway(new Date(2027, 0, 1, 14, 9))); assert.ok(!clerkAway(new Date(2027, 0, 2, 14, 8))); });
