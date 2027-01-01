// Which of the five workplaces a wire has hit: its building in the town, its door, or anything inside its room.
const PLACES = { wall: '#tab-raland', goose: '[data-goes="goose"], .goose-pair', court: '[data-goes="debate"], .debate-pair', horses: '[data-goes="casino"], .casino-pair', burps: '[data-goes="burpline"], .burpline-pair' };
// The horses' ballot box sits inside the courtroom and answers for itself.
export const jobAt = el => el.closest('#bt-box') ? '' : Object.keys(PLACES).find(k => el.closest(PLACES[k])) ?? '';
