import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffle, card } from '../public/usher.js';
import { ml, pour } from '../public/drizzle.js';
import { ROUNDS, rent, crumbs, loser, favoured } from '../public/builders.js';
test('everybody moves one seat, and sitters who refuse keep theirs', () => {
  assert.deepEqual(shuffle(['a', 'b', 'c']), ['c', 'a', 'b']); assert.deepEqual(shuffle(['a', 'b', 'c'], ['b']), ['c', 'b', 'a']);
  assert.deepEqual(shuffle(['a'], ['a']), ['a']); assert.deepEqual(shuffle([]), []);
  assert.equal(card('hatchling', 1), 'SEAT 114: DUCK. NOT SORRY.'); assert.match(card('jar', 5), /^STANDING/); assert.equal(card('jar', 0, true), 'CONSCIENTIOUS SITTER');
});
test('ten appeals fill the jar to 1916 ml exactly', () => { let j = 0; j = pour(j); assert.equal(ml(j), '191.6 ml'); for (let i = 1; i < 10; i++) j = pour(j); assert.equal(ml(j), '1916 ml'); assert.equal(pour(j), j); });
test('seven rounds, one loser, and double rent on Friday', () => { assert.equal(ROUNDS.length, 7); assert.equal(loser(favoured(0)), 'THE MAIN BRANCH'); assert.equal(crumbs(rent(new Date(2027, 0, 1))), '69.14'); assert.equal(crumbs(rent(new Date(2027, 0, 2))), '34.57'); });
