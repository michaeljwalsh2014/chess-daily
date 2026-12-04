import { lineup } from './daily-lineup.js';

export const FREE_REVIEW_LIMIT = 3;
export const CHALLENGE_REWARD = 5;
export const FREE_BOTS = [8, 1, 3, 4, 5, 12];
export const FREE_BOARDS = ['classic', 'green', 'slate', 'forest'];
export const FREE_PIECES = ['classic', 'wood', 'tournament'];

export function newWallet() {
  return { entries: [], owned: [], challengeAttempts: {} };
}

export const balance = wallet => wallet.entries.reduce((sum, entry) => sum + entry.coins, 0);
export const reviewCount = (wallet, date) => wallet.entries.filter(entry => entry.kind === 'review' && entry.date === date).length;
export const reviewedForCoins = (wallet, id) => wallet.entries.some(entry => entry.kind === 'review' && entry.id === id);

export function awardReview(wallet, { id, date, membership, plies, elapsed, positions, annotated }) {
  if (plies <= 20 || elapsed < 30000 || (positions < 2 && !annotated)) return 0;
  if (reviewedForCoins(wallet, id) || (!membership && reviewCount(wallet, date) >= FREE_REVIEW_LIMIT)) return 0;
  wallet.entries.push({ kind: 'review', id, date, coins: 2 });
  return 2;
}

export const wonChallenge = (wallet, date) => wallet.entries.some(entry =>
  entry.kind === 'challenge' && entry.date === date);

function challengeAttempts(wallet, date) {
  const stored = wallet.challengeAttempts[date];
  return Array.isArray(stored) ? stored : stored == null ? [] : [stored];
}

export function startChallenge(wallet, date, id) {
  const attempts = challengeAttempts(wallet, date);
  if (wonChallenge(wallet, date) || attempts.includes(id)) return false;
  wallet.challengeAttempts[date] = [...attempts, id];
  return true;
}

export function awardChallenge(wallet, { date, id, level, result, ended }) {
  if (ended || result !== 'win' || level !== lineup(date).challenge ||
      wonChallenge(wallet, date) || !challengeAttempts(wallet, date).includes(id)) return 0;
  wallet.entries.push({ kind: 'challenge', date, coins: CHALLENGE_REWARD });
  return CHALLENGE_REWARD;
}

export function awardStreak(wallet, { date, current, completedToday }) {
  if (!completedToday || !current || current % 7 !== 0) return 0;
  const week = 7 * 86400000;
  if (wallet.entries.some(entry => entry.kind === 'streak' && Math.abs(Date.parse(date) - Date.parse(entry.date)) < week)) return 0;
  wallet.entries.push({ kind: 'streak', date, coins: 15 });
  return 15;
}

export function buyBot(wallet, { level, date }) {
  const offer = lineup(date).offers.find(([id]) => id === level);
  if (!offer || wallet.owned.includes(level) || balance(wallet) < offer[1]) return false;
  wallet.entries.push({ kind: 'purchase', level, date, coins: -offer[1] });
  wallet.owned.push(level);
  return true;
}

export const STORE_UNLOCKS = {
  megalodon_clocks: {
    name: 'Megalodon on all clocks',
    description: 'Play Megalodon with any available clock, including untimed.',
    entitlement: 'premium_bots',
    price: 5,
  },
  custom_clocks: {
    name: 'Custom time control',
    description: 'Set your own starting time from 10 seconds to one hour.',
    entitlement: 'custom_clocks',
    price: 5,
  },
};

export function ownsUnlock(wallet, id) {
  return wallet.entries.some(entry => entry.kind === 'unlock' && entry.id === id);
}

export function buyUnlock(wallet, { id, date }) {
  const offer = Object.hasOwn(STORE_UNLOCKS, id) ? STORE_UNLOCKS[id] : null;
  if (!offer || ownsUnlock(wallet, id) || balance(wallet) < offer.price) return false;
  wallet.entries.push({ kind: 'unlock', id, date, coins: -offer.price });
  return true;
}
