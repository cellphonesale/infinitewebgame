// Planning Order 3457. NOBODY versus THE MAIN BRANCH: who built the globe? Rent is in hundredths of a crumb.
export const AFTER_MS = 34570, RENT = 3457, TURN_MS = 5000;
export const SIDES = ['NOBODY', 'THE MAIN BRANCH'];
export const ROUNDS = [
  ['I poured the oceans.', 'I approved the oceans. In triplicate.'], ['I made it round.', 'It was a cube. I sat on it.'], ['I drew every country by hand.', 'You drew one country forty times.'],
  ['The moon was my lunch break.', 'The moon is overdue.'], ['I invented down.', 'I charge for down.'], ['Gravity is my cousin.', 'I have repossessed your cousin.'], ['I AM the globe.', 'I AM your load-bearing wall.'],
];
export const favoured = turn => SIDES[turn % 2];
export const loser = winner => SIDES.find(s => s !== winner);
export const rent = date => (date.getDay() === 5 ? RENT * 2 : RENT);
export const crumbs = n => (n / 100).toFixed(2);
export function setupBuilders({ say, now = () => new Date() }) {
  const $ = id => document.getElementById(id);
  let turn = 0, timer;
  const show = () => {
    const r = Math.min(ROUNDS.length - 1, turn);
    $('hearing-says').textContent = `Round ${r + 1} of 7. NOBODY: “${ROUNDS[r][0]}” THE MAIN BRANCH: “${ROUNDS[r][1]}”`;
    $('rule').textContent = `RULE FOR ${favoured(turn)}`;
  };
  $('rule').onclick = () => {
    clearInterval(timer); const winner = favoured(turn), lost = loser(winner); let bill = 0, built = 0;
    $('hearing').hidden = true; $('lodger').hidden = false;
    const work = () => {
      // Scaffolding is an outline outside the box: it takes no space and covers nothing.
      const next = [...document.querySelectorAll('.pair:not([hidden]):not(.quiet-pair):not(.scaffold)')][0];
      if (next && built < 6) { next.classList.add('scaffold'); built++; }
      const due = rent(now()); bill += due;
      $('lodger-says').textContent = `${lost} lost and has moved in. Scaffolding: ${built}. Rent billed to you: ${crumbs(bill)} crumbs.${due > RENT ? ' Friday rent is DOUBLE.' : ''}`;
    };
    work(); setInterval(work, AFTER_MS); say(`You ruled for ${winner}. ${lost} has moved in.`);
  };
  setTimeout(() => { $('hearing').hidden = false; show(); timer = setInterval(() => { if (document.querySelector('dialog[open]') || $('pile-stack').inert) return; turn++; show(); }, TURN_MS); }, AFTER_MS);
}
