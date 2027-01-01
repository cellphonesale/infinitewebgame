import test from 'node:test';
import assert from 'node:assert/strict';
import { STARE_MS, savedCountries, countryName, newStare, stare } from '../public/globe.js';
import { drawGlobe } from '../public/art.js';

const begin = () => { const s = newStare(); stare(s, true, 5, 5, 0); assert.equal(stare(s, true, 5, 5, 250), 'start'); return s; };

test('holding still for 3.783 seconds wins, and not a moment sooner', () => {
  const s = begin();
  assert.equal(STARE_MS, 3783);
  assert.equal(stare(s, true, 6, 5, 250 + 3782), null);
  assert.equal(stare(s, true, 6, 5, 250 + 3783), 'win');
  assert.equal(stare(s, true, 5, 5, 99999), null, 'no second country without leaving');
});
test('twitching or leaving early loses once', () => {
  let s = begin();
  assert.equal(stare(s, true, 15, 5, 1000), 'twitch');
  assert.equal(stare(s, true, 40, 5, 1100), null);
  s = begin();
  assert.equal(stare(s, false, 0, 0, 1000), 'twitch');
});
test('passing over the globe is free', () => {
  const s = newStare();
  for (let i = 0; i < 20; i++) assert.equal(stare(s, true, i * 5, 0, i * 30), null);
  assert.equal(stare(s, false, 200, 0, 700), null);
});
test('countries are named after furniture, and saves are checked', () => {
  assert.equal(countryName(0), 'Hamland');
  const names = Array.from({ length: 200 }, (_, i) => countryName(i));
  assert.equal(new Set(names).size, 200);
  assert.ok(names.every(n => /^(Ham|Fern|Soup|Trombon)/.test(n)));
  for (const bad of [null, '', 'ham', '-3', '1.5']) assert.equal(savedCountries(bad), 0);
  assert.equal(savedCountries('7'), 7);
  assert.ok(!/NaN|undefined/.test(drawGlobe(60)));
});
