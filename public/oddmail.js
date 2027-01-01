import { combine, critter, pick, rnd } from './endless.js';
// Three kinds of email that do not hand over an invoice the usual way. They have their own numbers, so no older email changes its sender.
export const ODD = 1e12, isOdd = id => id >= ODD;
export const KIND = ['wedding', 'early', 'away'];
export const RULE = { wedding: 'The invoice is under the last reply.', early: 'It is already PAID. Feed the machine any Raland to un-pay it.', away: 'Reading this cost you one Raland. You may dispute it, with yourself.' };
const TEXT = { wedding: ['You are invited. So is everybody. Please reply to all.', '诚邀您参加婚礼。也邀请了所有人。请回复全部。'], early: ['Here is your invoice. It is for a day that has not happened.', '这是您的发票。那一天还没到。'], away: ['I am out of the office. I am also you. This reply costs one Raland.', '我不在办公室。我就是你。本回复收费一只拉兰。'] };
const LOVE = ['a Ladder', 'Two Coats', 'the Photocopier', 'a Very Tall Lunch', 'Gerald’s Umbrella', 'Fog', 'a Filing Cabinet', 'the Other Fog', 'a Borrowed Duke'], ALSO = ['a Bell', 'Some Gravel', 'the Lift', 'an Unpaid Trumpet', 'Her Own Echo', 'Window 9', 'the Last Biscuit'], SPOT = ['Chair', 'Coat', 'Bottom Drawer', 'Other Desk', 'Spoon', 'Shoes', 'Lunch', 'Stapler'];
export function oddEmail(id) {
  const n = id - ODD, twist = KIND[n % 3], lap = Math.floor(n / 3), [en, zh] = TEXT[twist];
  const from = twist === 'wedding' ? (lap ? `Reply-All Wedding of ${combine(lap, [LOVE, ALSO], p => p.join(' and '), l => `, ${l + 1}th Try`)}` : 'Reply-All Wedding') : twist === 'early' ? (lap ? `The Invoice That Is ${(lap + 1).toLocaleString('en')} Days Early` : 'The Invoice That Is Early') : lap ? `Out of Office, From Your ${combine(lap - 1, [SPOT], p => p[0], l => `, Floor ${l + 1}`)}` : 'Out of Office, From Your Desk';
  return { id, from, twist, en, zh, want: -1 };
}
// --- the wedding. Three to seven guests, and unsubscribing brings two more. Both of them are you.
const WHOSE = ['The bride’s', 'The groom’s', 'The cake’s', 'Nobody’s', 'The organ’s', 'Table nine’s'], WHO = ['uncle', 'accountant', 'second hat', 'dentist', 'goose', 'understudy', 'parking ticket'], RSVP = ['Will there be soup?', 'Please remove me from this wedding.', 'I said yes to a different wedding.', 'Bringing a chair. The chair is bringing a stool.', 'Who is Denise?', 'Plus one. The one is a ladder.', 'I object. Sorry, wrong email.', 'Congratulations to both invoices.', 'I am already there. Where is everyone?', 'Is this the wedding with the stairs?', 'STOP REPLYING TO ALL.'];
export const guests = id => 3 + Math.floor(rnd(id % 1e9, 81) * 5);
export const guest = (id, i) => { const g = guests(id), k = id % 1e9 * 5 + i; return i >= g ? [(i - g) % 2 ? 'Also you' : 'You', (i - g) % 2 ? 'I am with them.' : 'Delighted. We will both have the fish.'] : [combine(k, [WHO, WHOSE], ([a, b]) => `${b} ${a}`, () => ''), RSVP[k % RSVP.length]]; };
const at = s => s.odds[s.open] ?? {}, put = (s, p) => ({ ...s, odds: { ...s.odds, [s.open]: { ...at(s), ...p } } }), on = (s, twist) => s.open !== null && isOdd(s.open) && !s.machine && oddEmail(s.open).twist === twist;
// An invoice that turns up by itself waits in the machine's mouth like any other, so there is only one way to be paid.
export function surface(s) { if (s.open === null || !isOdd(s.open) || s.machine) return s; const p = at(s), t = oddEmail(s.open).twist, found = t === 'wedding' ? (p.n ?? 0) >= guests(s.open) + (p.extra ?? 0) : t === 'away' && p.is === 'back'; return found ? { ...s, machine: { mail: s.open, ready: 0, left: 0, late: false, out: true } } : s; }
export const reply = s => (on(s, 'wedding') ? surface(put(s, { n: (at(s).n ?? 0) + 1 })) : s);
export const unsubscribe = s => (on(s, 'wedding') ? put(s, { extra: (at(s).extra ?? 0) + 2 }) : s);
// --- your own desk. Dispute it, and you are away until the inbox has been closed and opened.
export const dispute = s => (on(s, 'away') && !at(s).is ? put(s, { is: 'away' }) : s);
const turn = (s, from, to) => (Object.values(s.odds).some(p => p.is === from) ? { ...s, odds: Object.fromEntries(Object.entries(s.odds).map(([k, p]) => [k, p.is === from ? { ...p, is: to } : p])) } : s);
export const shut = s => turn(s, 'away', 'shut');
export const reopen = s => surface(turn(s, 'shut', 'back'));
export function readOdds(raw, inbox) { const n = x => (Number.isSafeInteger(x) && x >= 0 ? x : 0), out = {}; for (const id of inbox) { const p = isOdd(id) && raw?.[id]; if (p) out[id] = oddEmail(id).twist === 'wedding' ? { n: n(p.n), extra: n(p.extra) } : ['away', 'shut', 'back'].includes(p.is) ? { is: p.is } : {}; } return out; }
// What has been said so far. Only the last two, because there is no end to weddings.
export function thread(s) { const m = oddEmail(s.open), p = at(s); if (m.twist === 'wedding') { const n = p.n ?? 0; return Array.from({ length: Math.min(2, n) }, (_, i) => guest(s.open, n - Math.min(2, n) + i)); } if (m.twist === 'away') return p.is === 'away' ? [['You (automatic)', 'You are away. You will be back once you have closed this inbox and opened it again.']] : p.is === 'shut' ? [['You (automatic)', 'The inbox is closed. Even to you.']] : p.is === 'back' ? [['You', 'I am back. I have read my complaint and I was right.']] : []; return []; }
export const FOUND = { wedding: 'The invoice was under the last guest. They had been sitting on it.', away: 'You are back, and you agree with yourself. Here is the invoice.' };
export const KEPT = { wedding: 'Invoice kept. You are now married to all of them, for tax reasons.', early: 'Collected, once. It will be due yesterday.', away: 'You have settled with yourself. Neither of you is happy.' };
export const picture = (s, you) => { const t = oddEmail(s.open).twist; return t === 'wedding' ? `<span class="mr-pair">${critter(s.open % 1e9 * 2 + 611)}${critter(s.open % 1e9 * 2 + 612)}</span>` : t === 'away' ? you : `<span class="mr-early"><b lang="zh-Hans">发票</b><i>${s.machine ? 'UNPAID' : 'PAID'}</i></span>`; };
