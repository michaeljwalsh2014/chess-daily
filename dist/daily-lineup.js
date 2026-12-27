// Author-picked lineups use the shared America/Chicago date and LEVELS IDs.
const newBotOffers = [[20, 10], [21, 13], [22, 15]];
const decemberSixOffers = [[24, 8], [25, 11], [26, 15]];
const decemberSevenOffers = [[27, 7], [28, 12], [29, 17]];
const decemberEightOffers = [[30, 6], [31, 12], [32, 16]];
const decemberNineOffers = [[33, 6], [34, 10], [35, 14], [36, 20], [37, 24]];
const permanentOffers = [[17, 15], ...newBotOffers];
export const BOT_OFFER_EXPIRATIONS = { 52:'2027-01-01', 53:'2027-01-01', 54:'2027-01-01', 55:'2027-01-01', 56:'2027-01-01', 19: '2026-12-07', 16: '2026-12-07' };
const temporaryOffers = [[19, 12], [16, 15]];

export const DAILY_LINEUPS = {
  '2026-12-04': { challenge: 10, offers: [[19, 12], [16, 15], [17, 15]] },
};

const challenges = [10, 19, 3, 17, 4, 16, 5];
const launch = Date.parse('2026-12-04');
const dayMs = 86400000;
const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function rewardDate(now = new Date()) {
  const parts = Object.fromEntries(dateFormat.formatToParts(now).map(part => [part.type, part.value]));
  return [parts.year, parts.month, parts.day].join('-');
}

export const christmasActive = date => date >= '2026-12-24' && date < '2027-01-01';
export const halfPriceBots = [49,50,46,45];
export function lineup(date = rewardDate()) {
  const offset = Math.max(0, Math.floor((Date.parse(date) - launch) / dayMs));
  const available = [...temporaryOffers.filter(([level]) => date < BOT_OFFER_EXPIRATIONS[level]), ...permanentOffers];
  return {
    challenge: challenges[offset % challenges.length],
    offers: [...available, ...(date >= '2026-12-06' ? decemberSixOffers : []),
      ...(date >= '2026-12-07' ? decemberSevenOffers : []),
      ...(date >= '2026-12-08' ? decemberEightOffers : []),
      ...(date >= '2026-12-09' ? [[10, 8], ...decemberNineOffers] : []),
      ...(date >= '2026-12-12' ? [[39, 10], [40, 13]] : []),
      ...(date >= '2026-12-14' ? [[41, 8], [42, 14]] : []),
      ...(date >= '2026-12-17' ? [[45, 22], [46, 12]] : []),
      ...(date >= '2026-12-18' ? [[47, 5], [48, 7]] : []),
      ...(date >= '2026-12-21' ? [[49, 6], [50, 10], [51, 15]] : []),
      ...(christmasActive(date) ? [[52,3],[53,6],[54,12], ...(date >= '2026-12-27' ? [[55,4],[56,8]] : [])] : [])
    ].map(([id,price]) => [id, christmasActive(date) && halfPriceBots.includes(id) ? price/2 : price]),
    ...DAILY_LINEUPS[date],
  };
}
