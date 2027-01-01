// Snooze Court, night session. The town sues the Unsigned Globe Depot for staying up.
export const WITNESSES = 1791, NEEDED = 4, BLANKET_MS = 17000;
export const ROUNDS = [
  ['It blinked.', 'It was winking. At the law.'], ['It was seen near a lamp.', 'The lamp started it.'], ['It said it was “just resting its oceans”.', 'They WERE tired oceans.'],
  ['It asked for a glass of water. It is MOSTLY WATER.', 'My client gets thirsty at the poles.'], ['It has been spinning SINCE BEDTIME.', 'It was spinning BEFORE bedtime. That is called a CAREER.'],
  ['One half of it is ALWAYS AWAKE!', 'The other half is ALWAYS SORRY!'], ['IT HAS NEVER HAD EYELIDS!', 'AND NEITHER HAS THE LAW!'],
];
// Objecting only works on a judge who is awake. Yawning only works on one who is not.
export const right = (awake, choice) => choice === (awake ? 'object' : 'yawn');
export const verdict = won => won >= NEEDED;
export const session = d => d.getHours() % 12 === 2 && d.getMinutes() === 33;
export function setupNightCourt({ store, say, burp, calm }) {
  const $ = id => document.getElementById(id), room = $('snooze-court');
  let round = 0, won = 0, awake = true, clear = 0, timer;
  const show = text => {
    const r = Math.min(round, ROUNDS.length - 1);
    $('court-round').textContent = `Round ${r + 1} of ${ROUNDS.length}. Won: ${won}`; $('prosecution').textContent = `PROSECUTION: ${ROUNDS[r][0]}`; $('defence').textContent = `DEFENCE: ${ROUNDS[r][1]}`;
    $('defence').style.fontSize = $('prosecution').style.fontSize = `${1.05 + r * 0.1}rem`;
    room.classList.toggle('nodding', !awake); $('judge-mood').textContent = awake ? 'Judge Pillow is WIDE AWAKE.' : 'Judge Pillow is NODDING OFF.'; $('ruling').textContent = text;
  };
  const start = () => { if (document.querySelector('dialog[open]')) return; round = won = 0; awake = Math.random() < 0.5; $('court-moves').hidden = false; $('court-over').hidden = true; show(`All ${WITNESSES.toLocaleString('en')} globes saw it. Object if the judge is awake. Yawn if not.`); room.showModal(); };
  const off = () => { clearTimeout(timer); $('blanket').hidden = true; };
  const choose = choice => {
    const ok = right(awake, choice); if (ok) won++; round++; awake = Math.random() < 0.5;
    const ruling = ok ? (choice === 'object' ? 'SUSTAINED. The judge has sat up.' : 'The judge yawned back. That is binding.') : (choice === 'object' ? 'You woke the judge. That counts against you.' : 'The judge saw that yawn. CONTEMPT.');
    if (round < ROUNDS.length) { show(ruling); return say(ruling); }
    const free = verdict(won); $('court-moves').hidden = true; $('court-over').hidden = false; burp(5);
    show(free ? `NOT GUILTY, ${won} to ${ROUNDS.length - won}. The globes may stay up. All ${WITNESSES.toLocaleString('en')} are cheering, silently.` : `GUILTY, ${ROUNDS.length - won} to ${won}. You have been sentenced to A BLANKET.`); say($('ruling').textContent);
    if (!free) { $('blanket').hidden = false; clearTimeout(timer); timer = setTimeout(off, BLANKET_MS); }
  };
  $('object').onclick = () => choose('object'); $('yawn').onclick = () => choose('yawn');
  $('court-over').onclick = $('court-exit').onclick = () => room.close(); $('kick').onclick = off; $('court-open').onclick = start; $('court-slip').hidden = false;
  setInterval(() => {
    clear = document.querySelector('dialog[open]') ? 0 : clear + 1; const now = new Date(), day = now.toDateString();
    if (!session(now) || store.get('court-day') === day || clear < 10 || document.hidden || calm()) return;
    store.set('court-day', day); start();
  }, 1000);
}
