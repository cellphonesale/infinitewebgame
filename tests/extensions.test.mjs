import test from 'node:test';
import assert from 'node:assert/strict';
import { book, extension, grievance, readBook, everyone } from '../public/extensions.js';
import { NAMES } from '../public/visits.js';
test('rooms get extensions from 1500 and keep them', () => { let l = []; for (const r of ['hole', 'utah', 'hole', 'ducks']) l = book(l, r); assert.deepEqual(l.map(r => extension(l, r)), [1500, 1501, 1502]); });
test('every room has its own three-line grievance', () => { const all = Object.keys(NAMES).map(r => grievance(r, 0)); assert.ok(all.every(g => g.length === 3)); assert.equal(new Set(all.map(g => g.join())).size, all.length); });
test('bad phone books are replaced, and everyone calls on Friday at 2:34', () => { for (const b of [null, '{}', '{"list":["hole","hole"],"missed":0}', '{"list":["quiet"],"missed":0}']) assert.deepEqual(readBook(b), { list: [], missed: 0 }); assert.ok(everyone(new Date(2027, 0, 1, 14, 34))); assert.ok(!everyone(new Date(2027, 0, 3, 14, 34))); });
