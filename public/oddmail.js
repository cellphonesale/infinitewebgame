import { combine, critter, pick, rnd } from './endless.js';
import { TOWN, isTown } from './townmail.js';
// Three kinds of email that do not hand over an invoice the usual way. They have their own numbers, so no older email changes its sender.
export const ODD = 1e12, isOdd = id => id >= ODD && id < TOWN;
export const KIND = ['wedding', 'early', 'away'];
export const RULE = { wedding: 'The invoice is under the last reply.', early: 'It is already PAID. Feed the machine any Raland to un-pay it.', away: 'Reading this cost you one Raland. You may dispute it, with yourself.', moan: 'It wants an answer. It will act on it.', grudge: 'It gave up on you. This is the bill.' };
const TEXT = { wedding: ['You are invited. So is everybody. Please reply to all.', '诚邀您参加婚礼。也邀请了所有人。请回复全部。'], early: ['Here is your invoice. It is for a day that has not happened.', '这是您的发票。那一天还没到。'], away: ['I am out of the office. I am also you. This reply costs one Raland.', '我不在办公室。我就是你。本回复收费一只拉兰。'] };
const LOVE = ['a Ladder', 'Two Coats', 'the Photocopier', 'a Very Tall Lunch', 'Gerald’s Umbrella', 'Fog', 'a Filing Cabinet', 'the Other Fog', 'a Borrowed Duke'], ALSO = ['a Bell', 'Some Gravel', 'the Lift', 'an Unpaid Trumpet', 'Her Own Echo', 'Window 9', 'the Last Biscuit'], SPOT = ['Chair', 'Coat', 'Bottom Drawer', 'Other Desk', 'Spoon', 'Shoes', 'Lunch', 'Stapler'];
// Complaints from the Ralands that misbehave. Each one is about its own mess, and what you answer changes the mess.
export const BILL = 3e12, isBill = id => id >= BILL && id < TOWN, biller = id => (id >= MORE ? LATER[(id - MORE) % 10] : MOANERS[(id - BILL) % 10]);
// Three things from the parlour sulk as well. Their bills have numbers of their own, so every older bill is still from whoever sent it.
export const MORE = 4e12, LATER = ['lamp', 'chair', 'ham'], everySulker = () => [...MOANERS, ...LATER], TITLE = { lamp: 'The Lamp', chair: 'The Chair', ham: 'The Ham' }, billNo = (k, n) => (LATER.includes(k) ? MORE + n * 10 + LATER.indexOf(k) : BILL + n * 10 + MOANERS.indexOf(k)), billOk = (id, bills) => id - (id >= MORE ? MORE : BILL) < bills * 10;
export const MOAN = 2e12, MOANERS = ['copy', 'late', 'back', 'horn', 'fri', 'file', 'soup', 'fern', 'gate'], isMoan = id => id >= MOAN && id < BILL, moaner = id => MOANERS[(id - MOAN) % 10];
const MOANS = {
  copy: ['Carbon Copy Raland', 'Your floors are ruining my prints. I ask you to stop walking. My copy asks the same, slightly later.', '你的地板弄坏了我的印子。', 'Your prints are very fine prints.', 'Your stamp is the wrong way round.', 'Thank you. I have wiped one myself. My copy wiped it again.', 'I have shown this to my copy. We have both stepped on your floor.'],
  late: ['Overdue Raland', 'You left me in the sky. I counted. I have enclosed my feelings as slips.', '你让我等了很久。我数过了。', 'Sorry. You were worth the wait.', 'I was busy. I am still busy.', 'Apology received, late. I have torn up one slip.', 'Noted. I have added one slip, for tone.'],
  back: ['Return-to-Sender Raland', 'You keep accepting my envelopes. Nobody accepts my envelopes. What do you want?', '从来没有人收我的信。', 'You live here now. Sit down.', 'Nobody of that name lives here.', 'I have taken one envelope back. I am going to read it.', 'I knew it. Here is another envelope.'],
  horn: ['Trombone Raland', 'You blew me out of my house. It was a good house. It was mostly B flat.', '你把我从家里吹出来了。', 'It was beautifully played.', 'You were flat.', 'I was, wasn’t I. I have picked up one note.', 'I have dropped another note. On purpose. It is also flat.'],
  fri: ['Friday Raland', 'It was 2:05 and I was happy. Now it is other times. Please put them back.', '刚才是两点零五分，我很幸福。', 'It will be Friday again.', 'It is Tuesday.', 'You are right. One minute has come unstuck.', 'You take that back. Another minute has stopped.'],
  file: ['Filing Cabinet Raland', 'You took your own things out of my drawers. I had them in an order.', '你把自己的东西拿走了。我排好了顺序。', 'It was the best order.', 'It was alphabetical, badly.', 'It was. I have put one card away for you.', 'I have made a new card. It says your name, badly.'],
  soup: ['Soup Raland', 'I am writing from inside the Soup. It is warm. My paper is not coping. Please send a spoon, slowly.', '我在汤里给你写信。纸都湿了。', 'It is very good soup.', 'You are a dumpling.', 'It is, isn’t it. I have licked up one spill.', 'I am NOT a dumpling. I have spilled some more, on purpose.'],
  fern: ['Fern Raland', 'I am a leaf. Leaves do not get complaints answered. Please water the others and look away.', '我是一片叶子。请不要看我。', 'What a convincing leaf.', 'I can see your face.', 'Thank you. I practised. I have put one leaf back.', 'No you cannot. Another leaf has fallen off from stress.'],
  gate: ['Doorway Raland', 'This door is a portrait, and I live in it. You may send one horse. I have counted. It says one.', '这扇门是一幅画。我住在里面。', 'One horse is on its way.', 'I am sending two horses.', 'Lovely. I have shut one of the small doors for it.', 'The plaque says ONE (1). I have opened another door to shout through.'],
};
export const moanEmail = id => { const k = moaner(id), [from, en, zh] = MOANS[k]; return { id, from: `${from}, complaining`, twist: 'moan', en, zh, want: -1, kind: k }; };
// Six may wait at once, so there is always room for a letter with an invoice in it. An answered one leaves first. Otherwise the oldest gives up.
export const PATIENT = 6;
export const tired = s => { const all = s.inbox.filter(i => isMoan(i) && i !== s.open); return all.findLast(i => s.odds[i]?.said) ?? all.at(-1); };
// Who has just given up, if anybody did. Giving up takes only the letter. The mess, its mark and its pin stay until they are cleaned.
export const gaveUp = (was, is) => was.inbox.filter(i => isMoan(i) && !is.inbox.includes(i) && !was.odds[i]?.said).map(moaner)[0] ?? '';
// What it says the second time and the third. It remembers how often you have done this, and after the third it goes round again.
const AGAIN = {
  copy: ['We have both had enough. He said it first. I am he.', 'Put me face down on the glass. Leave the lid shut. Press nothing.'], late: ['I waited to see if I would do this again. It took longer than I had hoped.', 'I have a number now. It is 91. They are serving 4.'],
  back: ['Return me. I know the way. I have licked the stamp myself.', 'I have moved, and left no address. This is the address.'], horn: ['I have put a sock in it. It was my good sock.', 'Listen. That was a rest. I am going to play a very long one.'],
  fri: ['You may have all my other minutes. They are mostly Mondays.', 'I have stopped. Both hands. Look.'], file: ['I have put myself under “Me”. Nobody ever looks there.', 'The top drawer is not speaking to the bottom drawer. I am the middle drawer.'],
  soup: ['I have grown a skin. Do not poke it.', 'I am going cold on purpose. You will find a hair, and it will be yours.'], fern: ['I am facing the window now. It is a much better listener.', 'I have dropped a leaf. I want you to wonder which.'],
  gate: ['Knock all you like. It is canvas.', 'I have painted over the handle. I did it from the inside, so now we both have a problem.'], lamp: ['I am facing the corner. The corner has never once guessed wrong.', 'Use the window. See how you like it at night.'],
  chair: ['I have folded my legs. I did not know that I could. Neither did my legs.', 'I am a small table now. Put nothing on me.'], ham: ['I have turned my good side to the wall. They are both my good side.', 'I was going to be a sandwich for you. I want you to know that.'],
};
// What is on the bill. Three things each, and what they come to is what the letter asks for.
export const LINES = {
  copy: [['feeling, hurt, original', '1'], ['feeling, hurt, carbon', '1'], ['telling them apart', 'no charge']], late: [['waiting, first hour', 'all of it'], ['waiting to be asked how long', '40 minutes'], ['waiting while you read this line', 'still running']],
  back: [['envelope, there', '1 way'], ['envelope, back', '1 way'], ['opening it', 'refused']], horn: [['note, B flat, played', '1'], ['audience', '0'], ['drying the horn', 'wet']],
  fri: [['silence, yours, per minute', '1'], ['thawing', 'a puddle'], ['Friday, lightly used', 'priceless']], file: [['grudge, large', '1'], ['drawer for it', 'top'], ['folder marked “Nobody”', 'nobody']],
  soup: [['spoon, never sent', '1'], ['soup, gone quiet', '1 bowl'], ['crouton, load-bearing', 'do not move']], fern: [['leaf, looked at', '1'], ['leaf, not looked at', 'the same 1'], ['holding still', 'hourly']],
  gate: [['horse, absent', '1'], ['heating one portrait', 'a fortune'], ['hinge, emotional', 'squeaks']], lamp: [['shadow, misread', '3'], ['flicker, standing', '1'], ['darkness, supplied', 'plenty']],
  chair: [['seat, lost', '1'], ['legs, holding up nobody', '4'], ['music, unused', '♪']], ham: [['bad cuts, per slice', '3'], ['weighing, in public', 'rude'], ['string, comfort', '1 metre']],
};
export const sulkLine = (k, times = 1) => [SULK[k], ...AGAIN[k]][Math.max(0, times - 1) % (1 + AGAIN[k].length)];
export const SULK = { lamp: 'I have gone out. I may be some time.', chair: 'Nobody sits on me now. Not even me.', ham: 'I have gone back to my hook. We were happy, my hook and I.', copy: 'I am taking my letter back. I am taking both of them back.', late: 'I have stopped waiting. I want that written down. At 2:05.', back: 'I have returned my own letter to myself.', horn: 'Forget it. I will just hum.', fri: 'I no longer wish to be read. It is not even Friday.', file: 'I have filed my complaint under “Nobody”. It is a big folder.', soup: 'Forget the spoon. I live here now. I am a crouton.', fern: 'I will simply be a plant about it.', gate: 'I have shut the door. It is a picture of a door, but I have shut it.' };
// It comes to the front of the desk. If the desk is full, the oldest letter that is not in use goes back under it.
export function complain(s, kind, room) { const k = MOANERS.indexOf(kind); if (k < 0) return s; const old = s.inbox.find(i => isMoan(i) && moaner(i) === kind && !s.odds[i]?.said); if (old) return { ...s, inbox: [old, ...s.inbox.filter(i => i !== old)], done: Object.fromEntries(Object.entries(s.done).filter(([i]) => Number(i) !== old)) }; const moans = (s.moans ?? 0) + 1, id = MOAN + (moans - 1) * 10 + k; let inbox = [id, ...s.inbox], under = s.under; if (inbox.filter(isMoan).length > PATIENT) { inbox = inbox.filter(i => i !== tired(s)); } if (inbox.length > room) { const out = inbox.findLast(i => i !== s.open && i !== s.machine?.mail && !isMoan(i) && !isTown(i)) ?? inbox.findLast(i => !isTown(i)); inbox = inbox.filter(i => i !== out); if (!isMoan(out)) under++; } return { ...s, inbox, under, moans }; }
// If you clean up without answering, it writes again at the bottom of the same letter. You can still answer.
export const followUp = (s, kind) => { const ids = s.inbox.filter(i => isMoan(i) && moaner(i) === kind && !s.odds[i]?.said && !s.odds[i]?.ps); return ids.length ? { ...s, odds: { ...s.odds, ...Object.fromEntries(ids.map(i => [i, { ...s.odds[i], ps: true }])) } } : s; };
// One answer each. Afterwards it can only be put away.
export const answerMoan = (s, nice) => (on(s, 'moan') && !at(s).said ? put(s, { said: nice ? 'nice' : 'rude' }) : s);
export const putAway = s => (on(s, 'moan') && at(s).said ? { ...s, open: null, inbox: s.inbox.filter(i => i !== s.open), odds: Object.fromEntries(Object.entries(s.odds).filter(([k]) => Number(k) !== s.open)), done: Object.fromEntries(Object.entries(s.done).filter(([k]) => Number(k) !== s.open)) } : s);
// What it costs to let one give up. The invoice is made the usual way, in the machine, and it is in its own name.
const BILLS = {
  lamp: ['one (1) flicker, standing', 'Three shadows, and you got every one of them wrong. They talk, you know. I am billing for the flicker.', '三个影子，你全猜错了。'],
  chair: ['one (1) seat, never sat on', 'The music stopped three times, and you were somewhere else. I kept a seat for you. It is still warm from nobody.', '音乐停了三次，你都不在。'],
  ham: ['one (1) slice, the wrong one', 'I was weighed three times, and wrongly. I know what I weigh. Everybody knows what I weigh now.', '你称错了我三次。'],
  copy: ['one (1) feeling, and one (1) copy of it', 'You let my letter go cold. I have billed you for it once. Look for a second one. There is not one. I checked twice.', '我的信凉了。请付款。'],
  late: ['waiting, by the minute, including this one', 'I waited for an answer. Waiting is what I do, but I do not do it free.', '等待是要收费的。'],
  back: ['return postage, both ways', 'I sent you a complaint. I then had to send it back to myself. I live a long way from myself.', '来回的邮费，请付。'],
  horn: ['one note, unheard', 'I complained in B flat and nobody came. That was the good note. I only had one.', '我吹了最好的音，没有人来。'],
  fri: ['one minute of your silence, at 2:05', 'You did not write back. The minute is ruined. I will need a new one.', '那一分钟坏了。请赔我一分钟。'],
  file: ['storage of one grudge, top drawer', 'I am keeping this grudge for you. It is large. It needs its own drawer.', '我替你存着这份怨气。'],
  soup: ['soup, and the damage to soup', 'I asked for one spoon. No spoon came. The soup has gone quiet. I am billing for the soup.', '没有勺子来。请付汤钱。'],
  fern: ['being looked at, and then not being looked at', 'You read my letter as a leaf would. That is my job. Please pay the leaf.', '请付叶子的工钱。'],
  gate: ['one (1) horse that did not come', 'I left the door open for a horse. Do you know what it costs to heat a portrait?', '我一直开着门等那匹马。'],
};
export function oddEmail(id) {
  if (isBill(id)) { const k = biller(id), [what, en, zh] = BILLS[k]; return { id, from: `${TITLE[k] ?? MOANS[k][0]}: ${what}`, twist: 'grudge', en, zh, want: 0, kind: k }; }
  if (isMoan(id)) return moanEmail(id);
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
export function readOdds(raw, inbox) { const n = x => (Number.isSafeInteger(x) && x >= 0 ? x : 0), out = {}; for (const id of inbox) { const p = isOdd(id) && raw?.[id]; if (p && isMoan(id)) out[id] = ['nice', 'rude'].includes(p.said) ? { said: p.said } : p.ps === true ? { ps: true } : {}; else if (p) out[id] = oddEmail(id).twist === 'wedding' ? { n: n(p.n), extra: n(p.extra) } : ['away', 'shut', 'back'].includes(p.is) ? { is: p.is } : {}; } return out; }
// What has been said so far. Only the last two, because there is no end to weddings.
export function thread(s) { const m = oddEmail(s.open), p = at(s); if (m.twist === 'moan') { const t = MOANS[m.kind]; return p.said ? [['You', t[p.said === 'nice' ? 3 : 4]], [t[0], t[p.said === 'nice' ? 5 : 6]]] : p.ps ? [[t[0], 'P.S. It is all clean now. I was not finished.']] : []; } if (m.twist === 'wedding') { const n = p.n ?? 0; return Array.from({ length: Math.min(2, n) }, (_, i) => guest(s.open, n - Math.min(2, n) + i)); } if (m.twist === 'away') return p.is === 'away' ? [['You (automatic)', 'You are away. You will be back once you have closed this inbox and opened it again.']] : p.is === 'shut' ? [['You (automatic)', 'The inbox is closed. Even to you.']] : p.is === 'back' ? [['You', 'I am back. I have read my complaint and I was right.']] : []; return []; }
export const FOUND = { wedding: 'The invoice was under the last guest. They had been sitting on it.', away: 'You are back, and you agree with yourself. Here is the invoice.' };
export const KEPT = { wedding: 'Invoice kept. You are now married to all of them, for tax reasons.', early: 'Collected, once. It will be due yesterday.', away: 'You have settled with yourself. Neither of you is happy.' };
export const picture = (s, you) => { const t = oddEmail(s.open).twist; return t === 'wedding' ? `<span class="mr-pair">${critter(s.open % 1e9 * 2 + 611)}${critter(s.open % 1e9 * 2 + 612)}</span>` : t === 'away' ? you : `<span class="mr-early"><b lang="zh-Hans">发票</b><i>${s.machine ? 'UNPAID' : 'PAID'}</i></span>`; };
