import test from 'node:test';
import assert from 'node:assert/strict';
import { empty, hangUp, queue, rant, readBoard, stance, thank, visit } from '../public/phonein.js';
const rooms = ['casino', 'repo', 'arcade', 'hole'];
test('the longest forgotten room calls first, and the last one visited never does', () => {
  let s = empty(); for (const r of ['hole', 'casino', 'arcade']) s = visit(s, r);
  assert.deepEqual(queue(s, rooms), ['repo', 'hole', 'casino']); assert.deepEqual(queue(thank(s, 'repo'), rooms), ['hole', 'casino', 'repo']);
});
test('sides alternate and both reach all seven levels of rage', () => { assert.equal(stance(0) + stance(1), 'FORAGAINST'); assert.equal(new Set(Array.from({ length: 14 }, (_, n) => rant('hole', n))).size, 14); assert.match(rant('hole', 6), /I AM THE HOLE AND I HAVE LAWYERS!/); });
test('hanging up fills the board, and only visiting the angriest caller settles it', () => {
  let s = visit(empty(), 'casino'); for (let i = 0; i < 6; i++) s = hangUp(s, queue(s, rooms)[0]); assert.equal(s.lines, 1328); assert.equal(s.disputed, null);
  s = hangUp(s, queue(s, rooms)[0]); assert.equal(s.lines, 1329); assert.notEqual(s.disputed, s.last); assert.deepEqual(readBoard(JSON.stringify(s)), s);
  const wrong = rooms.find(r => r !== s.disputed); assert.equal(visit(s, wrong).disputed, s.disputed); assert.deepEqual([visit(s, s.disputed).disputed, visit(s, s.disputed).lines], [null, 1322]);
});
test('bad switchboards are replaced', () => { for (const b of [null, '{}', JSON.stringify({ ...empty(), lines: 1329 }), JSON.stringify({ ...empty(), contact: ['quiet'] }), JSON.stringify({ ...empty(), last: 'toString' })]) assert.deepEqual(readBoard(b), empty()); });
