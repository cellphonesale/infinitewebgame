// The quiet room. Nothing in here is a joke, and nothing in here is saved or sent.
// It is a way to gather your thoughts about mood, not a validated test, and it never names a diagnosis.
export const SIGNS = [
  'I had so much energy, or felt so good or wound up, that other people noticed',
  'I was much more irritable or argumentative than I usually am',
  'I slept far less than usual and did not feel tired',
  'I talked more or faster than usual',
  'My thoughts raced, or jumped from one thing to the next',
  'I was very easily distracted',
  'I took on far more than usual, or could not keep still',
  'I felt unusually important, or able to do anything',
  'I did things that were risky or out of character, such as spending a lot of money',
];
export function reflect({ signs = 0, together = '', trouble = '', low = '' }) {
  const hard = trouble === 'moderate' || trouble === 'serious';
  if (signs >= 5 && together === 'yes' && hard) return 'talk';
  if (signs >= 3 || hard || low === 'yes') return 'mention';
  return 'little';
}
export const WORDS = {
  talk: ['This is worth talking to a doctor about.', 'You described several changes that came at the same time and caused real difficulty. Those can happen in bipolar disorder. They can also come from other things, such as thyroid problems, medication, drugs, trauma, ADHD or lack of sleep. Only a professional who talks with you can tell which, and there is good treatment for it.'],
  mention: ['Some of this could be worth mentioning to a doctor.', 'What you ticked does not point clearly to one thing. If it worries you, gets in your way or keeps coming back, that is reason enough to bring it up.'],
  little: ['You did not describe much of a pattern here.', 'That cannot rule anything out. If something still feels wrong, trust that, and talk to someone about it.'],
};

export function setupQuiet() {
  const $ = id => document.getElementById(id), room = $('quiet'), form = $('quiet-form');
  $('quiet-signs').replaceChildren(...SIGNS.map(text => {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox'; box.name = 'sign';
    label.append(box, ` ${text}`);
    return label;
  }));
  const fresh = () => { form.reset(); form.hidden = false; $('quiet-result').hidden = true; room.scrollTop = 0; };
  $('quiet-door').onclick = () => { fresh(); room.showModal(); };
  for (const b of room.querySelectorAll('.quiet-leave')) b.onclick = () => room.close();
  room.onclose = fresh;   // answers are gone as soon as you leave
  form.onsubmit = e => {
    e.preventDefault();
    const signs = form.querySelectorAll('[name=sign]:checked').length;
    const [head, body] = WORDS[reflect({ signs, together: form.elements.together.value, trouble: form.elements.trouble.value, low: form.elements.low.value })];
    $('quiet-head').textContent = head; $('quiet-body').textContent = body;
    form.hidden = true; $('quiet-result').hidden = false;
    room.scrollTop = 0; $('quiet-head').focus();
  };
}
