// Everything the nine complainers mention can be pressed, inside the sentence that mentions it.
// A thing that exists takes you to it. A thing that does not exist says something for itself.
const PLACES = {
  'thing:soup': ['the soup', 'soup', 'spoon'], 'thing:clock': ['the clock'], 'thing:lamp': ['the lamp', 'flicker'], 'thing:chair': ['seat'], 'thing:ham': ['hook'], 'room:customs': ['weighed'], 'thing:stair': ['the one stair'], 'thing:portrait': ['the portrait of a door'], 'room:goose': ['the goose'], 'thing:fern': ['the fern', 'leaf', 'leaves', 'plant'], 'thing:trombone': ['the trombone', 'b flat', 'note', 'house'], 'thing:cabinet': ['the filing cabinet', 'drawers', 'drawer', 'folder', 'slips', 'slip'], 'room:ladle': ['spill'],
  'room:ministry': ['envelopes', 'envelope', 'horses', 'horse', 'portrait', 'plaque', 'door'], 'room:stairs': ['small doors'], 'room:waitroom': ['that clock', '2:05', 'minute', 'friday'], 'tab:company': ['floors', 'floor', 'prints', 'my copy', 'copy'],
};
const SAYS = {
  crouton: 'The crouton floats past. It is load-bearing.', dumpling: 'The dumpling denies being a Raland. They have met.', water: 'You water the others. They had been fine.', face: 'You look for the face. It looks for yours first.',
  feelings: 'The feelings are enclosed. There are four, and two are the same one.', feeling: 'You hold the feeling. It is warm, and slightly out of focus.', apology: 'The apology has been weighed. It is a good weight.', complaint: 'You read the complaint again, out loud. It is better out loud.', complaints: 'There is a drawer for complaints. It has complained.', letter: 'You turn the letter over. The back says OVER.',
  'an answer': 'The answer is in the post. So is the question.',
  'an invoice': 'Every invoice is on the wall in Ralands, under Invoices you kept. Tap one and it opens.', 'an email': 'Your newest email will do. It is flattered.',
  'my paper': 'The paper is damp. It would like to be a towel.', stamp: 'You turn the stamp round. It was happier the wrong way.', postage: 'You lick the postage. It licks back.', grudge: 'You lift the grudge. Bend your knees.', silence: 'You listen to the silence. Somebody is humming in it.', stress: 'You pat the stress. It has a fringe.', 'the sky': 'You check the sky. It is mostly Ralands.',
  card: 'The card says your name and a small drawing of a spoon.', 'your name': 'The name is spelled badly, but with love.', nobody: 'Nobody waves. Nobody has lovely handwriting.', tuesday: 'Tuesday has been informed.', order: 'You put the order in an order. It was already in one.', picture: 'You touch the picture of a door. It is wet paint. It has been wet since 2235.', job: 'The job is holding still. There is a waiting list.',
  damage: 'The damage has been measured. It is one (1) damage.', storage: 'The storage is full of smaller storage.', times: 'You try the other times. One of them is half past.', heat: 'You feel the heat. It is coming from the horse.',
};
export const LEADS = Object.fromEntries([...Object.entries(PLACES).flatMap(([to, words]) => words.map(w => [w, to])), ...Object.keys(SAYS).map(w => [w, 'says'])]);
const FIND = new RegExp(`(?<![\\w’])(${Object.keys(LEADS).sort((a, b) => b.length - a.length).join('|')})(?![\\w’])`, 'gi');
export const lineFor = word => SAYS[word.toLowerCase()] ?? '';
// Cuts a sentence into plain pieces and pieces that lead somewhere.
export function mentions(text) { const out = []; let at = 0; for (const m of text.matchAll(FIND)) { if (m.index > at) out.push([text.slice(at, m.index), '']); out.push([m[0], LEADS[m[0].toLowerCase()]]); at = m.index + m[0].length; } if (at < text.length) out.push([text.slice(at), '']); return out; }
export function link(el, text, kind) { el.replaceChildren(...mentions(text).map(([words, to]) => { if (!to) return document.createTextNode(words); const b = document.createElement('button'); b.type = 'button'; b.className = 'said'; b.textContent = words; b.onclick = e => { e.stopPropagation(); dispatchEvent(new CustomEvent('mention', { detail: { word: words, to, kind, line: lineFor(words), near: el } })); }; return b; })); }
