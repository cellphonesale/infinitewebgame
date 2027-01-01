import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, grudges, readDocket, record, ruling, script } from '../public/complaints.js';
test('cases are numbered from 2378 and have three rounds', () => { assert.equal(readDocket(null).next, 2378); assert.equal(script(2378)[1], 'I HAVE NO ROOF.'); assert.ok(CASES.every(c => c.length === 3)); assert.equal(script(2378 + CASES.length), script(2378)); });
test('either side can lose, and a grudge counts both ways', () => {
  assert.equal(ruling('hole', 'utah', () => 0).loser, 'utah'); assert.equal(ruling('hole', 'utah', () => 0.9).loser, 'hole');
  let s = readDocket(null); for (const r of [0, 0, 0.9]) s = record(s, ruling('hole', 'utah', () => r)); s = record(s, ruling('ducks', 'hole', () => 0)); assert.equal(s.next, 2382); assert.deepEqual(grudges(s)[0], { a: 'hole', b: 'utah', won: { hole: 2, utah: 1 } }); assert.deepEqual(readDocket(JSON.stringify(s)), s);
});
test('bad dockets are thrown out', () => { for (const b of ['{}', '{"next":5,"wins":{}}', '{"next":2378,"wins":{"hole>hole":1}}', '{"next":2378,"wins":{"quiet>hole":1}}', '{"next":2378,"wins":{"hole>utah":0}}']) assert.deepEqual(readDocket(b), { next: 2378, wins: {} }); });
