import test from 'node:test';
import assert from 'node:assert/strict';
import { grams, owns, REPLIES, readHair } from '../public/horsehair.js';
test('the forty-first hair is a second horse', () => { assert.equal(grams(40), 1480); assert.equal(owns(40), false); assert.equal(owns(41), true); assert.equal(new Set(REPLIES).size, 7); });
test('bad hair records are combed out', () => { for (const bad of [null, '{}', '{"hairs":-1,"won":0}', '{"hairs":1.5,"won":0}']) assert.deepEqual(readHair(bad), { hairs: 0, won: 0 }); assert.deepEqual(readHair('{"hairs":5,"won":2}'), { hairs: 5, won: 2 }); });
