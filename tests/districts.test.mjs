import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DISTRICTS, districtOf, readDistrict } from '../public/districts.js';
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
test('every room on the page is in exactly one district, and the quiet room is always there', () => { const page = [...html.matchAll(/class="pair[^"]*"[^>]*data-room="([^"]+)"/g)].map(m => m[1]), all = DISTRICTS.flatMap(d => d.rooms); assert.equal(new Set(all).size, all.length); assert.deepEqual(page.filter(r => r !== 'quiet').sort(), [...all].sort()); assert.equal(districtOf('quiet'), -1); });
test('connected rooms are neighbours', () => { for (const [a, b] of [['raland', 'spa'], ['alarm', 'booth'], ['booth', 'debate'], ['ubend', 'station'], ['map', 'nobody'], ['casino', 'arcade']]) assert.equal(districtOf(a), districtOf(b)); });
test('a bad saved district opens the map', () => { assert.equal(readDistrict('court'), 'court'); for (const b of [null, 'moon']) assert.equal(readDistrict(b), 'map'); });
