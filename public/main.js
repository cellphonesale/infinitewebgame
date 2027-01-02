import { openStore } from './store.js';
import { makeRound, check, sizeFor, shuffle } from './rules.js';
import { THINGS, makeGuest, drawGuest, guestShapes, drawBranch, drawGlobe, countryX, GLOBE_WRAP } from './art.js';
import { savedTwigs, isAlarmTime } from './branch.js';
import { savedCountries, countryName, newStare, stare } from './globe.js';
import { setupHorse } from './horse.js';
import { setupSocks } from './socks.js';
import { setupStairs } from './stair.js';
import { setupDucks } from './ducks.js';
import { setupPlaza } from './plaza.js';
import { setupSignIn } from './signin.js';
import { setupNobody } from './nobody.js';
import { setupAlarm } from './alarm.js';
import { setupUnwell } from './unwell.js';
import { setupQuiet } from './quiet.js';
import { setupHoof } from './hoof.js';
import { setupWarning } from './warning.js';
import { setupBazaar } from './bazaar.js';
import { setupStare } from './stare.js';
import { setupHole } from './hole.js';
import { setupSuitcase } from './suitcase.js';
import { setupDeposit } from './deposit.js';
import { makePurse } from './purse.js';
import { GAMES, setupLobby } from './casino.js';
import { arcadeGames, burpWord } from './arcade.js';
import { setupRepo } from './repo.js';
import { setupUnlock } from './unlock.js';
import { setupOdometer } from './odometer.js';
import { setupBulge } from './bulge.js';
import { setupCrumb } from './crumb.js';
import { setupTannoy } from './tannoy.js';
import { setupWaitroom } from './waitroom.js';
import { setupReceipt } from './receipt.js';
import { setupMuseum } from './museum.js';
import { setupLostProperty } from './lostproperty.js';
import { setupDebate } from './debate.js';
import { setupPleaseDoNot } from './pleasedonot.js';
import { setupMortgage } from './mortgage.js';
import { setupWitness } from './witness.js';
import { setupGrievance } from './grievance.js';
import { setupDependent } from './dependent.js';
import { setupPile } from './pile.js';
import { setupUsher } from './usher.js';
import { setupIdle } from './idle.js';
import { setupUbend } from './ubend.js';
import { setupResting } from './resting.js';
import { setupRinse } from './rinse.js';
import { setupBrowserPass } from './browserpass.js';
import { setupHeadphones } from './headphones.js';
import { setupReset } from './reset.js';
import { setupHorsehair } from './horsehair.js';
import { setupToiletCentral } from './toiletcentral.js';
import { setupCustoms } from './customs.js';
import { setupUpdate } from './update1859.js';
import { setupWorld } from './world.js';
import { setupVisits } from './visits.js';
import { setupLunchbox } from './lunchbox.js';
import { setupSecession } from './secession.js';
import { setupTide } from './tide.js';
import { setupExtensions } from './extensions.js';
import { setupNightCourt } from './nightcourt.js';
import { setupDisco } from './discodome.js';
import { setupSnooze } from './snooze.js';
import { setupPhoneIn } from './phonein.js';
import { setupGooseCopier } from './goosecopier.js';
import { setupToaster } from './toaster.js';
import { setupUtah } from './utahgrid.js';
import { setupDistricts } from './districts.js';
import { setupAtlas, nameOf } from './atlas.js';
import { sulkArt } from './sulks.js';
import { LATER } from './oddmail.js';
import { setupTabs } from './tabs.js';
import { setupTown, ART } from './town.js';
import { find, setupWires } from './wires.js';
import { GIFT, setupTownmail } from './townmail.js';
import { guardQuiet } from './bigshow.js';
import { setupPayoff, PAYFACE } from './payoff.js';
import { setupSquare } from './square.js';
import { setupCraft } from './craft.js';
import { load as loadLore } from './lore.js';
import { setupLiving } from './living.js';
import { setupHook } from './hook.js';
import { hum, shared } from './hooks.js';
import { setupLetGo } from './letgo.js';
import { setupSpat, PEOPLE } from './spat.js';
import { setupDepth } from './depth.js';
import { setupBallot } from './ballot.js';
import { setupRare, picture as rarePicture } from './rare.js';
import { setupJudge } from './judge.js';
import { setupAftermath, FACES } from './aftermath.js';
import { setupParlour } from './parlour.js';
import { setupWorld as setupGlobeWorld } from './globeworld.js';
import { setupMarket } from './market.js';
import { setupCompany, floorName } from './company.js';
import { setupMailroom, newestMail } from './mailroom.js';
import { setupSleepwalk } from './sleepwalk.js';
import { setupShredder } from './shredder.js';
import { setupRaland } from './raland.js';
import { setupSpa } from './spa.js';
import { setupBathBill } from './bathbill.js';
import { setupBurpLine } from './burpline.js';
import { setupGooseTower } from './goosetower.js';
import { setupToadNoodle } from './toadnoodle.js';
import { setupSockPassport } from './sockpassport.js';
import { setupEggAudit } from './eggaudit.js';
import { setupSwirlSuit } from './swirlsuit.js';
import { setupTallyFire } from './tallyfire.js';
import { setupSockBreach } from './sockbreach.js';
import { setupNapAppeal } from './napappeal.js';
import { setupPlungerScope } from './plungerscope.js';
import { setupEyelid } from './eyelid.js';
import { setupLunchPodiums } from './lunchpodium.js';
import { setupSoupReset } from './soupreset.js';
import { setupPressOffice } from './pressoffice.js';
import { setupButton362 } from './button362.js';
import { setupToadFerry } from './toadferry.js';
import { setupTurtle } from './turtle.js';
import { setupSoupLine } from './soupline.js';
import { setupTrain } from './invoicetrain.js';
import { setupGlobeLoose } from './globeloose.js';
import { setupShredder238 } from './shredder238.js';
import { setupPodiumDrain } from './podiumdrain.js';
import { setupPuddles } from './puddleweighin.js';
import { setupAcquisition } from './acquisition.js';
import { setupComplaints } from './complaints.js';
import { setupDrizzle } from './drizzle.js';
import { setupBuilders } from './builders.js';
import { setupLeftHand, scrolled, scrollRoom } from './lefthand.js';
import { setupFriday } from './friday.js';
import { organAt, ORGANS } from './gut.js';

