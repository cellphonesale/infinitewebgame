// Ordinance 113. The Pile has assigned seating.
export const FIRST_SEAT = 113, SEATS = 5, EVERY = 137;
const NAMES = { sulk: 'CLOCK. OFFENDED.', forgiven: 'CERTIFICATE. SMUG.', hatchling: 'DUCK. NOT SORRY.', audit: 'AUDIT. EARLY.', towed: 'HOUSE. EMPTY.', 'paper-pet': 'RECEIPT. CHEWING.', jar: 'JAR. DAMP.', payslip: 'PAYSLIP. BLANK.', dozer: 'MOUSE. RESTING.', rinse: 'RINSE 3203. INNOCENT.', 'booth-pass': 'BROWSER. STATELESS.', lectern: 'LECTERN. UNFINISHED.', 'hair-tally': 'HAIR. HEAVY.', 'update-chip': 'UPDATE. PATIENT.', phone: 'PHONE. HURT.', form355: 'LUNCH. LOOSE.', wool: 'MINISTRY. UNPAIRED.', 'crumb-radio': 'RADIO. WET.', 'court-slip': 'COURT. DROWSY.', phonein: 'SWITCHBOARD. CRACKLY.', soupline: 'HOTLINE. BROTHY.', suits: 'LAWSUITS. NEIGHBOURLY.', 'book-hidden': 'PHONE BOOK. SORE.', hearing: 'TWO LAWYERS. ONE CHAIR.', lodger: 'BUILDER. LEANING.' };
export const card = (id, i, refuses) => (refuses ? 'CONSCIENTIOUS SITTER' : i >= SEATS ? `STANDING: ${NAMES[id]} FURIOUS.` : `SEAT ${FIRST_SEAT + i}: ${NAMES[id]}`);
// Everybody moves one seat along, except those who refuse, who keep the seat they have.
export function shuffle(ids, refuse = []) {
  const at = ids.map((id, i) => i).filter(i => !refuse.includes(ids[i])), out = ids.slice();
  at.forEach((i, k) => { out[at[(k + 1) % at.length]] = ids[i]; });
  return out;
}
export function setupUsher({ say }) {
  const $ = id => document.getElementById(id), stack = $('pile-stack'), banner = $('usher');
  let order = [], seconds = 0;
  const here = () => [...stack.children].filter(c => !c.hidden && NAMES[c.id]);
  const seat = (refuse = []) => {
    const ids = here().map(c => c.id);
    order = [...order.filter(id => ids.includes(id)), ...ids.filter(id => !order.includes(id))];
    order.forEach((id, i) => { const c = $(id), text = card(id, i, refuse.includes(id)); c.style.order = i; if (c.dataset.seat !== text) c.dataset.seat = text; });
  };
  new MutationObserver(() => seat()).observe(stack, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
  setInterval(() => {
    if (document.hidden || document.querySelector('dialog[open]') || document.body.classList.contains('sedated') || ++seconds < EVERY) return;
    seconds = 0; if (!here().length) return;
    const refuse = here().filter(c => c.matches(':hover') || c.contains(document.activeElement)).map(c => c.id);
    seat(); order = shuffle(order, refuse); seat(refuse);
    banner.hidden = false; say(banner.textContent); setTimeout(() => { banner.hidden = true; seat(); }, 7000);
  }, 1000);
  seat();
}
