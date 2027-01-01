import test from 'node:test';
import assert from 'node:assert/strict';
import { mail, republics, reunify, readPost } from '../public/secession.js';
test('seven socks make a republic, and reunifying takes only those back', () => {
  let s = readPost(null); for (let i = 0; i < 6; i++) s = mail(s, 'hole'); s = mail(s, 'utah'); assert.deepEqual(republics(s), []); s = mail(mail(s, 'hole'), 'hole'); assert.deepEqual(republics(s), ['hole']);
  assert.deepEqual(readPost(JSON.stringify(s)), s); s = reunify(s); assert.deepEqual(s, { post: { utah: 1 }, burps: 237 });
  for (const b of ['{}', '{"post":{"quiet":1},"burps":0}', '{"post":{"hole":8},"burps":0}', '{"post":[],"burps":0}']) assert.deepEqual(readPost(b), { post: {}, burps: 0 });
});