const $ = id => document.getElementById(id);
const MAX = 5;
const CUP = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M3 4h14v6a6 6 0 01-6 6H9a6 6 0 01-6-6zM17 6h2a3 3 0 010 6h-2M4 19h12" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const PLACES = ['in another county', 'past the quarry', 'at the far roundabout', 'at the end of the road', 'passing the neighbours', 'at the gate', 'on the path', 'on the step'];
const TITLES = ['Something is coming.', 'Something else is coming.', 'Something else entirely is coming.', 'Something else again is coming.'];

const store = openStore();

let round = 0, composure = MAX, lodgers = [], guest, items, rules, at, got, picked = null;
let elapsed = 0, limit = 60, wander = 0, running = false;
let best = Number(store.get('best')) || 0;

// --- sound -------------------------------------------------------------
let audio;
function beep(notes) {
  if (!$('sound').checked) return;
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach(([f, t, d]) => {
    const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + t;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.12, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(g).connect(audio.destination); o.start(s); o.stop(s + d);
  });
}

// --- the Main Branch ---------------------------------------------------
let twigs = savedTwigs(store.get('twigs')), alarm = false, speechEnds = 0, nextScream = 0;
function drawTheBranch() {
  $('branch').innerHTML = drawBranch(twigs, alarm);
  $('branch').setAttribute('aria-label', `The Main Branch, ${twigs} twigs${alarm ? ', screaming, in a nightcap' : ''}`);
  $('branch').classList.toggle('alarm', alarm);
}
function growTwig() {
  twigs = Math.max(twigs, savedTwigs(store.get('twigs'))) + 1;   // another tab may have grown it too
  store.set('twigs', twigs);
  drawTheBranch();
}
function branchSays(text) {
  $('branch-says').textContent = text;
  $('branch-says').hidden = !text;
}
$('branch').onclick = () => {
  const text = `NO FORCE. ONLY PUSH. ${twigs} twigs.`;
  branchSays(text); $('live').textContent = text;
  speechEnds = performance.now() + 4000;
};
// Runs all the time, whether or not anything is coming.
function tendBranch() {
  const now = performance.now(), ringing = isAlarmTime(new Date());
  if (ringing !== alarm) {
    alarm = ringing; drawTheBranch();
    if (alarm) $('live').textContent = 'It is 1:18. The Main Branch is screaming.';
    else if (!speechEnds) branchSays('');
  }
  if (speechEnds && now > speechEnds) { speechEnds = 0; branchSays(''); }
  if (alarm && !speechEnds && $('branch-says').hidden) branchSays('AAAAAAAAA! 1:18!');
  if (alarm && !document.hidden && now > nextScream) {
    nextScream = now + 1000;
    beep([[1180, 0, 0.18], [890, 0.2, 0.18], [1180, 0.4, 0.18], [890, 0.6, 0.18]]);
  }
}

