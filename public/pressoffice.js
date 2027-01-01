// The 1936 Do Not Please Press Office. Please.
export const UNION = 39, PLEASED = 1992, OVER_MS = 59000;
const SOUPS = [['Gary Minestrone', 239], ['Brenda Bisque', 41], ['Old Chowder', 1749], ['Leek Junior', 6], ['Mr. Broth', 88], ['Gazpacho, Cold', 30], ['Auntie Dumpling', 102]], GRIPES = ['The button was warm.', 'I asked it not to please.', 'There is a horse in my spoon.', 'I was here before the bowl.', 'Too pressed. One star.', 'The telescope looked at me first.', 'I would like to speak to the ladle.', 'It said please. To ME.'];
export const entry = n => { const [name, age] = SOUPS[(n - 1) % SOUPS.length]; return `“${GRIPES[(n - 1) % GRIPES.length]}” ${name}, age ${age}`; };
export const unions = n => Math.floor(n / UNION);
export const readPresses = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n >= 0 ? n : 0; };
export function setupPressOffice({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), card = document.querySelector('.press-pair'), button = $('po-press');
  let n = readPresses(store.get('presses')), over;
  const show = text => { $('po-says').textContent = text ?? `Presses: ${n.toLocaleString('en')}. Unions: ${unions(n)}.`; button.classList.toggle('po-tache', unions(n) > 0); $('po-book').replaceChildren(...[0, 1, 2].filter(i => n - i > 0).map(i => Object.assign(document.createElement('li'), { textContent: entry(n - i) }))); };
  button.onclick = () => {
    n++; store.set('presses', n); const scope = $('po-scope'); scope.classList.remove('po-suck'); void scope.getBoundingClientRect(); scope.classList.add('po-suck');
    if (n === PLEASED) { burp(12); show('THE OFFICE IS PLEASED. THIS IS ILLEGAL.'); say('The office is pleased. This is illegal.'); if (!calm()) { card.classList.add('po-over'); clearTimeout(over); over = setTimeout(() => card.classList.remove('po-over'), OVER_MS); } return; }
    if (n % UNION === 0) { burp(4); show(`THE SOUPS HAVE UNIONIZED. Local ${unions(n)}. The button has a moustache.`); return say('The soups have unionized.'); } show();
  };
  show();
}
