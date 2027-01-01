import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), html = read('index.html');
const guard = html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Runs the real script from the page: one page load, returning how long it waits before loading again (or null).
function load(open, saved) { let wait = null, loaded; const sessionStorage = { getItem: k => saved[k] ?? null, setItem: (k, v) => { saved[k] = String(v); }, removeItem: k => { delete saved[k]; } }; vm.runInNewContext(guard, { addEventListener: (_, f) => { loaded = f; }, document: { documentElement: { dataset: open ? { open: '1' } : {} } }, sessionStorage, location: { reload() {} }, setTimeout: (_, ms) => { wait = ms; } }); loaded(); return wait; }
test('a town that did not open loads again three times and then stops', () => { const saved = {}; assert.deepEqual([1, 2, 3, 4, 5].map(() => load(false, saved)), [2000, 4000, 8000, null, null]); });
test('a town that opened never reloads, and forgets the earlier tries', () => { const saved = {}; load(false, saved); assert.equal(load(true, saved), null); assert.deepEqual(saved, {}); });
test('the check comes before the town, and the last thing the town does is say it opened', () => { assert.ok(html.indexOf('coming.again') < html.indexOf('type="module"')); assert.match(read('main.js').trimEnd().split('\n').at(-1), /dataset\.open = '1'/); });