// --- the shelf ---------------------------------------------------------
const say = text => { $('live').textContent = text; };
setupHorse({ store, say });
setupStairs({ store, say });
setupDucks({ say });
setupPlaza({ store, say });
setupSignIn({ store, say });
setupAlarm({ store, say });
setupQuiet();
setupHoof({ store });
setupWarning({ store, say });
setupBazaar({ store, say });
setupStare({ store, say });
setupHole({ store, say });
const unwell = setupUnwell({ store, say, pictures: THINGS.map(t => t.svg) });
const organ = () => organAt(scrolled() / scrollRoom());
const corner = setupFriday({ store, organ });

// --- burps, casinos and things that grow -------------------------------
let burps = Number(store.get('burps')) || 0; shared('burps', v => { burps = Number(v) || 0; });
function burp(size = 1, quietly = false) {
  if ($('quiet').open) return;   // never in the quiet room
  store.set('burps', ++burps);
  const el = document.createElement('b'), host = document.querySelector('dialog[open]') ?? document.body;   // dialogs cover the page, so burp inside them
  el.className = 'burp'; el.textContent = burpWord(size); el.style.left = `${5 + Math.random() * 50}%`; el.style.top = `${12 + Math.random() * 55}vh`;
  el.style.fontSize = `${Math.min(5, 1 + size * 0.35)}rem`;
  if (!quietly && !document.body.classList.contains('sedated')) { host.append(el); setTimeout(() => el.remove(), 1400); }
  if (!$('sound').checked) return;
  audio ??= new AudioContext(); audio.resume();
  const t = audio.currentTime, d = 0.25 + Math.min(1.4, size * 0.13), o = audio.createOscillator(), wob = audio.createOscillator(), depth = audio.createGain(), low = audio.createBiquadFilter(), g = audio.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(120, t); o.frequency.linearRampToValueAtTime(58, t + d);
  wob.frequency.value = 23; depth.gain.value = 22; wob.connect(depth).connect(o.frequency);
  low.type = 'lowpass'; low.frequency.setValueAtTime(700, t); low.frequency.linearRampToValueAtTime(260, t + d);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(low).connect(g).connect(audio.destination); o.start(t); wob.start(t); o.stop(t + d); wob.stop(t + d);
}
const arcade = arcadeGames({ store, burpTotal: () => burps });
const lobby = setupLobby({ purse: makePurse(store), say, burp, poop: unwell.deposit });
lobby.add('casino', { name: 'CASINO DE LA POO', hello: 'Welcome. Everything here is a game and nothing here is money. Pick a table.', games: [...GAMES, { ...arcade[0], after: 3 }], bets: true });
lobby.add('arcade', { name: 'THE ARCADE', hello: 'LOL. XD. Pick a machine.', games: arcade });
$('enter-casino').onclick = () => lobby.enter('casino');
$('enter-arcade').onclick = () => lobby.enter('arcade');
setupRepo({ store, say });
setupOdometer({ store, say, burp });
setupBulge({ store, say, burp });
setupTannoy({ say, burp });
setupWaitroom({ store, say, burp });
setupReceipt({ store, say, burp });
setupMuseum({ store, say, burp });
setupLostProperty({ store, say, burp });
setupDebate({ store, say, burp });
setupPleaseDoNot({ store, say, burp });
setupMortgage({ say });
setupWitness({ say, burp });
setupGrievance({ store, say, burp });
setupDependent({ say, burp });
setupPile();
setupIdle({ store, say });
setupUbend({ store, say, burp });
setupResting({ store, say });
setupRinse({ store, say, burp });
setupBrowserPass({ store, say, burp });
setupHeadphones({ store, say, burp });
setupReset({ store, say });
setupHorsehair({ store, say, burp });
setupToiletCentral({ store, say, burp });
setupCustoms({ store, say, burp });
setupUpdate({ store, say, burp });
setupVisits();
const districts = setupDistricts({ store, nameOf });
setupLunchbox({ store, say, burp, calm: unwell.quiet });
setupSecession({ store, say, burp });
setupTide({ store, say, calm: unwell.quiet });
setupExtensions({ store, say, burp });
setupNightCourt({ store, say, burp, calm: unwell.quiet });
setupAcquisition({ store, say });
setupSleepwalk({ store, say, calm: unwell.quiet });
setupShredder({ say, calm: unwell.quiet, goTo: districts.goTo });
const office = setupRaland({ store, say, burp });
setupSpa({ say, office });
setupBathBill({ store, say, burp });
setupNapAppeal({ store, say, burp });
const burpLine = setupBurpLine({ store, say, burp, office });
setupGooseTower({ store, say, burp, office });
setupToadNoodle({ store, say, burp, office, calm: unwell.quiet });
setupSockPassport({ store, say, burp, calm: unwell.quiet });
setupEggAudit({ say, burp, calm: unwell.quiet });
setupSwirlSuit({ say, burp });
setupTallyFire({ store, say, burp });
setupSockBreach({ say, burp });
setupPlungerScope({ store, say, burp, calm: unwell.quiet });
setupEyelid({ say, calm: unwell.quiet });
setupLunchPodiums({ store, say, burp });
setupSoupReset({ say, burp, calm: unwell.quiet });
setupPressOffice({ store, say, burp, calm: unwell.quiet });
let rareOnes = null, ballot = null;   // filled in once the court exists
setupButton362({ store, say, office, react: () => ballot?.react() ?? '' });
setupToadFerry({ store, say, burp, office, calm: unwell.quiet });
setupTurtle({ store, say, burp, office });
setupSoupLine({ store, say, burp });
setupTrain({ store, say, burp, calm: unwell.quiet });
const loose = setupGlobeLoose({ say, burp, office, calm: unwell.quiet, pinned: () => pins.list().map(p => ({ name: p.name, art: pins.face(p.id) })) });
$('globe-out').onclick = () => { if (!loose.roll(true)) $('globe-rolled').textContent = 'Something enormous is already out. Wait for it to leave.'; };
setupShredder238({ store, say, burp, office, calm: unwell.quiet });
setupPodiumDrain({ store, say, burp });
setupPuddles({ store, say, burp });
setupUtah({ store, say, calm: unwell.quiet });
setupComplaints({ store, say, calm: unwell.quiet });
setupToaster({ store, say, burp, calm: unwell.quiet });
setupGooseCopier({ store, say, burp, calm: unwell.quiet });
setupPhoneIn({ store, say, burp, goTo: districts.goTo });
setupSnooze({ store, say, burp, calm: unwell.quiet });
setupDisco({ store, say, burp, calm: unwell.quiet });
const tabs = setupTabs({ store });
const things = setupParlour({ store, say, office, things: THINGS, newest: () => newestMail(store.get('mailroom')) });
const world = setupGlobeWorld({ store, say, burp, toBazaar: () => market.open() }), market = setupMarket({ store, say, burp, office, toGlobe: () => world.open() });
const windows = { world: world.open, market: market.open, things: () => things.open() }, town = setupTown({ store, say, goTo: districts.goTo, windows });
$('globe').onclick = world.open;
setupAtlas({ store, goTo: room => { tabs.show('home'); town.inside(false); districts.goTo(room); }, say, calm: unwell.quiet });
const company = setupCompany({ store, say, tabs });
setupMailroom({ store, say, burp, office, tabs, goTo: room => districts.goTo(room), filed: company.file });
setupSuitcase({ store, say, company, tray: k => dispatchEvent(new CustomEvent('tray', { detail: k })) });
rareOnes = setupRare({ store, say, burp, office, company, tabs, calm: unwell.quiet, visit: { company: () => tabs.show('company'), thing: id => things.open(id), room: r => { tabs.show('home'); town.inside(false); districts.goTo(r); } }, force: new URLSearchParams(location.search).get('rare') ?? '' });
const loosened = setupLetGo({ store, say, beep, tabs });
const spat = setupSpat({ store, say, burpLine, mark: town.mark, windows, company, office, goTo: districts.goTo, nameOf, swallowed: loosened.all, landed: loosened.add, settle: loosened.stop, loose: () => loosened.on });
setupDepth({ store, say, burp, office, burpLine, calm: unwell.quiet, goTo: districts.goTo });
ballot = setupBallot({ store, say, burp, office, company });
const judge = setupJudge({ store, say, burp, office, nameOf });
const wreck = setupAftermath({ judge, store, say, burp, goTo: districts.goTo, calm: unwell.quiet, office, company, burpLine });
guardQuiet();
setupTownmail({ pins: () => pins, find });
const square = setupSquare({ store, say, burp, company, calm: unwell.quiet, tabs });
const payoff = setupPayoff({ store, say, burp, company, calm: unwell.quiet, roll: () => loose.roll(true), tabs, pins: () => pins });
const pins = setupWires({ stateOf: id => (/^rare-|^tidy$/.test(id) && rareOnes?.state(id)) || '', ready: id => payoff.has(id) || spat.has(id) || wreck.has(id) || (id === 'vote' && ballot.has()) || (/^rare-|^tidy$/.test(id) && !!rareOnes?.has(id)), store, say, beep, calm: unwell.quiet, sourceName: id => (id.startsWith('floor:') ? floorName(Number(id.slice(6))) : 'Something'), artOf: id => PEOPLE[id]?.art ?? FACES[id] ?? { rare: rarePicture('wet'), 'rare-copy': rarePicture('copy'), tidy: rarePicture('file'), 'rare-late': rarePicture('late'), 'rare-back': rarePicture('back'), 'rare-horn': rarePicture('horn'), 'rare-fri': rarePicture('fri'), 'rare-file': rarePicture('file'), 'rare-soup': rarePicture('soup'), 'rare-fern': rarePicture('fern'), 'rare-gate': rarePicture('gate'), ...Object.fromEntries(LATER.map(k => [`rare-${k}`, sulkArt(k, 1)])), fivepast: document.querySelector('#rr-clock svg').outerHTML, suitcase: document.querySelector('#case-art svg')?.outerHTML, crumb: document.querySelector('.crumb svg')?.outerHTML, vote: FACES.neigh, ...PAYFACE, shred: `<svg viewBox="0 0 44 46">${GIFT.other}</svg>`, horsein: `<svg viewBox="0 0 44 46">${GIFT.door}</svg>`, b362: document.querySelector('#b362 svg').outerHTML }[id] ?? ART[{ globe: 'world', soup: 'things', goose: 'goose', alarm: 'alarm', socks: 'ministry', crash: 'map' }[id]], pay: company.crumb });
company.plug(pins); setupHook({ store, say, pins });
loadLore(store.get('lore'));   // the words first, or the bag would not know what is in it
let living = null; const crafting = setupCraft({ store, say, beep, burp, company, calm: unwell.quiet, tabs, square, pins: () => pins, loud: () => $('sound').checked, play: w => living?.play(w) ?? '' });
living = setupLiving({ store, say, beep, burp, company, craft: crafting, tabs, calm: unwell.quiet });
const owed = Number(store.get('owed-craft')) || 0; if (owed > 0) { store.set('owed-craft', '0'); company.gift(owed); }   // earned over in Infinity Studios
setInterval(() => { const h = Math.round(hum()), text = `${h > 2 ? `Hum ${h}%. ` : ''}${company.purse()} crumbs`; if (document.documentElement.dataset.hum !== String(h)) { document.documentElement.dataset.hum = h; document.documentElement.style.setProperty('--hum', h); } if ($('wire-purse').textContent !== text) $('wire-purse').textContent = text; }, 500);
$('map-change').onclick = () => $('map-lever').click();
const map = setupWorld({ store, say, paintAs: unwell.paintAs, quiet: unwell.quiet });
setupUsher({ say });
setupDrizzle({ say });
setupBuilders({ say });
setupLeftHand({ say });
const crumbs = setupCrumb({ store, say, burp, company, office });
const growth = setupUnlock({ store });
setInterval(() => { if (!document.hidden && !document.querySelector('dialog[open]')) burp(1 + Math.floor(Math.random() * 7)); }, 13000);
setupDeposit({ store, say, section: () => ORGANS.indexOf(organ()) });
const formOpen = () => document.body.dataset.tab !== 'home' || document.body.dataset.in !== 'parlour' || !!document.querySelector('dialog[open]');   // the clock waits while you fill things in
const socks = setupSocks({ store, say, furniture: () => items.filter(i => !i.guest) });

