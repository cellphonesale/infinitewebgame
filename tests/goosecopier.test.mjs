import test from 'node:test';
import assert from 'node:assert/strict';
import { honk, label, readCopier, refill } from '../public/goosecopier.js';
test('a room gains one more COPY OF each visit, up to four', () => { let s = refill(); const seen = []; for (let i = 0; i < 6; i++) { s = honk(s, 'hole'); seen.push(label('hole', s.copies.hole)); } assert.equal(seen[0], 'COPY OF HOLE'); assert.equal(seen[1], 'COPY OF COPY OF HOLE'); assert.equal(seen[5], seen[3]); assert.equal(seen[3].split('COPY OF ').length, 5); });
test('3265 sheets is 34 honks, and then the office is reset', () => { let s = refill(), n = 0; do { s = honk(s, n % 2 ? 'hole' : 'utah'); n++; assert.ok(s.toner >= 0); } while (!s.empty); assert.equal(n, 34); assert.deepEqual(Object.keys(s.copies), ['utah', 'hole']); });
test('bad copiers are refilled', () => { const s = honk(refill(), 'ducks'); assert.deepEqual(readCopier(JSON.stringify(s)), { toner: 3170, copies: { ducks: 1 } }); for (const b of [null, '{}', '{"toner":3264,"copies":{}}', '{"toner":3265,"copies":{"quiet":1}}', '{"toner":3265,"copies":{"hole":5}}']) assert.deepEqual(readCopier(b), refill()); });
