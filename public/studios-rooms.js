// The nervous door, the lift, the front desk, the post room and the crew who put the signs up.
import { tally } from './studios-news.js';
// --- the lift. Every floor has one law, and it is never the same law.
export const LAWS = [
  { to: 'f-desk', name: 'Front desk', law: 'Down is down. Enjoy it while it lasts.', pull: () => [0, 900] },
  { to: 'f-office', name: 'Smaller office', law: 'Down is left.', pull: () => [-900, 0] },
  { to: 'f-press', name: 'Head of press', law: 'Everybody wants the lamp.', pull: p => [(200 - p.x) * 9, (130 - p.y) * 9], drag: 0.4 },
  { to: 'f-stunt', name: 'Stunts', law: 'Down is up. Plonk won’t come here.', pull: () => [0, -700] },
  { to: 'f-music', name: 'Furniture', law: 'Gravity arrives on the beat.', pull: (p, t) => [0, Math.floor(t * 2) % 2 ? -1500 : 1500] },
  { to: 'f-post', name: 'Post room', law: 'The air is soup. Nobody hurries.', pull: (p, t) => [Math.sin(t + p.i) * 90, Math.cos(t * 0.7 + p.i * 2) * 110], drag: 2.5 },
  { to: 'f-intern', name: 'The intern', law: 'They only move while you aren’t touching.', pull: (p, t) => [Math.cos(t) * 800, 800], shy: true },
  { to: 'f-mural', name: 'The mural', law: 'Every bump makes them bigger.', pull: () => [0, 600], grow: true },
  { to: 'f-credits', name: 'Credits', law: 'Nothing ever stops.', pull: () => [0, 0], bounce: 1.04 },
];
export const ROOM = { w: 400, h: 260 };
export const riders = n => Array.from({ length: n }, (_, i) => ({ i, x: 40 + i * 320 / (n - 1), y: 60 + i * 53 % 120, vx: (i % 2 ? 1 : -1) * (90 + i * 13), vy: 0, r: 17 + i * 5 % 9 }));
export function ride(ps, law, t, dt) {
  const keep = Math.exp(-(law.drag ?? 0) * dt), bounce = law.bounce ?? 0.78;
  for (const p of ps) {
    const [ax, ay] = law.pull(p, t); p.vx = Math.max(-620, Math.min(620, (p.vx + ax * dt) * keep)); p.vy = Math.max(-620, Math.min(620, (p.vy + ay * dt) * keep)); p.x += p.vx * dt; p.y += p.vy * dt; let bump = false;
    if (p.x < p.r) { p.x = p.r; bump = p.vx < -60; p.vx = Math.abs(p.vx) * bounce; } else if (p.x > ROOM.w - p.r) { p.x = ROOM.w - p.r; bump = p.vx > 60; p.vx = -Math.abs(p.vx) * bounce; }
    if (p.y < p.r) { p.y = p.r; bump ||= p.vy < -60; p.vy = Math.abs(p.vy) * bounce; } else if (p.y > ROOM.h - p.r) { p.y = ROOM.h - p.r; bump ||= p.vy > 60; p.vy = -Math.abs(p.vy) * bounce; }
    if (bump && law.grow) p.r = p.r > 46 ? 12 : p.r + 3;
  }
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.r + b.r - d; if (over <= 0) continue; const nx = dx / d, ny = dy / d, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2; if (v < 0) { a.vx += v * nx; a.vy += v * ny; b.vx -= v * nx; b.vy -= v * ny; } }
  for (const p of ps) { p.x = Math.max(p.r, Math.min(ROOM.w - p.r, p.x)); p.y = Math.max(p.r, Math.min(ROOM.h - p.r, p.y)); }
  return ps;
}
// --- the front desk. The first three lines are true. The rest are company policy.
const SILLY = [['One blink', 1.18], ['Air, indoor', 4], ['Looking at the anvil', 2.5], ['Not looking at the anvil', 2.6], ['Silence, unused', 9], ['Having two ears', 0.02], ['The letter Q', 1], ['Being early', 3.19], ['Being late', 3.2], ['One thought (returned)', 0], ['Shadow, medium', 6], ['Leaning', 1.4]];
export const bill = (n, { metres, seconds, hits }) => { const lines = [[`Scrolling, ${metres.toFixed(1)} metres`, metres * 0.5], [`Being here, ${seconds} seconds`, seconds * 0.01], [hits === 1 ? 'Ball, 1 hit' : `Ball, ${hits} hits`, hits * 0.25], ...[0, 1, 2].map(k => SILLY[(n * 3 + k) % SILLY.length])].map(([a, b]) => [a, Math.round(b * 100) / 100]); return { no: 3000 + n * 7, lines, total: Math.round(lines.reduce((s, l) => s + l[1], 0) * 100) / 100 }; };
// --- the post room
export const POST = [
  ['The Chair', 'INVOICE OVERDUE', 'You sat on me in March. I counted. 发票 attached. Love, the Chair.'], ['Raland', '您好', '您好, INVOICE ME. 请给我开发票。 I have done nothing yet. I would like it in writing.'],
  ['Nobody', '紧急 URGENT', '没事。 Nothing is needed. Goodbye.'], ['You, on Thursday', 'Don’t open the next one', 'I opened it. I have a goose now.'],
  ['The next one', 'Goose', 'Honk. 发票 to follow.'], ['Department of Air', '空气发票', 'One breath, used. Please return it in the original lungs.'],
  ['Out of office', 'Out of office', 'I am out of the office. I am in the vent. 我在通风管里。'], ['Raland', 'Invoice for your invoice', '发票的发票。 Eight Ralands. I have paid it myself. Please invoice me for that.'], ['Re: Re: Re:', 'Re: Re: Re: Re:', 'No.'],
];
const INK = 'stroke="#3a0f4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
export const CREW = `<svg viewBox="0 0 90 90" aria-hidden="true"><g ${INK}><path fill="#ff8f6b" d="M16 84q-6-46 28-46t30 46z"/><path fill="#ffd400" d="M18 42q2-26 26-26t27 26z"/><path fill="#ffd400" d="M12 42h66"/><circle cx="36" cy="56" r="7" fill="#fff"/><circle cx="54" cy="56" r="7" fill="#fff"/><path fill="none" d="M38 70q7 5 14 0"/><g class="hammer"><path fill="none" d="M70 70L84 44"/><path fill="#9aa7c7" d="M72 34l18 9-5 10-18-9z"/></g></g><g fill="#3a0f4a"><circle cx="37" cy="57" r="3"/><circle cx="55" cy="57" r="3"/></g></svg>`;

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = (el, f, at = 0.25) => new IntersectionObserver(e => f(e.at(-1).isIntersecting), { threshold: at }).observe(el);
  // The door bolts once, for a hand. A keyboard, or the second try, goes straight in.
  { const door = $('door'); let calm = still; const bolt = () => { calm = true; const room = innerWidth - door.getBoundingClientRect().right - 24; door.style.setProperty('--bolt', `${Math.max(-60, Math.min(230, room))}px`); door.classList.add('bolted'); $('door-says').textContent = 'Sorry. Sorry! I panic. Please come in.'; setTimeout(() => { door.classList.remove('bolted'); door.classList.add('sorry'); }, 1500); };
    door.addEventListener('pointerenter', e => { if (!calm && e.pointerType === 'mouse') bolt(); }); door.addEventListener('click', e => { if (!calm && e.detail > 0) { e.preventDefault(); bolt(); } }); }

  // The crew puts each sign up when you first get to it. Every third one goes in upside down.
  if (!still) document.querySelectorAll('.floor h2').forEach((h, i) => { h.classList.add('unbuilt'); const crew = document.createElement('span'); crew.className = 'crew'; crew.innerHTML = CREW; crew.setAttribute('aria-hidden', 'true'); const wrong = i % 3 === 1; if (wrong) h.classList.add('wrong'); let done = false; seen(h, on => { if (!on || done) return; done = true; const H = h.getBoundingClientRect(), r = [...h.querySelectorAll('.word')].at(-1).getBoundingClientRect(), end = wrong ? H.right - r.left : r.right - H.left; crew.style.left = `${Math.max(0, Math.min(end + 6, H.width - 90))}px`; h.append(crew); h.classList.replace('unbuilt', 'building'); setTimeout(() => h.classList.remove('wrong'), 2300); setTimeout(() => { crew.remove(); h.classList.remove('building'); }, wrong ? 3600 : 2400); }, 0.1); });

  // The lift
  { const c = $('cabin').getContext('2d'), box = $('shaft'), panel = $('buttons'); let at = 0, ps = riders(8), t = 0, on = false, held = false, last = 0; const keys = LAWS.map((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${i + 1}</b> ${l.name}`; b.onclick = () => go(i); panel.append(b); return b; });
    const draw = () => { c.setTransform($('cabin').width / ROOM.w, 0, 0, $('cabin').height / ROOM.h, 0, 0); c.fillStyle = `hsl(${at * 40 + 180} 90% 82%)`; c.fillRect(0, 0, ROOM.w, ROOM.h); c.lineWidth = 4; c.strokeStyle = '#3a0f4a'; if (at === 2) { c.fillStyle = '#fff200'; c.beginPath(); c.arc(200, 130, 12, 0, 7); c.fill(); c.stroke(); }
      for (const p of ps) { c.save(); c.translate(p.x, p.y); c.rotate(p.vx / 900); c.fillStyle = `hsl(${at * 40 + p.i * 47} 95% 64%)`; c.beginPath(); if (at % 3 === 0) c.arc(0, 0, p.r, 0, 7); else if (at % 3 === 1) c.roundRect(-p.r * 0.9, -p.r * 0.9, p.r * 1.8, p.r * 1.8, 7); else { c.moveTo(0, -p.r * 1.1); c.lineTo(p.r, p.r * 0.8); c.lineTo(-p.r, p.r * 0.8); c.closePath(); } c.fill(); c.stroke(); c.fillStyle = '#3a0f4a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * p.r * 0.3 + p.vx / 200, p.vy / 200, Math.max(2, p.r * 0.13), 0, 7); c.fill(); } c.restore(); } };
    const tick = now => { if (!on) return; const dt = Math.min(0.03, (now - last) / 1000); last = now; if (!(LAWS[at].shy && held)) { t += dt; ride(ps, LAWS[at], t, dt); draw(); } requestAnimationFrame(tick); };
    const settle = () => { for (let i = 0; i < 150; i++) ride(ps, LAWS[at], i / 60, 1 / 60); draw(); };
    const go = i => { keys.forEach((k, j) => k.setAttribute('aria-pressed', i === j)); $('law').textContent = `Floor ${i + 1}. ${LAWS[i].law}`; $('get-off').textContent = `Get off at ${LAWS[i].name}`; $('get-off').href = `#${LAWS[i].to}`; const change = () => { at = i; ps = riders(8); t = 0; still ? settle() : draw(); }; if (still) return change(); box.classList.add('shut'); setTimeout(() => { change(); box.classList.remove('shut'); }, 420); };
    $('lift-any').onclick = () => go((at + 1 + Math.floor(Math.random() * (LAWS.length - 1))) % LAWS.length); box.addEventListener('pointerenter', () => { held = true; }); box.addEventListener('pointerleave', () => { held = false; }); box.addEventListener('pointercancel', () => { held = false; });
    box.addEventListener('pointerdown', e => { held = true; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * ROOM.w, y = (e.clientY - r.top) / r.height * ROOM.h; for (const p of ps) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < 130) { p.vx += dx / d * 520; p.vy += dy / d * 520; } } }); box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') held = false; });
    go(0); if (!still) seen(box, v => { if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; }, 0.1); }

  // The front desk
  { let n = 0, px = 0, y = scrollY; const from = Date.now(); addEventListener('scroll', () => { px += Math.abs(scrollY - y); y = scrollY; }, { passive: true });
    $('bill').onclick = () => { const b = bill(n++, { metres: px / 3780, seconds: Math.max(1, Math.round((Date.now() - from) / 1000)), hits: tally.hits }), paper = $('receipt'); paper.hidden = false; $('receipt-no').textContent = b.no; $('receipt-lines').replaceChildren(...b.lines.map(([a, p]) => { const li = document.createElement('li'); li.append(Object.assign(document.createElement('span'), { textContent: a }), Object.assign(document.createElement('b'), { textContent: p.toFixed(2) })); return li; })); $('receipt-total').textContent = `${b.total.toFixed(2)} Ralands`; paper.classList.remove('printing'); void paper.offsetWidth; paper.classList.add('printing'); $('bill').textContent = 'Dispute it and print another'; $('door-says').textContent = `Is that ticket ${b.no}? Lovely. Go right in.`; }; }

  // The post room fills up while you read anything on the page.
  { const list = $('inbox-list'); let n = 0, unread = 0; const count = () => { $('unread').textContent = n >= POST.length ? `The post room is full. ${unread ? `${unread} unread. ` : ''}The rest is inside the game.` : `${unread} unread. More is coming.`; };
    const zh = (el, text) => { for (const part of text.split(/([\u3000-\u303f\u4e00-\u9fff]+)/)) { if (!part) continue; if (/[\u4e00-\u9fff]/.test(part)) { const s = document.createElement('span'); s.lang = 'zh-Hans'; s.textContent = part; el.append(s); } else el.append(part); } };
    const arrive = () => { if (n >= POST.length) return; const [who, about, words] = POST[n++], d = document.createElement('details'), s = document.createElement('summary'), b = document.createElement('b'), p = document.createElement('p'); d.className = 'mail new'; b.textContent = who; s.append(b); const i = document.createElement('span'); zh(i, about); s.append(i); zh(p, words); d.append(s, p); d.addEventListener('toggle', () => { if (d.open && d.classList.contains('new')) { d.classList.remove('new'); unread--; count(); } }); list.prepend(d); unread++; count(); };
    $('post-now').onclick = arrive; arrive(); arrive(); setInterval(() => { if (!document.hidden) arrive(); }, 9000); }
}