// --- the globe ---------------------------------------------------------
// It only watches where the pointer is. It has no handlers of its own, so it cannot block a click.
let countries = savedCountries(store.get('countries')), spin = 0, spun = performance.now(), captionEnds = 0;
let pointer = null;
const contest = newStare(), stillness = matchMedia('(prefers-reduced-motion: reduce)');
function drawTheGlobe() {
  $('globe').innerHTML = drawGlobe(countries);
  $('globe').setAttribute('aria-label', countries ? `A globe with ${countries} ${countries === 1 ? 'country' : 'countries'} of yours` : "Nobody's Globe");
  turnGlobe();
}
const turnGlobe = () => $('globe').querySelector('.land').setAttribute('transform', `translate(${spin} 0)`);
function globeSays(text, ms) {
  $('globe-says').textContent = text;
  $('globe-says').hidden = false;
  captionEnds = ms ? performance.now() + ms : Infinity;
}
const nobody = setupNobody({ store, say, caption: globeSays });
function setCountries(change) {
  countries = Math.max(0, savedCountries(store.get('countries') ?? countries) + change);
  store.set('countries', countries);
}
function tendGlobe() {
  const now = performance.now(), dt = Math.min(100, now - spun);
  spun = now;
  if (captionEnds && now > captionEnds) { captionEnds = 0; $('globe-says').hidden = true; $('globe').classList.remove('blink'); }
  if (formOpen() || document.hidden) {          // called away: nobody wins, nobody loses
    if (contest.state === 'staring') { captionEnds = 1; $('globe').classList.remove('staring'); }
    contest.state = 'away';
    return;
  }
  const box = $('globe').getBoundingClientRect(), r = box.width * 0.38;
  const away = pointer ? Math.hypot(pointer.x - box.x - box.width / 2, pointer.y - box.y - box.height * 0.42) : Infinity;
  const event = stare(contest, away <= r, pointer?.x ?? 0, pointer?.y ?? 0, now);
  $('globe').classList.toggle('staring', contest.state === 'staring');
  if (event === 'start') {
    $('globe').classList.remove('blink');
    globeSays(countries ? 'Staring contest. Hold still.' : "Nobody's Globe. Hold still.");
  } else if (event === 'win') {
    setCountries(1);
    spin = (50 - countryX(countries - 1) + GLOBE_WRAP) % GLOBE_WRAP;   // turn the new country to the front
    drawTheGlobe();
    $('globe').classList.add('blink');
    setTimeout(() => $('globe').classList.remove('blink'), 450);
    globeSays(`Welcome, ${countryName(countries - 1)}. Population: 3783.`, 5000);
    $('live').textContent = $('globe-says').textContent;
  } else if (event === 'twitch') {
    const lost = countries ? countryName(countries - 1) : '';
    if (lost) setCountries(-1);
    drawTheGlobe();
    globeSays(`You twitched. ${lost ? `${lost} is confiscated.` : 'You had no country to lose.'}${countries ? '' : " Nobody's Globe."}`, 5000);
    $('live').textContent = $('globe-says').textContent;
  }
  if (away > r * 4 && !stillness.matches) { spin = (spin + dt * (nobody.proven() ? -0.02 : 0.02) + GLOBE_WRAP) % GLOBE_WRAP; turnGlobe(); }
}
const track = e => { pointer = { x: e.clientX, y: e.clientY }; tendGlobe(); };
const untrack = () => { pointer = null; tendGlobe(); };
addEventListener('pointermove', track, { passive: true });
addEventListener('pointerdown', track, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') untrack(); });
addEventListener('pointercancel', untrack);
document.documentElement.addEventListener('pointerleave', untrack);
drawTheGlobe();
(function frame() { tendGlobe(); requestAnimationFrame(frame); })();

// --- setting up a round ------------------------------------------------
const titleFor = n => TITLES[n] ?? `Something number ${n + 1} is coming.`;

function startRound() {
  const size = sizeFor(round);
  const visitors = shuffle(lodgers.slice(-6)).slice(0, round < 1 ? 0 : round < 4 ? 1 : 2);
  items = shuffle([...visitors, ...shuffle(THINGS).slice(0, size.items - visitors.length)]);
  rules = makeRound(items, size.rules).rules;
  guest = makeGuest(round + 1, lodgers.map(l => l.label));
  at = Object.fromEntries(items.map(i => [i.id, null]));
  got = 0; picked = null; elapsed = 0; wander = 12;
  limit = 40 + rules.length * 12;
  unwell.title(titleFor(round));
  $('walker').innerHTML = guestShapes(guest, true);
  $('telegrams').replaceChildren();
  $('tray').replaceChildren(...items.map(i => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'thing'; b.dataset.id = i.id;
    b.innerHTML = i.svg + socks.on(i.id) + '<span class="name"></span>';
    b.lastChild.textContent = i.label;
    b.onclick = () => { picked = picked === i.id ? null : i.id; draw(); };
    return b;
  }));
  nextTelegram(); nextTelegram();
  running = true;
  draw(); drawRoad();
}

