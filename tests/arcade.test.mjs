import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKY, newFlap, flapStep, flap, newWorld, mine, MINE_W, MINE_H, burpWord } from '../public/arcade.js';

test('Flappy Turd can be played for a long time, and doing nothing ends it', () => {
  for (let run = 0; run < 10; run++) {
    const s = newFlap();
    for (let i = 0; i < 120 * 60 && !s.dead; i++) {
      const p = s.pipes.find(p => p.x + SKY.pipe > SKY.x - SKY.r);
      if (s.y > p.gap + 32 && s.v > -50) flap(s);
      flapStep(s, 1 / 120);
    }
    assert.ok(s.score >= 20, `pilot only reached ${s.score}`);
  }
  const s = newFlap(); for (let i = 0; i < 400; i++) flapStep(s, 1 / 120);
  assert.equal(s.dead, true); assert.equal(s.score, 0);
});
test('mining collects blocks, stone takes two hits, and gas chains', () => {
  const w = newWorld(); assert.equal(w.length, MINE_W * MINE_H);
  const at = (t, hp) => ({ t, hp });
  const flat = Array.from({ length: 81 }, () => at('dirt', 1));
  flat[0] = at('stone', 2); assert.deepEqual(mine(flat, 0), {}); assert.deepEqual(mine(flat, 0), { stone: 1 }); assert.deepEqual(mine(flat, 0), {});
  flat[40] = at('gas', 1); flat[41] = at('gas', 1);
  assert.deepEqual(mine(flat, 40), { gas: 2, dirt: 10 });
  assert.equal(flat[40].t, 'air');
});
test('burps grow', () => { assert.ok(burpWord(5).length > burpWord(1).length); assert.match(burpWord(3), /^BU+R+P$/); });
test('every hidden fixture has its own round, in order, and the quiet room is never hidden', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const rounds = [...new Set([...html.matchAll(/data-grow="(\d+)"/g)].map(m => Number(m[1])))].sort((a, b) => a - b);
  assert.deepEqual(rounds, rounds.map((_, i) => i + 1));
  assert.ok(rounds.length >= 3); assert.ok(!/data-room="[a-z]+"[^>]* hidden/.test(html), 'every room is open from the first visit');
  for (const c of ['quiet-pair', 'casino-pair', 'repo-pair', 'arcade-pair']) assert.ok(!new RegExp(`class="pair ${c}"[^>]*data-grow`).test(html), c);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate ids');
});
