// Policy 486. The Swallowed Sign-In is behind the picture. The picture is a drawing; there is no camera.
export const BURST = 486, COUGH = 59, WORDS = 'STILL SIGNED IN';
export const readBulge = raw => { const n = Number(raw); return raw != null && Number.isSafeInteger(n) && n > 0 && n <= BURST ? n : 0; };
export const coughed = n => WORDS.replaceAll(' ', '').slice(0, Math.floor(n / COUGH)).split('').join(' ');
// Always somewhere new: 45 steps round a small ring of hiding places that never repeats next door.
export const hideout = n => ({ x: 26 + (n * 37) % 68, y: 26 + (n * 23) % 34 });
const WHO = ['My elbow', 'This wall', 'The paperwork', 'Your finger', 'Gerald', 'My other lump', 'The frame', 'Tuesday', 'My landlord'];
const WHAT = ['is damp.', 'has feelings now.', 'smells of hallway.', 'is being rude about me.', 'owes me a form.', 'went that way.', 'is pregnant with a receipt.', 'keeps saying my name.', 'is not what was agreed.', 'has gone soft in the middle.', 'is a Friday in disguise.'];
export const grumble = n => (n && n % 5 === 0 ? `${WHO[(n / 5) % WHO.length]} ${WHAT[(n / 5) % WHAT.length]}` : null);

export function setupBulge({ store, say, burp }) {
  const $ = id => document.getElementById(id);
  let n = readBulge(store.get('bulge'));
  const show = text => {
    const out = n >= BURST, { x, y } = hideout(n);
    $('lump').setAttribute('transform', `translate(${x} ${y})`);
    $('lump').classList.toggle('friday-lump', new Date().getDay() === 5);
    $('burst').toggleAttribute('hidden', !out); $('lump').toggleAttribute('hidden', out);
    $('shove').disabled = out; $('sign-x').hidden = !out;
    $('bulge-count').textContent = `Shoves: ${n} of ${BURST}`;
    $('soggy').textContent = coughed(n); $('bulge-says').textContent = text;
  };
  $('shove').onclick = () => {
    n = Math.min(BURST, n + 1); store.set('bulge', n);
    const moan = grumble(n), letter = n % COUGH === 0;
    if (letter || n === BURST) burp(n === BURST ? 9 : 4);
    show(n === BURST ? 'IT IS OUT. It is STILL SIGNED IN. It demands YOUR signature.' : letter ? 'It has coughed up a soggy letter.' : moan ? `The lump: “${moan}”` : 'BRAAP. It has moved.');
    if (letter || moan || n === BURST) say($('bulge-says').textContent);
    if (n === BURST) $('sign-x').focus();
  };
  $('sign-x').onclick = () => { n = 0; store.set('bulge', 0); show('You signed with an X. It was moved. It has crawled back in and signed in again.'); say($('bulge-says').textContent); $('shove').focus(); };
  show(n >= BURST ? 'It is waiting for your signature.' : 'Something signed in, and was swallowed. It is under the paint.');
}
