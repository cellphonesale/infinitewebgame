import test from 'node:test';
import assert from 'node:assert/strict';
import { deducted, dollars, overfed, MEALS } from '../public/dependent.js';
test('six meals cost $12.84, which is one cent too many', () => { assert.equal(dollars(deducted(1)), '$2.14'); assert.equal(dollars(deducted(MEALS)), '$12.84'); assert.equal(overfed(MEALS), 1); });

// Buttons that behave like the real ones, without a page.
import { tagger, choose } from '../public/dependent.js';
class Button extends EventTarget { constructor(label) { super(); this.label = label; this.names = new Set(); this.attrs = {}; this.isConnected = true; this.disabled = false; const n = this.names; this.classList = { add: c => n.add(c), remove: c => n.delete(c), contains: c => n.has(c) }; } getAttribute(k) { return this.attrs[k] ?? null; } setAttribute(k, v) { this.attrs[k] = v; } removeAttribute(k) { delete this.attrs[k]; } click() { this.dispatchEvent(new Event('click')); } }
const signed = list => list.filter(b => b.names.has('tagged'));
test('the renamed button still does its own job, and feeds the pet once', () => { let jobs = 0, meals = 0; const b = new Button('Haggle'), t = tagger(() => meals++); b.addEventListener('click', () => jobs++); t.put(b); b.click(); b.click(); assert.deepEqual([jobs, meals], [2, 1]); });
test('the old label comes back after feeding and after leaving', () => { const b = new Button('Haggle'), t = tagger(() => {}); b.attrs['aria-describedby'] = 'mine'; t.put(b); assert.equal(b.attrs['aria-describedby'], 'mine tagged-says'); b.click(); assert.deepEqual([b.label, b.attrs['aria-describedby'], b.names.size], ['Haggle', 'mine', 0]); delete b.attrs['aria-describedby']; t.put(b); t.off(); assert.deepEqual([b.attrs, b.names.size, t.on], [{}, 0, null]); });
test('only one button is renamed at a time', () => { const all = ['a', 'b', 'c'].map(x => new Button(x)), t = tagger(() => {}); for (const b of [...all, all[0], all[0]]) { t.put(b); assert.deepEqual(signed(all), [b]); } });
test('a redraw gets the sign back once, and a dead button loses it', () => { let meals = 0; const b = new Button('x'), t = tagger(() => meals++), yes = () => true; t.put(b); b.names.clear(); t.check(yes); t.check(yes); assert.ok(b.names.has('tagged')); b.click(); assert.equal(meals, 1); for (const kill of [x => { x.isConnected = false; }, x => { x.disabled = true; }]) { const d = new Button('y'); t.put(d); kill(d); t.check(yes); assert.deepEqual([t.on, d.names.size], [null, 0]); } });
test('a room with no button gives it nothing, and the next room feeds it', () => { const t = tagger(() => {}), b = new Button('Claim a bag'); t.put(choose([])); assert.equal(t.on, null); t.put(choose([b], b)); assert.equal(t.on, b); });
test('it avoids the button you just pressed when there is another', () => { const a = {}, b = {}; for (let i = 0; i < 20; i++) assert.equal(choose([a, b], a), b); });
import { fits } from '../public/dependent.js';
test('the sign only goes where its words fit', () => { assert.ok(fits(104, 190) && fits(190, 26)); assert.ok(!fits(60, 44) && !fits(120, 26)); });
