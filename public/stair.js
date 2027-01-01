// One stair is stair number 2326. The other 2325 are on leave.
export const ALL_STAIRS = 2326;
export function readStairs(raw) {
  let s;
  try { s = JSON.parse(raw); } catch { /* trod on */ }
  const ok = n => Number.isSafeInteger(n) && n > 0;
  return { present: ok(s?.present) ? Math.min(ALL_STAIRS, s.present) : 1, asked: ok(s?.asked) ? s.asked : 0 };
}
const BEFORE = ['', 'Older ', 'Former ', 'Tall ', 'Damp ', 'Acting ', 'Assistant ', 'Quiet ', 'The Late ', 'Uncle ', 'Big ', 'Substitute '];
const NAMES = ['Barry', 'Linda', 'Keith', 'Moira', 'Clive', 'Brenda', 'Step-Ian', 'Landing Sue', 'Norman', 'Tread', 'Doreen', 'Colin', 'Mrs. Creak', 'Howard', 'Bannister', 'Joyce'];
const AFTER = ['', '’s Twin', '’s Lawyer', ' Junior', ' the Second', ' (Retired)', '’s Landlord', ' from Accounts', '’s Understudy', ', Probably', '’s Alibi', ' in a Wig', ' Again'];
export function stairName(i) {   // i = 1 is the first colleague back
  if (i <= 3) return ['Gary', 'Other Gary', 'Gary’s Lawyer'][i - 1];
  const n = ((i - 4) * 997) % (BEFORE.length * NAMES.length * AFTER.length);
  return BEFORE[n % 12] + NAMES[Math.floor(n / 12) % 16] + AFTER[Math.floor(n / 192)];
}
const EXCUSES = ['was being a ramp for tax reasons', 'had a doctor’s note from a ladder', 'thought it was a shelf', 'was at a funeral for an escalator', 'got stuck behind itself', 'was told this was a bungalow', 'has been standing on a different stair', 'went out for a banister and lost track of the years', 'was wearing the wrong carpet', 'had a flat', 'was halfway down and could not commit', 'says it emailed'];
export const excuseFor = i => EXCUSES[(i * 5) % EXCUSES.length];

// Every 131st request goes to the same stair at the worst possible moment.
export function recall(s) {
  if (s.present >= ALL_STAIRS) return 'upstairs';
  s.asked++;
  if (s.asked % 131 === 0) return 'asleep';
  s.present++;
  return s.present === ALL_STAIRS ? 'upstairs' : 'recalled';
}
// Every stair present is drawn, each new one underneath and a little to the left.
export function drawStairs(n) {
  const w = n * 10 + 8, h = n * 8 + 4;
  return `<svg viewBox="${-n * 10 - 2} -4 ${w + 6} ${h + 8}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path class="flight" fill="#8a5a3c" stroke="#2a1f3d" stroke-width="1.5" vector-effect="non-scaling-stroke" d="M0 ${n * 8}V0${'h-10v8'.repeat(n)}z"/>
    <path stroke="#c8553d" stroke-width="4" vector-effect="non-scaling-stroke" d="M0 0h-10"/></svg>`;
}

export function setupStairs({ store, say }) {
  const $ = id => document.getElementById(id);
  const stairs = readStairs(store.get('stairs'));
  const show = text => {
    $('stairs-art').innerHTML = drawStairs(stairs.present);
    $('stairs-count').textContent = `STAIRS PRESENT: ${stairs.present} of ${ALL_STAIRS}.`;
    if (text) $('stairs-says').textContent = text;
    $('upstairs').hidden = stairs.present < ALL_STAIRS;
  };
  // Capture, so this hears the stair before the game moves it, and never stops the click.
  document.addEventListener('click', e => {
    if (!e.target.closest?.('[data-id="stair"], #stairs')) return;
    const saved = readStairs(store.get('stairs'));
    if (saved.asked > stairs.asked) Object.assign(stairs, saved);
    const i = stairs.present, result = recall(stairs);
    store.set('stairs', JSON.stringify(stairs));
    show(result === 'asleep' ? 'Refused. IT IS FRIDAY, 1:31 AM, and that stair is ASLEEP.'
      : result === 'upstairs' ? 'Everyone is here. The parlour is officially UPSTAIRS.'
        : `${stairName(i)} is back. It ${excuseFor(i)}.`);
    say($('stairs-says').textContent);
  }, true);
  show(stairs.present === 1 ? 'Stair 2326 is on duty. The other 2325 are on leave. Click to recall one.' : 'The stairs are waiting for their colleagues.');
}
