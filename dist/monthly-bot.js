import { rewardDate } from './daily-lineup.js';

export const MONTHLY_GAME = 'monthly-bot';
export const SANTA_LEVEL = 23;

const lineup = [
  {level: 9, rating: 300}, {level: 1, rating: 500}, {level: 2, rating: 700},
  {level: 3, rating: 1000}, {level: 10, rating: 1250}, {level: 4, rating: 1700},
  {level: 5, rating: 1750}, {level: 11, rating: 3200},
  {level: 19, rating: 1920}, {level: 17, rating: 1840}, {level: 16, rating: 2600},
  {level: SANTA_LEVEL, rating: 800, theme: 'christmas'},
];

export function monthlyBot(date = rewardDate()) {
  const month = date.slice(0, 7);
  const label = new Date(month + '-01T00:00:00Z').toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  return { ...lineup[Number(month.slice(5)) - 1], month, label };
}
