import test from 'node:test';
import assert from 'node:assert/strict';
import { readCase, press, pay, formFor, drawCase } from '../public/suitcase.js';

test('three suitcases of 59 presses, then a sock, then it all relatches', () => {
  const c = readCase(null), forms = new Set();
  for (let round = 0; round < 2; round++) {
    const events = [];
    for (let i = 1; i <= 177; i++) {
      const r = press(c);
      if (r === 'form') forms.add(formFor(c));
      if (r === 'opened' || r === 'sock') events.push([i, r]);
      assert.ok(!/undefined|NaN/.test(drawCase(c)));
    }
    assert.deepEqual(events, [[59, 'opened'], [118, 'opened'], [177, 'sock']]);
    assert.equal(press(c), 'sock');
    pay(c);
    assert.deepEqual(c, { depth: 0, press: 0 });
  }
  assert.equal(forms.size, 33);
  assert.ok([...forms].every(f => !/undefined|\./.test(f.split(':')[0])));
});
test('damaged luggage relatches', () => {
  for (const bad of ['{', '4', '{"depth":9,"press":1}', '{"depth":1,"press":59}']) assert.deepEqual(readCase(bad), { depth: 0, press: 0 });
});
