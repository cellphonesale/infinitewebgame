import { DISTRICTS } from './districts.js';
// The 1749 Plunger Observatory, Utah's official District Unsticker.
export const FIRST = 1105, YANK_MS = 3310, CROOKED = 11.05;
export const fresh = () => ({ reports: 0, crooked: null });
export const yank = (s, rnd = Math.random) => { const pool = DISTRICTS.map(d => d.id).filter(id => id !== s.crooked); return { reports: s.reports + 1, crooked: pool[Math.floor(rnd() * pool.length)] }; };
export const report = s => { const name = DISTRICTS.find(d => d.id === s.crooked).name; return `Suction Report #${FIRST + s.reports - 1}: ${name} moved. ${name} denies it.`; };
export function readScope(raw) { try { const s = JSON.parse(raw); if (Number.isSafeInteger(s.reports) && s.reports > 0 && DISTRICTS.some(d => d.id === s.crooked)) return { reports: s.reports, crooked: s.crooked }; } catch {} return fresh(); }
export function setupPlungerScope({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), town = $('ps-town'), plunger = $('ps-plunger');
  let s = readScope(store.get('scope')), busy = false;
  const blocks = Object.fromEntries(DISTRICTS.map(d => { const b = document.createElement('b'); b.textContent = d.name; town.append(b); return [d.id, b]; }));
  const settle = () => { for (const [id, b] of Object.entries(blocks)) b.style.rotate = id === s.crooked ? `${CROOKED}deg` : ''; $('ps-says').textContent = s.reports ? report(s) : 'Every district is stuck down properly. For now.'; };
  plunger.classList.toggle('ps-friday', new Date().getDay() === 5);
  $('ps-go').onclick = () => {
    if (busy) return; busy = true; s = yank(s); store.set('scope', JSON.stringify(s)); const b = blocks[s.crooked]; for (const x of Object.values(blocks)) x.style.rotate = '';
    plunger.style.left = `${b.offsetLeft + b.offsetWidth / 2 - 22}px`; plunger.style.setProperty('--drop', `${b.offsetTop - 34}px`); $('ps-says').textContent = 'SHLOOOORP.'; burp(3);
    const move = !calm(); if (move) { plunger.classList.add('ps-down'); b.classList.add('ps-cheese'); }
    setTimeout(() => { plunger.classList.remove('ps-down'); b.classList.remove('ps-cheese'); busy = false; settle(); say(report(s)); }, move ? YANK_MS : 0);
  };
  settle();
}
