import { shared, softened, sulking } from './hooks.js';
import { sulkArt } from './sulks.js';
// The Ham's hook. While the Ham is happy the hook is free, and anything on your bar can hang there. A good cut swings it, and what hangs there goes off.
export const SWUNG = 1e6;
export const readHook = raw => { try { const h = JSON.parse(raw); if (typeof h.id === 'string' && h.id.length < 400) return { id: h.id, swings: Number.isSafeInteger(h.swings) && h.swings >= 0 ? Math.min(SWUNG, h.swings) : 0 }; } catch {} return { id: '', swings: 0 }; };
// Each press hangs the next thing on your bar, and after the last one the hook is empty again.
export const next = (h, ids) => ({ ...h, id: ids[ids.indexOf(h.id) + 1] ?? '' });
export function setupHook({ store, say, pins }) {
  const $ = id => document.getElementById(id), b = $('pl-hook'); let h = readHook(store.get('hook')), at = '';
  const held = () => pins.list().find(p => p.id === h.id), save = n => { h = n; store.set('hook', JSON.stringify(h)); draw(); };
  const words = () => { const p = held(); if (sulking.has('ham')) return p ? `The Ham is on its hook. ${p.name} is on the floor, waiting for it to get down.` : 'The Ham is on its hook, and it is not getting down.'; if (!pins.list().length) return 'The Ham’s hook, empty. Pin something to your bar, and it can hang here.'; return p ? `${p.name} is on the hook. A good cut sets it off. Swings: ${h.swings.toLocaleString('en')}.` : 'The Ham’s hook, empty. Press it to hang something from your bar.'; };
  const draw = () => { b.hidden = at !== 'ham'; if (b.hidden) return; const sour = sulking.has('ham'), p = held(); b.classList.toggle('pl-dropped', sour && !!p); b.querySelector('i').innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="none" stroke="#17121f" stroke-width="3.500" stroke-linecap="round" d="M15 1v9q9 1 7 10t-13 3"/></svg>${sour ? sulkArt('ham', softened.has('ham') ? 1 : 0) : ''}${p ? pins.face(p.id) : ''}`; b.querySelector('span').textContent = words(); };
  b.onclick = () => { if (!sulking.has('ham')) save(next(h, pins.list().map(p => p.id))); say(words()); };
  addEventListener('thing', e => { at = e.detail; draw(); }); for (const k of ['sulks', 'pinned']) addEventListener(k, draw);
  addEventListener('toyed', e => { const { id, was, is } = e.detail; if (id !== 'ham' || is.run <= was.run || sulking.has('ham') || !held()) return; save({ ...h, swings: Math.min(SWUNG, h.swings + 1) }); e.detail.more = `The hook swung, and ${held().name} went off.`; b.classList.remove('pl-swung'); void b.offsetWidth; b.classList.add('pl-swung'); pins.pulse(h.id); });
  shared('hook', raw => { h = readHook(raw); draw(); });
}
