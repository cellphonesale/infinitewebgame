import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
// Which room a thing is written in: the nearest room that opens before it.
export const roomOf = (page, id) => { const at = page.indexOf(`id="${id}"`); assert.ok(at > 0, id); const tab = page.lastIndexOf('<section id="tab-', at), pair = page.lastIndexOf(' data-room="', at); return tab > pair ? page.slice(tab).match(/id="(tab-\w+)"/)[1] : page.slice(pair).match(/data-room="(\w+)"/)[1]; };
const HOME = { copies: 'goose', 'dp-prints': 'goose', 'sp-copy': 'goose', 'goose-says': 'goose', 'dp-court': 'debate', 'sp-court': 'debate', 'dp-bang': 'debate', 'dp-burps': 'burpline', 'sp-burp': 'burpline', 'sp-claims': 'tab-raland', 'mr-album': 'tab-raland' };
test('everything a room makes is shown in that room', () => { for (const [id, room] of Object.entries(HOME)) assert.equal(roomOf(html, id), room, id); });
test('the old bug fails this: sheets written in the map’s room', () => { const tray = '<div id="copies" class="copies"></div>', old = html.replace(tray, '').replace('<p id="winks" class="winks"></p>', m => m + tray); assert.equal(roomOf(old, 'copies'), 'map'); });
