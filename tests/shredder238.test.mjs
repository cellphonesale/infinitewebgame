import test from 'node:test';
import assert from 'node:assert/strict';
import { ankle, drawSock, dry, notice, readLine, shred, solvent, unpeg } from '../public/shredder238.js';
test('notices start at 2785 and the first invoice is 61% ankle', () => { assert.match(notice(1, '3,905'), /Sock Notice 2785\..*3,905.*61% ankle/); assert.match(notice(4, '1'), /2788/); for (let i = 1; i < 300; i++) assert.ok(ankle(i) > 0 && ankle(i) < 100); });
test('every notice hangs a sock, the line stops at eight, and eight lefts is solvent', () => { let s = dry(); for (let i = 0; i < 12; i++) s = shred(s); assert.equal(s.line.length, 8); assert.equal(s.notices, 8); for (let id = 1; id <= 8; id++) { assert.ok(!solvent(s)); s = unpeg(s, id); } assert.ok(solvent(s)); assert.equal(unpeg(s, 1), s); assert.deepEqual(readLine(JSON.stringify(s)), s); });
test('socks differ and broken lines are taken down', () => { assert.equal(new Set(Array.from({ length: 8 }, (_, i) => drawSock(i + 1))).size, 8); for (const b of [null, '{}', '{"notices":1,"line":[2],"lefts":0}', '{"notices":2,"line":[1],"lefts":0}', '{"notices":2,"line":[1,1],"lefts":0}']) assert.deepEqual(readLine(b), dry()); });
