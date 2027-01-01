import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMES } from '../public/visits.js';
import { due, placard, readHorse, reclassify, tag } from '../public/acquisition.js';
const ids = Object.keys(NAMES);
test('every building has its own tag from HM-2946', () => { assert.equal(tag(ids[0]), 'HM-2946'); assert.equal(new Set(ids.map(tag)).size, ids.length); assert.equal(placard(ids[0], null), 'NOT A HORSE. Confidence 61%. Do not feed.'); });
test('only the museum is a disputed building', () => { assert.deepEqual(ids.filter(r => placard(r, null).includes('BUILDING (disputed)')), ['museum']); });
test('one horse at 100%, and everybody else apologises to it', () => { assert.match(placard('hole', 'hole'), /^HORSE\. Confidence 100%/); for (const r of ids.filter(r => r !== 'hole')) { assert.match(placard(r, 'hole'), /HOLE\.$/); assert.ok(!placard(r, 'hole').includes('100%')); } });
test('the museum is never the horse, and it happens on Fridays at 2:50 AM', () => { for (let i = 0; i < 20; i++) assert.ok(!['museum', 'hole'].includes(reclassify(['museum', 'hole', 'utah', 'ducks'], 'hole', () => i / 20))); assert.ok(due(new Date(2027, 0, 1, 2, 50)) && !due(new Date(2027, 0, 1, 14, 50))); for (const b of [null, 'museum', 'quiet', 'toString']) assert.equal(readHorse(b), null); });
