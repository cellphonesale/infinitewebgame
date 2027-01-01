import test from 'node:test';
import assert from 'node:assert/strict';
import { newDeck, handValue, blackjackPays, hiloStep, crashPoint, slotPays, roulettePays, dicePays, PLINKO, WHEEL, scratchPays, rpsPays } from '../public/casino.js';
import { readPurse, makePurse } from '../public/purse.js';
import { OPENING_DEBT, payOne, stickers, inSocks, readRepo, ROOMS } from '../public/repo.js';

const hand = (...n) => n.map(x => ({ n: x }));
test('blackjack counts aces and pays correctly', () => {
  assert.equal(new Set(newDeck().map(c => c.r + c.s)).size, 52);
  assert.equal(handValue(hand(1, 13)), 21); assert.equal(handValue(hand(1, 1, 9)), 21); assert.equal(handValue(hand(1, 9, 5)), 15);
  assert.equal(blackjackPays(hand(1, 13), hand(10, 9)), 2.5); assert.equal(blackjackPays(hand(1, 13), hand(1, 12)), 1);
  assert.equal(blackjackPays(hand(7, 7, 7), hand(1, 12)), 0); assert.equal(blackjackPays(hand(10, 10, 5), hand(10, 10, 5)), 0);
  assert.equal(blackjackPays(hand(10, 8), hand(10, 6, 9)), 2); assert.equal(blackjackPays(hand(10, 8), hand(9, 9)), 1);
});
test('no game cheats: every one pays back between 95% and 100%', () => {
  const back = {};
  let s = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) s += slotPays([a, b, c]);
  back.slots = s / 216;
  for (const bet of ['red', 'black', 'odd', 'even', 'low', 'high', '17', '0']) back[`roulette ${bet}`] = Array.from({ length: 37 }, (_, n) => roulettePays(bet, n)).reduce((x, y) => x + y) / 37;
  for (const bet of ['under', 'seven', 'over']) { let t = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) t += dicePays(bet, a + b); back[`dice ${bet}`] = t / 36; }
  back.plinko = [1, 8, 28, 56, 70, 56, 28, 8, 1].reduce((t, w, i) => t + w * PLINKO[i], 0) / 256;
  back.wheel = WHEEL.reduce((a, b) => a + b) / 12;
  back.scratch = Array.from({ length: 10000 }, (_, i) => scratchPays((i + 0.5) / 10000)).reduce((a, b) => a + b) / 10000;
  back.rps = [0, 1, 2].flatMap(a => [0, 1, 2].map(b => rpsPays(a, b))).reduce((a, b) => a + b) / 9;
  back.race = 4.85 / 5; back.coin = 1;
  for (let r = 2; r < 13; r++) back[`hilo ${r}`] = hiloStep(r, true) * (13 - r) / 12;
  const N = 20000; back.crash = Array.from({ length: N }, (_, i) => (crashPoint(() => (i + 0.5) / N) > 2 ? 2 : 0)).reduce((a, b) => a + b) / N;
  for (const [k, v] of Object.entries(back)) assert.ok(v >= 0.95 && v <= 1.0001, `${k} pays back ${v}`);
});
test('rock, paper and poop each beat one thing', () => {
  assert.deepEqual([rpsPays(1, 0), rpsPays(2, 1), rpsPays(0, 2), rpsPays(0, 1), rpsPays(1, 1)], [2, 2, 2, 0, 1]);
});
test('the purse never goes below zero and survives a damaged save', () => {
  const m = {}, p = makePurse({ get: k => m[k] ?? null, set: (k, v) => { m[k] = String(v); } });
  assert.equal(p.get(), 26); assert.equal(p.take(27), false); assert.equal(p.take(26), true); assert.equal(p.get(), 0);
  p.add(7.9); assert.equal(p.get(), 7);
  const q = makePurse({ get: () => null, set() {} }); q.take(10); assert.equal(q.get(), 16, 'works without saving');
  for (const bad of [null, '', 'x', '-5', '1.5']) assert.equal(readPurse(bad), 26);
});
test('paying the sock casino makes the debt grow, and stickers follow', () => {
  let d = readRepo(null), pays = 0;
  assert.equal(inSocks(d), '1,129'); d = payOne(d); assert.equal(inSocks(d), '1,129.33');
  d = OPENING_DEBT; while (stickers(d) < 4) { d = payOne(d); pays++; }
  assert.equal(pays, Math.ceil(4 * 1129 / 33));
  assert.equal(stickers(d * 9), ROOMS.length);
  for (const bad of [null, 'x', '5']) assert.equal(readRepo(bad), OPENING_DEBT);
});
