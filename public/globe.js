// The globe. It has always been there.
export const STARE_MS = 3783;
const REST_MS = 250;   // the cursor must settle first, so passing over the globe costs nothing
const TWITCH_PX = 3;   // hands are not tripods

export const savedCountries = raw => {
  const n = Number(raw);
  return raw != null && Number.isSafeInteger(n) && n > 0 ? n : 0;
};

const BASES = ['Ham', 'Fern', 'Soup', 'Trombone'];
const ENDS = ['land', 'ia', 'burg', 'topia', 'mark', 'wick', 'onia', 'shire'];
// Country i always has the same name, so the count is all that needs remembering.
export function countryName(i) {
  const end = ENDS[(Math.floor(i / 4) + (i % 4) * 3) % 8], again = Math.floor(i / 32);
  const base = /^[aeiou]/.test(end) ? BASES[i % 4].replace(/e$/, '') : BASES[i % 4];
  return base + end + (again ? ` ${again + 1}` : '');
}

// away -> resting -> staring -> done. After a contest the cursor must leave before the next one.
export const newStare = () => ({ state: 'away', x: 0, y: 0, since: 0 });
export function stare(s, over, x, y, now) {
  if (s.state === 'staring' && now - s.since >= STARE_MS) { s.state = over ? 'done' : 'away'; return 'win'; }
  if (!over) { const was = s.state; s.state = 'away'; return was === 'staring' ? 'twitch' : null; }
  const moved = Math.hypot(x - s.x, y - s.y) > TWITCH_PX;
  if (s.state === 'away' || (s.state === 'resting' && moved)) Object.assign(s, { state: 'resting', x, y, since: now });
  else if (s.state === 'resting' && now - s.since >= REST_MS) { s.state = 'staring'; s.since = now; return 'start'; }
  else if (s.state === 'staring' && moved) { s.state = 'done'; return 'twitch'; }
  return null;
}
