import test from 'node:test';
import assert from 'node:assert/strict';
import { readLedger, loseSock, isFriday, drape } from '../public/socks.js';

test('the ledger opens at 1477 and survives a damaged save', () => {
  for (const bad of [null, '', '{', '7', '{"missing":3}', '{"missing":"x","on":5}', 'null']) assert.deepEqual(readLedger(bad), { missing: 1477, on: {} });
  assert.deepEqual(readLedger('{"missing":1500,"on":{"lamp":2,"ham":-1}}'), { missing: 1500, on: { lamp: 2 } });
});
test('every click loses one sock, every 13th drapes one, none go back', () => {
  const l = readLedger(null), got = [];
  for (let i = 1; i <= 78; i++) {
    const id = loseSock(l, ['soup', 'ham', 'fern', 'chair', 'lamp']);
    assert.equal(l.missing, 1477 + i);
    assert.equal(!!id, i % 13 === 0);
    if (id) got.push(id);
  }
  assert.deepEqual(got, ['lamp', 'chair', 'fern', 'ham', 'soup', 'lamp']);
  assert.deepEqual(l.on, { lamp: 2, chair: 1, fern: 1, ham: 1, soup: 1 });
});
test('Friday is Friday, and piles of socks stay small', () => {
  assert.equal(isFriday(new Date(2027, 0, 1)), true);
  assert.equal(isFriday(new Date(2027, 0, 2)), false);
  assert.equal(drape(0), '');
  assert.equal(drape(2).match(/<svg/g).length, 2);
  assert.match(drape(9), /^<svg.*<b>9<\/b>$/);
});