function nextTelegram() {
  if (got >= rules.length) return;
  const r = rules[got++], li = document.createElement('li');
  li.className = 'telegram new';
  li.innerHTML = '<i class="mark" aria-hidden="true"></i><div><strong></strong><span></span><b class="sr"></b></div>';
  li.querySelector('strong').textContent = r.text;
  li.querySelector('span').textContent = r.why;
  $('telegrams').prepend(li);
  r.li = li;
  $('live').textContent = `New telegram. ${r.text}`;
  beep([[880, 0, 0.06], [880, 0.1, 0.06], [660, 0.2, 0.1]]);
}

// --- the room ----------------------------------------------------------
const cells = Array.from({ length: 9 }, (_, c) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cell';
  b.onclick = () => tapCell(c);
  $('crowd').before(b);   // the crowd stands behind the furniture, after the buttons
  return b;
});
const inCell = c => items.find(i => at[i.id] === c);
const spot = c => `${['back', 'middle', 'front'][Math.floor(c / 3)]} ${['left', 'centre', 'right'][c % 3]}`;

function tapCell(c) {
  const here = inCell(c);
  if (!picked) picked = here?.id ?? null;
  else if (here?.id === picked) { at[picked] = null; picked = null; }   // tap twice: back to the hall
  else {
    if (here) at[here.id] = at[picked];                                 // swap places
    at[picked] = c; picked = null;
    beep([[220, 0, 0.08]]);
  }
  draw();
}

