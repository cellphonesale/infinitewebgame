import { h, LOAN } from './purse.js';
// Casino de la Poo. Every game is decided by a fair random number and keeps about 3% for the House.
const any = (n, rnd) => Math.floor(rnd() * n);
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
// Somebody from the town may take the last lane. Until they exist it belongs to A Chair.
export const guest = { name: '', note: '' };
// What a horse says when you touch its lane. Filled in by depth.js.
export const stable = { raced: () => {}, talk: k => k, card: k => k };
export const newDeck = (rnd = Math.random) => {
  const d = ['♠', '♥', '♦', '♣'].flatMap(s => RANKS.map((r, i) => ({ r, s, n: i + 1 })));
  for (let i = d.length - 1; i > 0; i--) { const j = any(i + 1, rnd); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
};
export function handValue(hand) {
  let total = hand.reduce((t, c) => t + Math.min(10, c.n), 0);
  if (hand.some(c => c.n === 1) && total + 10 <= 21) total += 10;
  return total;
}
// What a finished blackjack hand pays back per sock staked.
export function blackjackPays(you, dealer) {
  const y = handValue(you), d = handValue(dealer), yb = y === 21 && you.length === 2, db = d === 21 && dealer.length === 2;
  if (y > 21) return 0;
  if (yb || db) return yb && db ? 1 : yb ? 2.5 : 0;
  return d > 21 || y > d ? 2 : y === d ? 1 : 0;
}
// A tie in higher-or-lower is redrawn, so the chance is out of the 12 other ranks.
export const hiloStep = (rank, higher) => { const good = higher ? 13 - rank : rank - 1; return good ? 0.97 * 12 / good : 0; };
export const crashPoint = (rnd = Math.random) => Math.max(1, Math.floor(97 / (1 - rnd())) / 100);
export const crashAt = seconds => Math.exp(seconds * 0.16);
export const REEL = ['💩', '🧦', '🐴', '🦆', '🌽', '🍖'];
export const slotPays = r => (r[0] === r[1] && r[1] === r[2] ? (r[0] === 0 ? 60 : 12) : new Set(r).size === 2 ? 1 : 0);
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export function roulettePays(bet, n) {
  if (/^\d+$/.test(bet)) return Number(bet) === n ? 36 : 0;
  if (n === 0) return 0;
  return { red: REDS.has(n), black: !REDS.has(n), odd: n % 2 === 1, even: n % 2 === 0, low: n < 19, high: n > 18 }[bet] ? 2 : 0;
}
export const dicePays = (bet, total) => (bet === 'seven' ? (total === 7 ? 5.8 : 0) : (bet === 'under' ? total < 7 : total > 7) ? 2.33 : 0);
export const PLINKO = [10, 3, 1.2, 0.7, 0.5, 0.7, 1.2, 3, 10];
export const WHEEL = [0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 2.5];
export const scratchPays = u => (u < 0.02 ? 10 : u < 0.08 ? 5 : u < 0.23 ? 2 : u < 0.42 ? 1 : 0);
export const rpsPays = (you, house) => [1, 2, 0][(you - house + 3) % 3];
const later = (ms, f) => setTimeout(f, ms);
const row = (...kids) => h('div', { className: 'play-row' }, ...kids);
const big = text => h('p', { className: 'play-big', textContent: text });
const cardEl = c => h('span', { className: `card${'♥♦'.includes(c.s) ? ' red' : ''}`, textContent: c.r + c.s });
const btn = (text, onclick) => h('button', { type: 'button', className: 'plain', textContent: text, onclick });

// For games that are over in one go: take the stake, show something, pay out.
function oneShot(ctx, buttons, play) {
  return () => {
    const stake = ctx.take();
    if (!stake) return;
    buttons().forEach(b => { b.disabled = true; });
    play((pays, text) => { ctx.pay(stake, pays, text); buttons().forEach(b => { b.disabled = false; }); });
  };
}
const within = el => () => [...el.querySelectorAll('.play-row button')];

export const GAMES = [
  { id: 'coin', icon: '🪙', name: 'Coin Flip', about: 'One side is a poop. The other side is also a poop, but facing away. Pays 2 to 1, minus nothing. The House is tired.', build(el, ctx) {
    const face = big('💩'), flip = pick => oneShot(ctx, within(el), done => {
      const up = any(2, Math.random); face.classList.add('spin');
      later(700, () => { face.classList.remove('spin'); face.textContent = up ? '💩' : '🍑'; done(pick === up ? 2 : 0, up ? 'Poop side up.' : 'Facing away.'); });
    });
    el.append(face, row(btn('Poop', flip(1)), btn('Facing away', flip(0))));
  } },
  { id: 'hilo', icon: '🔼', name: 'Higher or Lower Burp', about: 'Steve Crumbs deals burps, measured 1 to 13. Guess the next one. Winnings stack until you stop or he disagrees.', build(el, ctx) {
    let stake = 0, mult = 1, card = { ...newDeck()[0] };
    const show = h('div', { className: 'cards' }), pot = h('p'), up = btn('', () => guess(true)), down = btn('', () => guess(false)), cash = btn('', () => stop());
    const draw = () => {
      show.replaceChildren(h('span', { className: 'card burp-card', textContent: `B${'U'.repeat(card.n)}RP ${card.n}` }));
      pot.textContent = stake ? `Riding: ${Math.floor(stake * mult)} socks` : 'Pick a direction to begin.';
      up.textContent = `Higher (x${hiloStep(card.n, true).toFixed(2)})`; down.textContent = `Lower (x${hiloStep(card.n, false).toFixed(2)})`;
      up.disabled = card.n === 13; down.disabled = card.n === 1;
      cash.hidden = !stake || mult === 1; cash.textContent = `Take ${Math.floor(stake * mult)}`;
    };
    const guess = higher => {
      if (!stake) { stake = ctx.take(); mult = 1; if (!stake) return; }
      const was = card.n; let next;
      do next = newDeck()[0]; while (next.n === was);
      card = next; ctx.burp(Math.ceil(next.n / 3), true);
      if (higher ? next.n > was : next.n < was) { mult *= hiloStep(was, higher); ctx.msg('Correct. Steve Crumbs says: one more burp.'); }
      else { ctx.pay(stake, 0, `That burp was a ${next.n}.`); stake = 0; }
      draw();
    };
    const stop = () => { if (stake) { const s = stake; stake = 0; ctx.pay(s, mult, 'You walked away.'); mult = 1; draw(); } };
    el.append(show, pot, row(up, down, cash)); draw();
    return stop;
  } },
  { id: 'blackjack', icon: '🃏', name: 'Blackjack', about: 'Get nearer 21 than the dealer without going over. The dealer stops at 17. A natural pays 3 to 2.', build(el, ctx) {
    let deck, you = [], dealer = [], stake = 0;
    const d = h('div', { className: 'cards' }), y = h('div', { className: 'cards' }), dl = h('p'), yl = h('p');
    const deal = btn('Deal', () => { stake = ctx.take(); if (!stake) return; deck = newDeck(); you = [deck.pop(), deck.pop()]; dealer = [deck.pop(), deck.pop()]; if (handValue(you) === 21 || handValue(dealer) === 21) finish(); else draw(); });
    const hit = btn('Hit', () => { you.push(deck.pop()); if (handValue(you) >= 21) finish(); else draw(); });
    const stand = btn('Stand', () => finish());
    const dbl = btn('Double', () => { if (!ctx.extra(stake)) return; stake *= 2; you.push(deck.pop()); finish(); });
    const draw = () => {
      const on = stake > 0;
      d.replaceChildren(...dealer.map((c, i) => (on && i ? h('span', { className: 'card back', textContent: '💩' }) : cardEl(c))));
      y.replaceChildren(...you.map(cardEl));
      dl.textContent = dealer.length ? `Dealer (Gerald): ${on ? '?' : handValue(dealer)}` : 'Gerald is dealing. Gerald is a duck.';
      yl.textContent = you.length ? `You: ${handValue(you)}` : '';
      deal.hidden = on; hit.hidden = stand.hidden = !on; dbl.hidden = !on || you.length !== 2;
    };
    const finish = () => {
      if (!stake) return;
      if (handValue(you) <= 21 && !(you.length === 2 && handValue(you) === 21)) while (handValue(dealer) < 17) dealer.push(deck.pop());
      const s = stake, pays = blackjackPays(you, dealer); stake = 0; draw();
      ctx.pay(s, pays, handValue(you) > 21 ? 'Bust. You are mostly cards now.' : `${handValue(you)} against ${handValue(dealer)}.`);
    };
    el.append(dl, d, yl, y, row(deal, hit, stand, dbl)); draw();
    return finish;
  } },
  { id: 'crash', icon: '🎈', name: 'Crash', about: 'The poop balloon rises. Let go before it bursts. It always bursts.', build(el, ctx) {
    let stake = 0, began, bursts, timer;
    const num = big('x1.00'), sky = h('div', { className: 'sky' }, h('span', { className: 'balloon', textContent: '💩' }));
    const go = btn('Launch', () => { stake = ctx.take(); if (!stake) return; began = performance.now(); bursts = crashPoint(); go.hidden = true; out.hidden = false; ctx.msg('It is rising.'); timer = setInterval(tick, 50); tick(); });
    const out = btn('LET GO', () => stop()); out.hidden = true;
    const now = () => crashAt((performance.now() - began) / 1000);
    const end = () => { clearInterval(timer); stake = 0; go.hidden = false; out.hidden = true; };
    const tick = () => {
      const m = now();
      if (m >= bursts) { const s = stake; num.textContent = `BURST x${bursts.toFixed(2)}`; sky.firstChild.style.bottom = '4px'; end(); return ctx.pay(s, 0, 'It went everywhere.'); }
      num.textContent = `x${m.toFixed(2)}`; sky.firstChild.style.bottom = `${Math.min(78, Math.log(m) * 38)}%`;
    };
    const stop = () => { if (!stake) return; const m = now(); if (m >= bursts) return tick(); const s = stake; end(); ctx.pay(s, Math.floor(m * 100) / 100, `You let go at x${m.toFixed(2)}. It would have burst at x${bursts.toFixed(2)}.`); };
    el.append(num, sky, row(go, out));
    return stop;
  } },
  { id: 'slots', icon: '🎰', name: 'Slots', about: 'Three poops pays 60. Any other three pays 12. A pair gives your socks back, slightly warm.', build(el, ctx) {
    const reels = [0, 1, 2].map(i => h('span', { className: 'reel', textContent: REEL[i] }));
    el.append(h('div', { className: 'reels' }, ...reels), row(btn('PULL', oneShot(ctx, within(el), done => {
      const r = reels.map(() => any(6, Math.random)), t = setInterval(() => reels.forEach((x, i) => { if (!x.dataset.set) x.textContent = REEL[any(6, Math.random)]; }), 70);
      reels.forEach((x, i) => { delete x.dataset.set; later(500 + i * 350, () => { x.dataset.set = 1; x.textContent = REEL[r[i]]; }); });
      later(1350, () => { clearInterval(t); done(slotPays(r), slotPays(r) === 60 ? 'TRIPLE POOP. TRIPLE POOP. TRIPLE POOP.' : slotPays(r) === 12 ? 'THREE OF THEM.' : slotPays(r) ? 'A pair.' : 'Nothing matches. Nothing ever has.'); });
    }))));
  } },
  { id: 'roulette', icon: '🎡', name: 'Roulette', about: 'Red, black, odd, even, low or high pays 2. A single number pays 36. Zero belongs to the House.', build(el, ctx) {
    const ball = big('0'), pick = h('select', { ariaLabel: 'Number' }, ...Array.from({ length: 37 }, (_, i) => h('option', { value: String(i), textContent: `Number ${i}` })));
    const spin = get => oneShot(ctx, within(el), done => {
      const n = any(37, Math.random), bet = get(); let k = 0;
      const t = setInterval(() => { ball.textContent = any(37, Math.random); if (++k > 12) { clearInterval(t); ball.textContent = n; done(roulettePays(bet, n), `${n}, ${n === 0 ? 'green, like the page feels' : REDS.has(n) ? 'red' : 'black'}.`); } }, 80);
    });
    el.append(ball, row(...['red', 'black', 'odd', 'even', 'low', 'high'].map(b => btn(b, spin(() => b)))), row(pick, btn('Bet this number', spin(() => pick.value))));
  } },
  { id: 'dice', icon: '🎲', name: 'Sevens', about: 'Two dice. Under or over seven pays 2.33. Exactly seven pays 5.8.', build(el, ctx) {
    const out = big('⚂ ⚃'), roll = bet => oneShot(ctx, within(el), done => { const a = any(6, Math.random), b = any(6, Math.random); out.classList.add('spin'); later(500, () => { out.classList.remove('spin'); out.textContent = `${'⚀⚁⚂⚃⚄⚅'[a]} ${'⚀⚁⚂⚃⚄⚅'[b]}`; done(dicePays(bet, a + b + 2), `${a + b + 2}.`); }); });
    el.append(out, row(btn('Under 7', roll('under')), btn('Exactly 7', roll('seven')), btn('Over 7', roll('over'))));
  } },
  { id: 'race', icon: '🐴', name: 'Horse Race', about: 'Five horses, all equally confused. The winner pays 4.85.', build(el, ctx) {
    const names = ['Glue Skies', 'Gerald II', 'Left Sock', 'Hoofputin’t', guest.name || 'A Chair'], in5 = !!guest.name, lanes = names.map((n, k) => h('div', { className: 'lane' }, h('span', { className: 'runner', textContent: in5 && k === 4 ? '🎳' : '🐎' }), h('small', { textContent: in5 && k === 4 ? `${n}. ${guest.note}` : stable.card(n) }), h('button', { type: 'button', className: 'lane-tap', ariaLabel: `Talk to ${n}`, onclick: () => ctx.msg(running ? `${n} is busy.` : stable.talk(n)) }))); let running = false;
    const bet = i => oneShot(ctx, within(el), done => {
      const winner = any(5, Math.random), at = names.map(() => 0); running = true;
      const t = setInterval(() => {
        at.forEach((v, k) => { at[k] = Math.min(k === winner ? 100 : 93, v + Math.random() * (k === winner ? 7 : 5.6)); lanes[k].firstChild.style.left = `${at[k] * 0.86}%`; });
        if (at[winner] >= 100) { clearInterval(t); running = false; stable.raced(names, names[winner]); lanes.forEach((l, k) => { if (!in5 || k < 4) l.children[1].textContent = stable.card(names[k]); }); done(winner === i ? 4.85 : 0, in5 && winner === 4 ? `${names[4]} wins, lying down.` : `${names[winner]} wins and does not know it.${in5 ? ` ${names[4]} fell over.` : ''}`); if (in5) dispatchEvent(new CustomEvent('race', { detail: { won: winner === 4, by: names[winner], backed: i === 4 } })); }
      }, 70);
    });
    el.append(...lanes, row(...names.map((n, i) => btn(n, bet(i)))));
  } },
  { id: 'plinko', icon: '📍', name: 'Plopko', about: 'Drop one. It bounces eight times. The edges pay 10. The middle is the middle.', build(el, ctx) {
    const board = h('div', { className: 'plinko' }), poop = h('span', { className: 'dropper', textContent: '💩' });
    for (let r = 1; r <= 8; r++) for (let c = 0; c <= r; c++) { const p = h('i'); p.style.left = `${50 + (c - r / 2) * 10.5}%`; p.style.top = `${r * 10}%`; board.append(p); }
    board.append(poop);
    el.append(board, h('div', { className: 'bins' }, ...PLINKO.map(m => h('b', { textContent: `x${m}` }))), row(btn('PLOP', oneShot(ctx, within(el), done => {
      let right = 0, r = 0; poop.style.left = '50%'; poop.style.top = '0%';
      const t = setInterval(() => { r++; right += any(2, Math.random); poop.style.left = `${50 + (right - r / 2) * 10.5}%`; poop.style.top = `${r * 11.5}%`; if (r === 8) { clearInterval(t); done(PLINKO[right], 'Plop.'); } }, 170);
    }))));
  } },
  { id: 'wheel', icon: '🛞', name: 'Wheel of Poo', about: 'Twelve slices. Six say nothing at all.', build(el, ctx) {
    let turn = 0; const colors = ['#7a4a26', '#f2c230', '#5b3a1e', '#d96a8a'];
    const wheel = h('div', { className: 'wheel' }, ...WHEEL.map((m, i) => { const s = h('span', { textContent: m ? `x${m}` : '💩' }); s.style.transform = `rotate(${i * 30 + 15}deg)`; return s; }));
    wheel.style.background = `conic-gradient(${WHEEL.map((_, i) => `${colors[i % 4]} ${i * 30}deg ${i * 30 + 30}deg`).join(',')})`;
    el.append(h('div', { className: 'wheel-box' }, wheel), row(btn('SPIN', oneShot(ctx, within(el), done => {
      const i = any(12, Math.random); turn = Math.ceil(turn / 360) * 360 + 1440 - (i * 30 + 15); wheel.style.transform = `rotate(${turn}deg)`;
      later(2100, () => done(WHEEL[i], WHEEL[i] ? 'The wheel has spoken.' : 'The wheel has pooped.'));
    }))));
  } },
  { id: 'scratch', icon: '🎫', name: 'Scratch and Sniff', about: 'Scratch three panels. Three the same is a prize. Sniffing is optional and unwise.', build(el, ctx) {
    const panels = h('div', { className: 'reels' });
    const buy = btn('Buy a ticket', () => {
      const stake = ctx.take(); if (!stake) return;
      const pays = scratchPays(Math.random()), prize = { 10: '💩', 5: '🐴', 2: '🧦', 1: '🦆' }[pays];
      const icons = pays ? [prize, prize, prize] : ['🌽', '🍖', ['💩', '🐴', '🧦', '🦆'][any(4, Math.random)]].sort(() => Math.random() - 0.5);
      let left = 3; buy.disabled = true; ctx.msg('Scratch all three.');
      done = () => { if (!left) return; left = 0; buy.disabled = false; ctx.pay(stake, pays, pays ? 'Three the same.' : 'Three strangers.'); };
      panels.replaceChildren(...icons.map(x => { const p = h('button', { type: 'button', className: 'reel scratch', textContent: '▒', ariaLabel: 'Scratch' }); p.onclick = () => { p.textContent = x; p.disabled = true; p.ariaLabel = x; if (left === 1) done(); else left--; }; return p; }));
    });
    let done = () => {};
    el.append(panels, row(buy));
    return () => done();
  } },
  { id: 'rps', icon: '✊', name: 'Rock Paper Poop', about: 'Paper wraps rock. Poop ruins paper. Rock does not mind poop. A tie gives your socks back.', build(el, ctx) {
    const H = ['🪨', '🧻', '💩'], out = big('🪨 🧻 💩');
    const play = i => oneShot(ctx, within(el), done => { const house = any(3, Math.random); out.textContent = `${H[i]} …`; later(600, () => { out.textContent = `${H[i]} against ${H[house]}`; done(rpsPays(i, house), ''); }); });
    el.append(out, row(...H.map((x, i) => btn(x, play(i)))));
  } },
];

// One full-screen room for every lobby: the casino and the arcade both use it.
export function setupLobby({ purse, say, burp, poop }) {
  const $ = id => document.getElementById(id), room = $('lobby'), stage = $('lobby-stage');
  let leave = null, lists = {}, where = null, bets = 0;
  const money = () => {
    $('purse').textContent = `${purse.get()} socks`;
    $('loan').hidden = purse.get() > 0;
    $('purse-door').textContent = `You have ${purse.get()} pretend socks.`;
  };
  purse.watch(money); money();
  const msg = text => { $('lobby-says').textContent = text; };
  const ctx = {
    msg, purse, say, burp, poop,
    take() {
      const chosen = $('stake').value, twice = !$('boss').hidden && $('double').checked ? 2 : 1, n = chosen === 'all' ? purse.get() : Math.min(Number(chosen) * twice, purse.get());
      if (purse.take(n)) { msg(`${n} ${n === 1 ? 'sock' : 'socks'} on the table.`); return n; }
      msg('You have no socks. Policy 2682 applies.'); return 0;
    },
    extra(n) { if (purse.take(n)) return true; msg('Not enough socks to double.'); return false; },
    pay(stake, pays, text) {
      const back = Math.floor(stake * pays + 1e-9);
      if (back) purse.add(back);
      const net = back - stake;
      msg(`${text} ${net > 0 ? `You win ${net} ${net === 1 ? 'sock' : 'socks'}!` : net === 0 ? 'Socks returned.' : `You lose ${-net} ${net === -1 ? 'sock' : 'socks'}.`}`.trim());
      say($('lobby-says').textContent);
      if (++bets === 3) $('lobby-says').textContent += ' A Flappy Turd table has appeared on the floor.';
      if (bets === 5) { $('boss').hidden = false; $('lobby-says').textContent += ' The eye from the Staring Booth is now pit boss.'; }
      if (net > 0 && $('felt').children.length < 40) $('felt').append(h('span', { textContent: '💩' }));
      if (net >= stake * 4) { burp(3); for (let i = 0; i < 12; i++) poop(Math.random() * innerWidth, 60); } else if (net > 0) burp(1); else if (net < 0) poop(Math.random() * innerWidth, 60);
    },
  };
  const quit = () => { leave?.(); leave = null; stage.replaceChildren(); };
  const menu = () => {
    quit();
    $('lobby-name').textContent = lists[where].name; $('lobby-back').hidden = true; $('lobby-bet').hidden = true;
    msg(lists[where].hello);
    stage.replaceChildren(h('div', { className: 'game-list' }, ...lists[where].games.filter(g => !g.after || bets >= g.after).map(g => h('button', { type: 'button', className: 'game-tile', onclick: () => open(g) }, h('span', { textContent: g.icon }), g.name))));
    room.scrollTop = 0;
  };
  const open = g => {
    quit();
    $('lobby-name').textContent = g.name; $('lobby-back').hidden = false; $('lobby-bet').hidden = !lists[where].bets;
    msg(g.about);
    const box = h('div', { className: `game game-${g.id}` });
    stage.append(box);
    leave = g.build(box, ctx) ?? null;
    room.scrollTop = 0;
  };
  $('lobby-back').onclick = menu;
  $('lobby-leave').onclick = () => { quit(); room.close(); };
  room.onclose = () => { if (!room.open) quit(); };   // it may already have been reopened
  $('loan').onclick = () => { if (!purse.get()) { purse.add(LOAN); msg(`RECEIPT. Policy ${LOAN}. The House lends you ${LOAN.toLocaleString('en')} socks. It does not want them back. It wants you to think about them.`); } };
  return { add: (id, list) => { lists[id] = list; }, enter: id => { where = id; room.className = `lobby-${id}`; menu(); room.showModal(); } };
}
