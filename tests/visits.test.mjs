import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAMES, isVisit, title, republic } from '../public/visits.js';
test('holding Enter in one room is one visit, and the quiet room never counts', () => { assert.ok(isVisit('hole', null)); assert.ok(!isVisit('hole', 'hole')); assert.ok(isVisit('hole', 'utah')); for (const r of ['quiet', 'map', 'lunch', undefined]) assert.ok(!isVisit(r, null)); });
test('every named room is on the page', () => { const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'); for (const r in NAMES) assert.ok(html.includes(`data-room="${r}"`), r); });
test('names stack and come off again', () => { const r = republic('HOLE'); assert.equal(title('a', undefined, false), 'a'); assert.equal(title('a', r, false), r); assert.equal(title('a', r, true), `Crouton (formerly ${r})`); assert.equal(title('a', undefined, true), 'Crouton (formerly a)'); });