function draw() {
  cells.forEach((b, c) => {
    const i = inCell(c), key = i?.id ?? '';
    if (b.dataset.id !== key) {
      b.dataset.id = key;
      b.innerHTML = i ? i.svg + socks.on(i.id) + '<span class="name"></span>' : '';
      if (i) b.lastChild.textContent = i.label;
    }
    b.classList.toggle('picked', !!i && picked === i.id);
    b.setAttribute('aria-label', `${spot(c)}: ${i ? i.label : 'empty'}${i && picked === i.id ? ', picked up' : ''}`);
  });
  for (const b of $('tray').children) {
    b.hidden = at[b.dataset.id] != null;
    b.classList.toggle('picked', picked === b.dataset.id);
    b.setAttribute('aria-pressed', picked === b.dataset.id);
  }
  $('room').classList.toggle('holding', !!picked);
  for (const r of rules.slice(0, got)) {
    const ready = r.items.every(i => at[i] != null), ok = check(r, at);
    r.li.classList.toggle('met', ok);
    r.li.classList.toggle('broken', ready && !ok);
    r.li.querySelector('.sr').textContent = ok ? 'Done.' : 'Not done.';
  }
  const waiting = rules.length - got;
  $('next').hidden = !waiting;
  $('next').textContent = `Read the next one now (${waiting} to come)`;
  $('open').hidden = !!waiting;
  $('composure').innerHTML = `<span class="cups" role="img" aria-label="Composure ${composure} of ${MAX}">${Array.from({ length: MAX }, (_, i) => `<span class="${i < composure ? '' : 'gone'}">${CUP}</span>`).join('')}</span>Composure`;
}

