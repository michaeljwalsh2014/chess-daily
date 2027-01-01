import { rewardDate } from './daily-lineup.js';

export const MONTHLY_GAME = 'monthly-bot';
export const SANTA_LEVEL = 23;
export const SANTA_RATINGS = {easier: 225, normal: 620, harder: 1060};

const lineup = [
  {level: 9, rating: 300}, {level: 1, rating: 500}, {level: 2, rating: 700},
  {level: 3, rating: 1000}, {level: 10, rating: 1250}, {level: 4, rating: 1700},
  {level: 5, rating: 1750}, {level: 11, rating: 3200},
  {level: 19, rating: 1920}, {level: 17, rating: 1840}, {level: 16, rating: 2600},
  {level: SANTA_LEVEL, rating: SANTA_RATINGS.normal, theme: 'christmas'},
];

export function monthlyBot(date = rewardDate()) {
  const month = date.slice(0, 7);
  const label = new Date(month + '-01T00:00:00Z').toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  if (month === '2027-01') return {level:43,rating:1000,theme:'countdown-night',month,label};
  return { ...lineup[Number(month.slice(5)) - 1], month, label };
}

export const SANTA_GIFT_DATE = '2026-12-09';
export const SANTA_GIFT_COINS = 4;

export function santaGiftClaimed(wallet) {
  return wallet.entries.some(entry => entry.kind === 'santa-gift' && entry.date === SANTA_GIFT_DATE);
}

export function awardSantaGift(wallet, game, date) {
  if (date !== SANTA_GIFT_DATE || game.kind !== MONTHLY_GAME ||
      Number(game.level) !== SANTA_LEVEL || game.result !== 'win' ||
      !game.moves?.length || santaGiftClaimed(wallet)) return 0;
  wallet.entries.push({kind: 'santa-gift', date, id: game.id, coins: SANTA_GIFT_COINS});
  return SANTA_GIFT_COINS;
}
