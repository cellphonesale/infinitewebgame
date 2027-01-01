import test from 'node:test';
import assert from 'node:assert/strict';
import { readDesk, pressSignOut } from '../public/signin.js';

test('every fifth press signs one visitor out and the next one in', () => {
  const d = readDesk(null);
  assert.deepEqual(Array.from({ length: 10 }, () => pressSignOut(d)), [null, null, null, null, 1590, null, null, null, null, 1591]);
  assert.deepEqual(d, { visitor: 1592, socks: 0 });
});
test('a damaged save goes back to visitor 1590', () => {
  for (const bad of [null, '{', '9', '{"visitor":3,"socks":77}']) assert.deepEqual(readDesk(bad), { visitor: 1590, socks: 0 });
  assert.deepEqual(readDesk('{"visitor":1600,"socks":3}'), { visitor: 1600, socks: 3 });
});
