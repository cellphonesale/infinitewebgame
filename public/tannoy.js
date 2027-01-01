// Policy 203. The office has just been reset. This is pretend: nothing here reads or writes a save.
export const SCORE = 3722, DROP = 7;
export const score = clicks => Math.max(0, SCORE - clicks * DROP);
const DO = ['lick', 'encourage', 'BRAP sideways at', 'marry', 'iron', 'whisper to', 'butter', 'promote', 'apologise to', 'sit inside', 'outstare', 'rename', 'feed'];
const IT = ['the ledger', 'the fern', 'the carpet', 'Gerald', 'the fire exit', 'the soup', 'the other tannoy', 'your chair', 'the horse', 'the moon', 'this notice'];
// 13 and 11 share no factor, so 143 notices pass before one repeats.
export const notice = i => `PLEASE DO NOT ${DO[i % DO.length]} ${IT[i % IT.length]}`;
export const inside = (r, p) => !!p && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;

export function setupTannoy({ say, burp }) {
  const $ = id => document.getElementById(id), obey = $('obey'), list = $('tannoy-list');
  let clicks = 0, mouse = null, resting = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse = { x: e.clientX, y: e.clientY };
    if (resting && !inside(obey.getBoundingClientRect(), mouse)) { resting = false; obey.textContent = 'OBEY'; }
  }, { passive: true });
  const tell = text => { $('tannoy-says').textContent = text; say(text); };
  $('horn').onclick = () => {
    const li = document.createElement('li'); li.textContent = notice(clicks++); list.prepend(li);
    $('tannoy-score').textContent = `Compliance Score: ${score(clicks)}`;
    $('tannoy-panel').hidden = false; burp(2);
    tell('THE OFFICE HAS JUST BEEN RESET. PLEASE DO NOT—');   // first, because it changes where the button lands
    if (obey.hidden) { obey.hidden = false; obey.textContent = 'OBEY'; resting = inside(obey.getBoundingClientRect(), mouse); }
  };
  obey.onclick = e => {
    // A key press or a finger is always deliberate. A mouse that was already here is not.
    if (resting && e.detail) { obey.textContent = 'LEAVE, THEN OBEY'; return tell('You were already standing there. That does not count. Move off and come back.'); }
    list.replaceChildren(); obey.hidden = true; $('horn').focus({ preventScroll: true });
    tell('The list has been cleared, because records were reset. Your score was not.');
  };
  $('tannoy-close').onclick = () => { $('tannoy-panel').hidden = true; $('horn').focus({ preventScroll: true }); };
}
