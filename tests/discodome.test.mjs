import test from 'node:test';
import assert from 'node:assert/strict';
import { licence, readChair, CHAIR_MS } from '../public/discodome.js';
test('licences start at DD-1155 and chairs are remembered', () => { assert.equal(licence(0), 'DANCE LICENCE DD-1155'); assert.equal(licence(3), 'DANCE LICENCE DD-1158'); assert.equal(CHAIR_MS, (2 * 60 + 38) * 1000); assert.equal(readChair('3'), 3); for (const b of [null, 'x', '-1']) assert.equal(readChair(b), 0); });
