// Plumbing Law 2719. The pipe is full of podiums and every one of them has a point.
export const TOTAL = 3629, GOAL = 3628, IGNORE_MS = 5040;
export const backwards = d => d.getHours() === 2 && d.getMinutes() === 57;
export const flush = (gone, back = false) => Math.max(0, Math.min(GOAL, gone + (back ? -1 : 1)));
export const climb = gone => (gone >= GOAL ? gone : Math.max(0, gone - 2));
export const readDrain = raw => { const n = Number(raw); return raw != null && Number.isInteger(n) && n >= 0 && n <= GOAL ? n : 0; };
const POINTS = ['“In conclusion, glug.”', '“I yield the rest of my tiiiiime.”', '“My opponent is ALSO wet.”', '“Let the record show I was a tree once.”', '“POINT OF ORDER! Point of blub.”', '“I had SLIDES!”', '“History will remember my knob.”', '“This is not a drain, it is a PLATFORM.”', '“One more thing. Bloop.”'];
export const argument = n => POINTS[n % POINTS.length];
export function setupPodiumDrain({ store, say, burp }) {
  const $ = id => document.getElementById(id), button = $('drain');
  let gone = readDrain(store.get('drain')), resting = false, timer;
  const show = text => { const done = gone >= GOAL; $('drain-count').textContent = done ? 'One podium left. It concedes.' : `Podiums in the pipe: ${(TOTAL - gone).toLocaleString('en')}. All shouting.`; $('drain-says').textContent = done ? 'You are hereby appointed DEPUTY DRAIN.' : text ?? 'Each press flushes one. Take your mouse away between presses.'; button.disabled = done; };
  const save = () => store.set('drain', gone);
  button.addEventListener('pointerleave', () => { resting = false; });
  button.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); });
  button.onclick = e => {
    if (e.pointerType === 'mouse') { if (resting) return show('That mouse is resting. Leave, and come back.'); resting = true; }
    const back = backwards(new Date()); gone = flush(gone, back); save(); clearTimeout(timer);
    if (gone >= GOAL) { burp(12); show(); return say('The last podium concedes. You are Deputy Drain.'); }
    show(back ? 'IT IS 2:57. The pipe runs backwards. One came OUT.' : argument(gone));
    timer = setTimeout(() => { const was = gone; gone = climb(gone); save(); if (gone !== was) show(`${was - gone === 2 ? 'TWO' : 'ONE'} climbed back up. FURIOUS.`); }, IGNORE_MS);
  };
  show();
}
