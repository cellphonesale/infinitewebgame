// The Main Branch. It starts with 859 twigs, gains one per round, and never loses any.
export const FIRST_TWIGS = 859;
export const savedTwigs = raw => {
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > FIRST_TWIGS ? n : FIRST_TWIGS;
};
// 1:18 on a twelve-hour clock, so it happens at night and again after lunch.
export const isAlarmTime = d => d.getHours() % 12 === 1 && d.getMinutes() === 18;