function progress() {
  return $('calm').checked ? 0.85 * got / rules.length : Math.min(1, elapsed / limit);
}
function drawRoad() {
  const p = progress(), size = 0.05 + 1.05 * p * p;
  $('walker').setAttribute('transform', `translate(${200 - 50 * size} ${78 + 50 * p - 106 * size + (p > 0.9 ? 4 : 0)}) scale(${size})`);
  const place = PLACES[Math.min(PLACES.length - 1, Math.floor(p * PLACES.length))];
  const left = Math.max(0, Math.ceil(limit - elapsed));
  $('where').textContent = $('calm').checked ? `It is ${place}, waiting politely` : `It is ${place}. ${left}s`;
  $('door').textContent = `The door is on this side${$('calm').checked ? '' : ` (${left}s)`}`;
  document.title = running ? `(${place}) ${titleFor(round)}` : titleFor(round);
}

// Lodgers will not sit still. They stop near the end, so a finished room stays finished.
function maybeWander(dt) {
  wander -= dt;
  if (wander > 0 || limit - elapsed < 10) return;
  wander = 12 + Math.random() * 6;
  const moves = items.filter(i => i.guest && at[i.id] != null && picked !== i.id).flatMap(i => {
    const c = at[i.id];
    return [0, 1, 2, 3, 4, 5, 6, 7, 8]
      .filter(n => Math.abs(n % 3 - c % 3) + Math.abs(Math.floor(n / 3) - Math.floor(c / 3)) === 1)
      .filter(n => !inCell(n)).map(n => [i, n]);
  });
  if (!moves.length) return;
  const [i, n] = moves[Math.floor(Math.random() * moves.length)];
  at[i.id] = n;
  $('live').textContent = `${i.label} has wandered to the ${spot(n)}.`;
  draw();
}

