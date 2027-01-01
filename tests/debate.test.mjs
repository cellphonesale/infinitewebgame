import test from 'node:test';
import assert from 'node:assert/strict';
import { ENOUGH, LINES, ROUNDS, LOUDEST, fresh, burpFor, loudness, roundOf, settled, total, readCase } from '../public/debate.js';
test('burps are 1 to 459 decibels and the case ends at 3916', () => {
  assert.equal(loudness(() => 0), 1); assert.equal(loudness(() => 0.99999), LOUDEST);
  let s = fresh(), seen = new Set(); while (total(s) < ENOUGH - 1) { seen.add(roundOf(s)); s = burpFor(s, total(s) % 2 ? 'alarm' : 'booth', 1); }
  assert.equal(seen.size, ROUNDS); assert.equal(LINES.length, ROUNDS); assert.equal(settled(s), false); assert.equal(settled(burpFor(s, 'alarm', 1)), true);
  assert.equal(new Set(LINES.flat()).size, 18);
  for (const bad of [null, '{}', '{"alarm":-1,"booth":0,"appeals":0}', '{"alarm":3916,"booth":0,"appeals":0}']) assert.deepEqual(readCase(bad), { alarm: 0, booth: 0, appeals: 0 });
});

const { MOTIONS, script } = await import('../public/debate.js');
test('the seven motions say exactly their lines, in order', () => { assert.deepEqual(MOTIONS.map(m => m.lines), [
  [['FOR', 'It has its own weather.'], ['AGAINST', 'Weather is not size.'], ['FOR', 'Then why is it raining on your podium?']],
  [['FOR', 'I went up it.'], ['AGAINST', 'And where are you now?'], ['FOR', 'Upstairs. Slightly.']],
  [['FOR', 'Neigh is not an answer.'], ['AGAINST', 'It got 40 of them.'], ['FOR', 'From 41 horses. WHO IS QUIET?']],
  [['FOR', 'It saw the sock last.'], ['AGAINST', 'It saw the sock MOST.']],
  [['FOR', 'It has a postcode.'], ['AGAINST', 'Mail is not size.'], ['FOR', 'Then sign for this parcel.']],
  [['FOR', 'People have got lost in it.'], ['AGAINST', 'Confusion is not size.'], ['FOR', 'Then where is your other shoe?']],
  [['FOR', 'It casts a shadow on Tuesday.'], ['AGAINST', 'Shadows are not size.'], ['FOR', 'Then why are you whispering in the dark?']]]); });
test('each motion has its own prop, out only on its last line, and only the weather rains', () => { assert.equal(new Set(MOTIONS.map(m => m.prop)).size, 7); for (const m of MOTIONS) { const s = script(m); assert.equal(s.length, m.lines.length + 1); assert.deepEqual(s.map(x => x.prop), [...Array(s.length - 1).fill(''), m.prop]); } assert.deepEqual(MOTIONS.filter(m => m.prop === 'rain').map(m => m.asks), ['Is it large?']); });

test('only the parcel, the shoe and the dark stay behind, and every motion opens with an empty podium', async () => { const { leftover } = await import('../public/debate.js'); assert.deepEqual(MOTIONS.map(leftover).filter(Boolean), ['parcel', 'shoe', 'dark']); for (const m of MOTIONS) assert.equal(script(m)[0].prop, ''); });
