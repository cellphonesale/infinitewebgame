// Puzzle logic. No DOM in here, so it can be tested with node.
// The room is 3x3. Cell 0 is back-left, cell 8 is front-right (by the door).
const row = c => Math.floor(c / 3);
const col = c => c % 3;
const touching = (a, b) => Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b)) === 1;
const ROWS = ['against the back wall', 'in the middle row', 'in the front row, by the door'];
const COLS = ['in the left column', 'in the centre column', 'in the right column'];
const CORNERS = [0, 2, 6, 8];

export const pick = (list, rnd = Math.random) => list[Math.floor(rnd() * list.length)];
export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const cap = s => s[0].toUpperCase() + s.slice(1);

// Each kind: how many items it names, its test (given item cells), its wording.
// `at` maps item id -> cell. Every rule is false until the items it names are placed.
const KINDS = {
  touch: { n: 2, ok: (a, b) => touching(a, b), say: (a, b) => `${cap(a)} must touch ${b}.`,
    why: ['They have been through a lot.', 'I will know.', 'This is a medical matter.', 'They share a bank account.'] },
  apart: { n: 2, ok: (a, b) => !touching(a, b), say: (a, b) => `${cap(a)} must not touch ${b}.`,
    why: ['Not after Lisbon.', 'The court was very clear.', 'They would only plan something.', 'I have seen their children. No more.'] },
  left: { n: 2, ok: (a, b) => col(a) < col(b), say: (a, b) => `${cap(a)} must be further left than ${b}.`,
    why: ['I read rooms like a book.', 'It is a question of rank.', 'I only have the one good side.'] },
  behind: { n: 2, ok: (a, b) => row(a) < row(b), say: (a, b) => `${cap(a)} must be nearer the back wall than ${b}.`,
    why: ['One of them is shy.', 'I prefer to be warned gradually.', 'I am told this is how depth works.'] },
  sameRow: { n: 2, ok: (a, b) => row(a) === row(b), say: (a, b) => `${cap(a)} and ${b} must be in the same row.`,
    why: ['I intend to photograph them.', 'They are to be judged together.', 'I will be walking sideways.'] },
  sameCol: { n: 2, ok: (a, b) => col(a) === col(b), say: (a, b) => `${cap(a)} and ${b} must be in the same column.`,
    why: ['I have brought a very long stick.', 'It lines up with my teeth.', 'For the draught.'] },
  inRow: { n: 1, arg: c => row(c), ok: (a, _, v) => row(a) === v, say: (a, _, v) => `${cap(a)} must be ${ROWS[v]}.`,
    why: ['My doctor insists.', 'Mother always kept it there.', 'I will not be explaining this one.'] },
  inCol: { n: 1, arg: c => col(c), ok: (a, _, v) => col(a) === v, say: (a, _, v) => `${cap(a)} must be ${COLS[v]}.`,
    why: ['It came to me in a dentist’s.', 'Otherwise I list.', 'This is the last normal thing I will ask.'] },
  corner: { n: 1, ok: a => CORNERS.includes(a), say: a => `${cap(a)} must be in a corner.`,
    why: ['It knows what it did.', 'I like to know where it is.', 'Corners are where I am weakest.'] },
  noCorner: { n: 1, ok: a => !CORNERS.includes(a), say: a => `${cap(a)} must not be in a corner.`,
    why: ['It has been punished enough.', 'I need to be able to get round it.', 'It echoes.'] },
  middleEmpty: { n: 0, when: full => !full.has(4), ok: (a, b, v, full) => !full.has(4), say: () => 'Leave the very middle of the room empty.',
    why: ['That is where I will be.', 'I unfold.', 'There will be a short presentation.'] },
  middleFull: { n: 0, when: full => full.has(4), ok: (a, b, v, full) => full.has(4), say: () => 'Put something in the very middle of the room.',
    why: ['I orbit.', 'I must have something to go around.', 'An empty middle reminds me of work.'] },
};

export function check(rule, at) {
  const cells = rule.items.map(id => at[id]);
  if (cells.some(c => c == null)) return false;
  const k = KINDS[rule.kind];
  const full = k.n === 0 ? new Set(Object.values(at).filter(c => c != null)) : null;
  return k.ok(cells[0], cells[1], rule.v, full);
}

export const sizeFor = round => ({
  items: Math.min(7, 3 + Math.floor(round / 2)),
  rules: Math.min(9, 3 + round),
});

// Start from a secret finished room, then only ask for things true of it.
// So every set of demands has at least one answer, however unreasonable it sounds.
export function makeRound(items, ruleCount, rnd = Math.random) {
  const ids = items.map(i => i.id);
  const name = Object.fromEntries(items.map(i => [i.id, i.says]));
  const place = () => {
    const cells = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd);
    return Object.fromEntries(ids.map((id, i) => [id, cells[i]]));
  };
  const solution = place();
  const full = new Set(Object.values(solution));

  let options = [];
  for (const [kind, k] of Object.entries(KINDS)) {
    if (k.n === 0) { if (k.when(full)) options.push({ kind, items: [] }); continue; }
    for (const a of ids) {
      if (k.n === 1) options.push({ kind, items: [a], v: k.arg?.(solution[a]) });
      else for (const b of ids) if (a !== b) options.push({ kind, items: [a, b] });
    }
  }
  options = shuffle(options.filter(r => check(r, solution)), rnd);

  // Prefer demands that rule something out, and never ask twice about the same pairing.
  let alive = Array.from({ length: 400 }, place);
  const rules = [], seen = new Set(), used = {}, mentioned = {};
  while (rules.length < ruleCount) {
    let best = null, bestScore = -Infinity;
    for (const r of options) {
      const key = [...r.items].sort().join('+') || 'middle';
      if (seen.has(key) && r.items.length !== 1) continue;
      if (rules.some(q => q.kind === r.kind && q.items[0] === r.items[0] && q.items.length === 1)) continue;
      const kept = alive.length ? alive.filter(at => check(r, at)).length / alive.length : 0.5;
      const useful = kept > 0.95 ? -3 : 1 - Math.abs(kept - 0.5);
      const score = useful - 0.7 * (used[r.kind] || 0) - 0.25 * r.items.reduce((s, i) => s + (mentioned[i] || 0), 0) + rnd() * 0.3;
      if (score > bestScore) { bestScore = score; best = { r, key }; }
    }
    if (!best) break;
    const { r, key } = best, k = KINDS[r.kind];
    options.splice(options.indexOf(r), 1);
    seen.add(key);
    used[r.kind] = (used[r.kind] || 0) + 1;
    r.items.forEach(i => { mentioned[i] = (mentioned[i] || 0) + 1; });
    alive = alive.filter(at => check(r, at));
    const fresh = k.why.filter(w => !rules.some(q => q.why === w));
    rules.push({ ...r, text: k.say(name[r.items[0]], name[r.items[1]], r.v), why: pick(fresh.length ? fresh : k.why, rnd) });
  }
  return { solution, rules };
}