let last = performance.now();
setInterval(() => {
  const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000);
  last = now;
  tendBranch();
  tendGlobe();
  if (!running || document.hidden || formOpen() || document.body.classList.contains('episode-flush') || $('calm').checked) return;
  elapsed += dt;
  // The last telegram lands a little after halfway, leaving time to act on it.
  while (got < rules.length && elapsed > limit * 0.6 * (got - 1) / (rules.length - 2 || 1)) { nextTelegram(); draw(); }
  maybeWander(dt);
  drawRoad();
  if (elapsed >= limit) arrive();
}, 100);

// --- arrivals ----------------------------------------------------------
function card(html, label, then) {
  $('card-body').innerHTML = html + `<button class="go" type="button">${label}</button>`;
  $('card').oncancel = e => e.preventDefault();
  $('card-body').querySelector('.go').onclick = () => { $('card').close(); then(); };
  $('card').showModal();
  $('card').scrollTop = 0;
}

function arrive() {
  if (!running) return;
  running = false;
  growTwig();
  while (got < rules.length) nextTelegram();
  draw();
  const wrong = rules.filter(r => !check(r, at)).map(r => r.text);
  if (items.some(i => at[i.id] == null)) wrong.push('You left things in the hall. It had to climb over them.');
  const before = composure;
  composure = Math.max(0, Math.min(MAX, composure - wrong.length + (wrong.length ? 0 : 1)));
  beep([[659, 0, 0.5], [523, 0.35, 0.8]]);
  draw();
  const list = wrong.length ? `<p>It noticed:</p><ul>${wrong.map(w => `<li>${w}</li>`).join('')}</ul>` : '';
  const twig = `<p>The Main Branch has grown a twig. It has ${twigs}.</p>`;
  const who = `<div class="who">${drawGuest(guest)}</div>`;
  lodgers.push(guest);
  burp(3);
  crumbs.arrive(round);
  const grown = growth.arrive(), news = grown ? `<p><strong>Something has grown further down: ${grown}.</strong></p>` : '';
  if (composure > 0) {
    const cups = n => `${n} ${n === 1 ? 'cup' : 'cups'}`;
    const note = wrong.length ? `You lose ${cups(before - composure)} of composure.`
      : composure > before ? 'The room is perfect. You regain 1 cup of composure.' : 'The room is perfect. You remain completely composed.';
    return card(`${who}<h2 id="card-title">It was ${guest.says}.</h2><p>${guest.line}</p>${list}<p>${note}</p>
      <p>${guest.label} lives here now.${round === 0 ? ' Lodgers count as furniture, and they wander.' : ''}</p>${news}${twig}`,
      titleFor(round + 1), () => { round++; startRound(); map.transform(); });
  }
  const hosted = round + 1;
  if (hosted > best) { best = hosted; store.set('best', best); }
  card(`${who}<h2 id="card-title">It was ${guest.says}, and you have lost your composure.</h2>${list}
    <p>${guest.label} will be doing the hosting from now on. You have been asked to wait outside, far away, and then approach slowly.</p>
    <p><strong>You let in ${hosted}.</strong> Your most is ${best}.</p>${news}${twig}`,
    'You are coming.', () => { round = 0; composure = MAX; lodgers = []; corner.reset(); startRound(); map.transform(); });
}

// --- controls ----------------------------------------------------------
$('next').onclick = () => { nextTelegram(); draw(); drawRoad(); if ($('next').hidden) $('open').focus(); };
$('open').onclick = arrive;
$('calm').checked = store.get('calm') === '1';
$('sound').checked = store.get('sound') === '1';
$('calm').onchange = e => { store.set('calm', e.target.checked ? '1' : '0'); drawRoad(); };
$('sound').onchange = e => { store.set('sound', e.target.checked ? '1' : '0'); beep([[660, 0, 0.15]]); };

drawTheBranch();
startRound();
running = false;
drawRoad();
town.begin(() => card(`<h2 id="card-title">Something is coming.</h2>
  <p>You are the host. It has never been to a house before, but it has opinions.</p>
  <ul><li>Tap a thing, then tap a place in the parlour. Everything in the hall must go in.</li>
  <li>It will send telegrams. Do what they say. “Touching” means side by side or front to back, not diagonal.</li>
  <li>Each demand you miss costs a cup of composure. You have five.</li></ul>
  <p>There is always at least one correct room. The page is also unwell. If it fills up, flush it.</p>`,
  'Prepare the parlour', () => { running = true; drawRoad(); }));
tabs.show(store.get('tab'));
document.documentElement.dataset.open = '1';   // the last line: everything above it worked
