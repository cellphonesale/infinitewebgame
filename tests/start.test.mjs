import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { browser, serve, w } from './play/lib.mjs';
// The other tests read the parts. This one opens the page. If one script dies on the way in, nothing may be published.
const skip = existsSync('/usr/bin/brave') ? false : 'needs Brave';
const P = (id, wires = []) => ({ id, name: id, wires }), W = to => ({ to, name: 'x', fired: 3, press: false });
const SAVES = {
  fresh: [{}, []],
  old: [{ wires: { pins: [P('train', [W('#b362')])] }, mailroom: { inbox: [1], next: 2, under: 0, open: null, stock: [3], machine: null, runs: 0, kept: 0, album: [], due: {}, done: {}, stamped: false, flipped: false } }, ['train']],
  'pins missing': [{ wires: {} }, []],
  'pins not a list': [{ wires: { pins: 'five' } }, []],
  'seven pins': [{ wires: { pins: [0, 1, 2, 3, 4, 5, 6].map(i => P(`floor:${i}`)) } }, ['floor:0', 'floor:1', 'floor:2', 'floor:3', 'floor:4']],
  'the same pin twice': [{ wires: { pins: [P('train'), P('train'), P('globe'), null, P('nonsense')] } }, ['train', 'globe']],
  'a pin and a wire to nowhere': [{ wires: { pins: [P('el:#gone-forever', [W('#also-gone')]), P('train', [W('#also-gone')])] } }, ['el:#gone-forever', 'train']],
};
test('the page starts, at phone width and desktop, from every kind of save', { skip, timeout: 170000 }, async () => {
  const root = new URL('..', import.meta.url).pathname, dir = mkdtempSync(`${tmpdir()}/start-`), port = 20000 + process.pid % 20000, s = await serve(port, () => root), b = await browser(dir, port + 1);
  try {
    for (const [W_, H] of [[360, 640], [1280, 800]]) for (const [name, [save, want]] of Object.entries(SAVES)) {
      const at = `${name}, ${W_} wide`; await b.cdp('Emulation.setDeviceMetricsOverride', { width: W_, height: H, deviceScaleFactor: 1, mobile: W_ < 1000 });
      const { result } = await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `if (!sessionStorage.seeded) { localStorage.clear(); localStorage.setItem('coming.arrivals', '9'); for (const [k, v] of Object.entries(${JSON.stringify(save)})) localStorage.setItem('coming.' + k, JSON.stringify(v)); sessionStorage.seeded = 1; }` });
      await b.ev('sessionStorage.clear()'); await b.cdp('Page.navigate', { url: `http://127.0.0.1:${port}/?${encodeURIComponent(at)}` }); for (let i = 0; i < 40 && !(await b.ev(`return document.querySelectorAll('.wire-add').length`)); i++) await w(150); await w(300);
      const got = await b.ev(`const $ = id => document.getElementById(id), w = ms => new Promise(r => setTimeout(r, ms)), o = {}; o.pins = [...document.querySelectorAll('.wire-chip')].map(x => x.dataset.pin); o.count = $('wire-open').querySelector('b').textContent; o.flies = document.querySelectorAll('.mr-fly').length; o.tray = $('mr-tray').children.length; $('wire-open').click(); o.panel = !$('wire-panel').hidden && $('wire-panel').getClientRects().length > 0; $('wire-open').click(); o.tabs = []; for (const t of document.querySelectorAll('#tabbar [data-tab]')) { t.click(); await w(60); const v = t.dataset.tab === 'home' ? $('town') : $('tab-' + t.dataset.tab); o.tabs.push(!!v && v.getClientRects().length > 0); if (t.dataset.tab === 'more') { o.loose = []; for (const q of ['.exit', '.crumb', '#latch']) { const e = document.querySelector(q); e?.scrollIntoView({ block: 'center', behavior: 'instant' }); await w(120); const r = e?.getBoundingClientRect(), top = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!r || r.width < 44 || r.height < 44 || r.left < 0 || r.right > innerWidth || !(e.contains(top))) o.loose.push(q); } } } return o;`);
      assert.deepEqual(b.broke(), [], `${at}: the page threw`); assert.ok(got, `${at}: nothing answered`); assert.deepEqual(got.pins, want, at); assert.equal(got.count, String(want.length), at); assert.equal(got.flies, 5, at); assert.ok(got.tray > 0 && got.panel, at); assert.ok(got.tabs.length === 5 && got.tabs.every(Boolean), `${at}: tabs ${got.tabs}`); assert.deepEqual(got.loose, [], `${at}: missing under More`);
      await b.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: result.identifier });
    }
    // Caught, and the page reloaded before the next one has drifted in.
    const purse = () => b.ev(`return Number(JSON.parse(localStorage.getItem('coming.raland') ?? '{}').pocket ?? 0)`), before = await purse(); await b.ev(`const f = document.querySelector('.mr-fly'); f.click(); f.click(); location.reload()`); await w(2500); assert.equal(await purse() - before, 1, 'a catch cut off by a reload pays once'); await w(1200); assert.equal(await purse() - before, 1);
  } finally { await b.close(); s.close(); rmSync(dir, { recursive: true, force: true }); }
});
