// The 2405 Deductible Egg. Audited every Friday at 3:38.
export const SHELL = 2656, HIT = 338;
export const strike = shell => Math.max(0, shell - HIT);
export const due = d => d.getDay() === 5 && d.getHours() % 12 === 3 && d.getMinutes() === 38;
export const overlaps = (a, b) => a.left < b.right && b.left < a.right;
export const DENIALS = ['“There was no egg.”', '“I have never met a crumb.”', '“This is not my shell.”', '“I am a different Dennis.”'];
export function setupEggAudit({ say, burp, calm }) {
  const $ = id => document.getElementById(id), room = $('yolk-room'), egg = $('yolk-egg'), shot = $('yolk-shot');
  let shell = SHELL, fired = 0, hatched = 0, busy = false;
  const show = text => { $('yolk-shell').textContent = `Shell: ${shell.toLocaleString('en')} of ${SHELL.toLocaleString('en')} crumbs`; $('yolk-says').textContent = text; egg.style.setProperty('--crack', 1 - shell / SHELL); };
  const hatch = () => {
    hatched++; burp(6); egg.classList.add('yolk-out'); const text = `DENNIS YOLK, accountant: ${DENIALS[(hatched - 1) % DENIALS.length]} He bills you one Raland. (Pretend.)`; show(text); say(text); $('yolk-card').textContent = `Dennis Yolk has denied everything ${hatched} time${hatched === 1 ? '' : 's'}.`;
    setTimeout(() => { egg.classList.remove('yolk-out'); shell = SHELL; busy = false; show('He has crawled back in. The egg is whole. Nothing happened.'); }, 4500);
  };
  $('yolk-fire').onclick = async () => {
    if (busy) return; busy = true; fired++; shot.removeAttribute('hidden'); const far = shot.getBoundingClientRect().top - egg.getBoundingClientRect().top - egg.offsetHeight / 2;
    if (!calm()) await shot.animate([{ transform: 'none' }, { transform: `translateY(${-far}px) rotate(540deg)` }], { duration: 420, easing: 'ease-out' }).finished.catch(() => {});
    const hit = overlaps(shot.getBoundingClientRect(), egg.getBoundingClientRect()); shot.setAttribute('hidden', '');
    if (!hit) { busy = false; return show(`Invoice ${fired} missed. The wall has been audited.`); }
    const was = shell; shell = strike(shell); if (!shell) return hatch(); busy = false; show(`HIT. ${was - shell} crumbs deducted.`);
  };
  $('yolk-open').onclick = () => { if (!busy) show(due(new Date()) ? 'IT IS 3:38 ON FRIDAY. THE EGG IS DUE.' : 'The egg would like to be left out of this.'); room.classList.toggle('yolk-still', calm()); room.showModal(); };
  $('yolk-leave').onclick = () => room.close();
  const check = () => { $('yolk-due').hidden = !due(new Date()); }; setInterval(check, 20000); check(); show('');
}
