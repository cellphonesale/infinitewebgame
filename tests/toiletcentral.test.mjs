import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, flush, arrive, pounds, readStation, GERALD } from '../public/toiletcentral.js';
test('a toilet leaves, cannot be chased, and returns with one sock', () => {
  let r = flush(fresh(), 0, 1000); assert.equal(r.event, 'departs'); let s = r.state; r = flush(s, 0, 2000); assert.equal(r.event, 'chasing'); s = r.state; assert.equal(pounds(s.fines), '£3.45');
  assert.equal(arrive(s, 345999).state, s); r = arrive(s, 346000); assert.deepEqual(r.home, [0]); assert.equal(r.state.socks, 1); assert.equal(flush(r.state, 0, 346001).event, 'departs');
});
test('Gerald never goes', () => { let s = fresh(), r; for (let i = 1; i <= 400; i++) { r = flush(s, GERALD, 0); s = r.state; assert.equal(r.event, i >= 345 ? 'thinking' : 'stays'); } assert.deepEqual(s.back, [0, 0, 0, 0, 0]); });
test('a bad timetable is replaced', () => { for (const bad of [null, '{}', '{"back":[0,0,0,0,999999],"socks":0,"fines":0,"gerald":0}']) assert.deepEqual(readStation(bad, 0), fresh()); });
