// Author-picked lineups use the shared America/Chicago date and LEVELS IDs.
export const DAILY_LINEUPS = {
  '2026-12-04': { challenge: 10, offers: [[15, 12], [16, 15], [17, 15]] },
};

const challenges = [10, 15, 3, 17, 4, 16, 5];
const offers = [[15, 12], [16, 15], [17, 15]];
const launch = Date.parse('2026-12-04');
const dayMs = 86400000;
const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function rewardDate(now = new Date()) {
  const parts = Object.fromEntries(dateFormat.formatToParts(now).map(part => [part.type, part.value]));
  return [parts.year, parts.month, parts.day].join('-');
}

export function lineup(date = rewardDate()) {
  const offset = Math.max(0, Math.floor((Date.parse(date) - launch) / dayMs));
  const index = (offset - 1 + offers.length) % offers.length;
  return {
    challenge: challenges[offset % challenges.length],
    offers: offset ? [offers[index], offers[(index + 1) % offers.length]] : offers,
    ...DAILY_LINEUPS[date],
  };
}
