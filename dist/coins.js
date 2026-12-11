import { DAY_LENGTH, localDate, streakDate, streakDates, STREAK_REWARD_INTERVAL } from './core.js?v=20261205-streak-milestones';
import { lineup } from './daily-lineup.js?v=20261209-free-bots';
import { recommendationRatings } from './bot-recommendations.js?v=20261209-elite-duo';

export const FREE_REVIEW_LIMIT = 2;
export const CHECKLIST_REWARD = 5;
export const CHALLENGE_REWARDS = { easier: 3, normal: 5, harder: 8 };
export const REMATCH_COST = 3;
export const REMATCH_REWARD = 4;
export const FREE_BOTS = [8, 9, 1, 2, 3, 4, 5, 12];
export const FREE_BOARDS = ['classic', 'green', 'slate', 'forest'];
export const FREE_PIECES = ['classic', 'wood', 'tournament'];

export function newWallet() {
  return { entries: [], owned: [], challengeAttempts: {} };
}

export const balance = wallet => wallet.entries.reduce((sum, entry) => sum + entry.coins, 0);
export const reviewCount = (wallet, date) => wallet.entries.filter(entry => entry.kind === 'review' && entry.date === date).length;
export const reviewedForCoins = (wallet, id) => wallet.entries.some(entry => entry.kind === 'review' && entry.id === id);

export function reviewQualifies({ plies, elapsed, positions, annotated }) {
  return plies > 20 && elapsed >= 30000 && (positions >= 2 || annotated);
}

export function awardReview(wallet, details) {
  const { id, date, membership } = details;
  if (!reviewQualifies(details) || reviewedForCoins(wallet, id) ||
      (!membership && reviewCount(wallet, date) >= FREE_REVIEW_LIMIT)) return 0;
  wallet.entries.push({ kind: 'review', id, date, coins: 2 });
  return 2;
}

export function awardMysteryBotWin(wallet, date) {
  if (wallet.entries.some(entry =>
    entry.kind === 'mystery-bot-win' && entry.date === date)) return 0;
  wallet.entries.push({ kind: 'mystery-bot-win', date, coins: 3 });
  return 3;
}

function challengeRewardKind(round) {
  return round === 'rematch' ? 'challenge-rematch' : 'challenge';
}

export const challengeCoinsEarned = (wallet, date, round = 'daily') => wallet.entries.find(entry =>
  entry.kind === challengeRewardKind(round) && entry.date === date)?.coins || 0;

export const wonChallenge = (wallet, date, round) => challengeCoinsEarned(wallet, date, round) > 0;

export const boughtRematch = (wallet, date) => wallet.entries.some(entry =>
  entry.kind === 'challenge-rematch-purchase' && entry.date === date);

export function buyRematch(wallet, date) {
  if (!wonChallenge(wallet, date) || boughtRematch(wallet, date) || balance(wallet) < REMATCH_COST) return false;
  wallet.entries.push({ kind: 'challenge-rematch-purchase', date, coins: -REMATCH_COST });
  return true;
}

export function availableChallengeRound(wallet, date) {
  if (!wonChallenge(wallet, date)) return 'daily';
  if (boughtRematch(wallet, date) && !wonChallenge(wallet, date, 'rematch')) return 'rematch';
  return null;
}

function challengeAttempts(wallet, date, round) {
  const stored = round === 'rematch' ? wallet.rematchAttempts?.[date] : wallet.challengeAttempts[date];
  return Array.isArray(stored) ? stored : stored == null ? [] : [stored];
}

export function triedChallenge(wallet, date, round) {
  return challengeAttempts(wallet, date, round).length > 0;
}

export function assignedChallengeBot(wallet, date, difficulty = 'normal') {
  if (difficulty !== 'normal') return wallet.challengeDifficultyBots?.[date]?.[difficulty] ?? null;
  const assigned = wallet.challengeBots?.[date];
  if (assigned != null) return assigned;
  // Preserve the original lineup for attempts saved before personalized bots.
  const legacyAttempt = challengeAttempts(wallet, date, 'daily').some(id => !wallet.challengeAttemptDifficulties?.[id]);
  if (legacyAttempt || (wonChallenge(wallet, date) && !winningChallenge(wallet, date)?.difficulty)) return lineup(date).challenge;
  return null;
}

function winningChallenge(wallet, date) {
  return wallet.entries.find(entry => entry.kind === 'challenge' && entry.date === date);
}

export function rematchOpponent(wallet, date, suggestedNormal) {
  return assignedChallengeBot(wallet, date) ?? suggestedNormal ?? winningChallenge(wallet, date)?.level;
}

export function challengeBotFits(level, normal, difficulty) {
  if (difficulty === 'normal') return level === normal;
  const strength = recommendationRatings[level];
  const normalStrength = recommendationRatings[normal];
  if (difficulty === 'harder') return strength > normalStrength || level === normal && level === 11;
  return strength < normalStrength || level === normal && level === 9;
}

export function challengeNormalBot(wallet, date, suggestedNormal) {
  return assignedChallengeBot(wallet, date) ?? suggestedNormal;
}

export function startChallenge(wallet, date, id, round = 'daily', level = lineup(date).challenge, difficulty = 'normal', suggestedNormal) {
  if (availableChallengeRound(wallet, date) !== round || !Object.hasOwn(CHALLENGE_REWARDS, difficulty)) return false;
  const attempts = challengeAttempts(wallet, date, round);
  const assigned = round === 'rematch' ? rematchOpponent(wallet, date, suggestedNormal) : assignedChallengeBot(wallet, date, difficulty);
  if (attempts.includes(id)) return false;
  if (round === 'rematch') {
    if (level !== assigned) return false;
    (wallet.challengeBots ||= {})[date] = level;
    (wallet.rematchAttemptLevels ||= {})[id] = level;
  } else {
    const normal = challengeNormalBot(wallet, date, suggestedNormal ?? (difficulty === 'normal' ? level : null));
    if (normal != null && !challengeBotFits(level, normal, difficulty)) return false;
    const attemptLevels = wallet.challengeAttemptLevels ||= {};
    if (assigned != null && assigned !== level) {
      if (normal == null || challengeBotFits(assigned, normal, difficulty)) return false;
      // Older versions could save the same bot under two difficulties.
      for (const attemptId of attempts) {
        if (wallet.challengeAttemptDifficulties?.[attemptId] === difficulty) attemptLevels[attemptId] ??= assigned;
      }
    }
    if (normal != null) (wallet.challengeBots ||= {})[date] = normal;
    if (difficulty !== 'normal') ((wallet.challengeDifficultyBots ||= {})[date] ||= {})[difficulty] = level;
    (wallet.challengeAttemptDifficulties ||= {})[id] = difficulty;
    attemptLevels[id] = level;
  }
  const byDate = round === 'rematch' ? (wallet.rematchAttempts ||= {}) : wallet.challengeAttempts;
  byDate[date] = [...attempts, id];
  return true;
}

export function awardChallenge(wallet, { date, id, level, result, ended, challengeRound = 'daily', finishedDate }) {
  const rematch = challengeRound === 'rematch';
  const difficulty = wallet.challengeAttemptDifficulties?.[id] ?? 'normal';
  const assigned = rematch
    ? wallet.rematchAttemptLevels?.[id] ?? winningChallenge(wallet, date)?.level ?? rematchOpponent(wallet, date)
    :
    wallet.challengeAttemptLevels?.[id] ?? assignedChallengeBot(wallet, date, difficulty);
  if (ended || result !== 'win' || level !== assigned ||
      (rematch && date !== finishedDate) ||
      availableChallengeRound(wallet, date) !== challengeRound ||
      !challengeAttempts(wallet, date, challengeRound).includes(id)) return 0;
  const coins = rematch ? REMATCH_REWARD : CHALLENGE_REWARDS[difficulty];
  wallet.entries.push({ kind: challengeRewardKind(challengeRound), date, level, difficulty, coins });
  return coins;
}

export const checklistRewardEarned = (wallet, date) =>
  wallet.entries.some(entry => entry.kind === 'checklist' && entry.date === date);

export function awardChecklist(wallet, date, checks) {
  if (!['puzzles', 'rapid', 'review', 'lesson', 'endgame'].every(goal => checks[goal] === true) ||
      checklistRewardEarned(wallet, date)) return 0;
  wallet.entries.push({kind: 'checklist', date, coins: CHECKLIST_REWARD});
  return CHECKLIST_REWARD;
}

export const STREAK_REWARD = 15;

export function uncreditedStreakMilestones(wallet, milestones) {
  const credited = new Set(wallet.entries.filter(entry => entry.kind === 'streak').map(entry => entry.date));
  return milestones.filter(date => !credited.has(date));
}

export function awardStreakMilestones(wallet, milestones) {
  const dates = uncreditedStreakMilestones(wallet, [...new Set(milestones)]);
  for (const date of dates) wallet.entries.push({ kind: 'streak', date, coins: STREAK_REWARD });
  return dates.length * STREAK_REWARD;
}

export function awardStreak(wallet, { date, current, completedToday }) {
  if (!completedToday || !current || current % STREAK_REWARD_INTERVAL !== 0) return 0;
  return awardStreakMilestones(wallet, [date]);
}

export function buyBot(wallet, { level, date }) {
  const offer = lineup(date).offers.find(([id]) => id === level);
  if (!offer || wallet.owned.includes(level) || balance(wallet) < offer[1]) return false;
  wallet.entries.push({ kind: 'purchase', level, date, coins: -offer[1] });
  wallet.owned.push(level);
  return true;
}

export const STORE_UNLOCKS = {
  mystery_elo: {
    name: 'Mystery Elo',
    description: 'A hidden-strength bot that matches your current playing level. Its strength stays fixed for the whole game. Your first win each day earns 3 coins.',
    bot: true,
    proOnly: false,
    price: 10,
  },
  haunted_reef: {
    name: 'Haunted Reef',
    description: 'Equip Ghostfin’s foggy board and haunted pieces in Settings.',
    theme: 'ghost-reef',
    proOnly: true,
    price: 5,
  },
  'puffer-fort': { name: 'Puffer Fort', theme: 'puffer-fort', proOnly: true, price: 5 },
  'crab-reef': { name: 'Crab Reef', theme: 'crab-reef', proOnly: false, price: 5 },
  'riptide': { name: 'Riptide', theme: 'riptide', proOnly: false, price: 6 },
  'ink-cloud': { name: 'Ink Cloud', theme: 'ink-cloud', proOnly: false, price: 6 },
  'kelp-forest': { name: 'Kelp Forest', theme: 'kelp-forest', proOnly: false, price: 7 },
  'lantern-deep': { name: 'Lantern Deep', theme: 'lantern-deep', proOnly: true, price: 7 },
  'storm-tide': { name: 'Storm Tide', theme: 'storm-tide', proOnly: false, price: 8 },
  'dark-coral': { name: 'Dark Coral', theme: 'dark-coral', proOnly: true, price: 8 },
  'christmas': { name: 'North Pole', theme: 'christmas', proOnly: false, price: 9 },
  victory_effects: {
    name: 'Victory Effects',
    description: 'Pick a celebration for your wins in Settings.',
    proOnly: true,
    price: 3,
  },
  wood_clicks: { name: 'Carved Wood', extra: 'sound', proOnly: true, price: 3, description: 'A warm, low wooden tap on each move.' },
  arcade_beeps: { name: 'Arcade Blips', extra: 'sound', proOnly: true, price: 4, description: 'Quick retro synth blips on each move.' },
  soft_chimes: { name: 'Soft Chimes', extra: 'sound', proOnly: true, price: 4, description: 'A quiet pair of bell tones on each move.' },
  retro_led: { name: 'Retro LED', extra: 'clock', proOnly: true, price: 4, description: 'A dark clock with red digital numbers.' },
  brass_clock: { name: 'Brass Tournament', extra: 'clock', proOnly: true, price: 5, description: 'A brass-rimmed analogue-inspired clock face.' },
  sand_timer: { name: 'Hourglass', extra: 'clock', proOnly: true, price: 5, description: 'An hourglass icon pulses when your clock runs low.' },
  lightning_mate: { name: 'Lightning Strike', extra: 'mate', proOnly: true, price: 6, description: 'A lightning bolt cuts across the board on a checkmate win.' },
  spotlight_mate: { name: 'Spotlight', extra: 'mate', proOnly: true, price: 5, description: 'A golden spotlight sweeps the board on a checkmate win.' },
  ripple_mate: { name: 'Water Ripple', extra: 'mate', proOnly: true, price: 6, description: 'Ripples spread across the board on a checkmate win.' },
  friendly_banter: { name: 'Friendly Rival', extra: 'banter', proOnly: true, price: 4, description: 'Your opponent reacts to checks, captures, and game results.' },
  pirate_banter: { name: 'Pirate Captain', extra: 'banter', proOnly: true, price: 5, description: 'Nautical reactions to checks, captures, and game results.' },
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

export function buyUnlock(wallet, { id, date, membership = false }) {
  const offer = Object.hasOwn(STORE_UNLOCKS, id) ? STORE_UNLOCKS[id] : null;
  if (!offer || (offer.proOnly && !membership) || ownsUnlock(wallet, id) || balance(wallet) < offer.price) return false;
  wallet.entries.push({ kind: 'unlock', id, date, coins: -offer.price });
  return true;
}

export function dynamiteCount(wallet) {
  return wallet.entries.reduce((count, entry) =>
    count + (entry.kind === 'dynamite-purchase' ? 1 : entry.kind === 'dynamite-used' ? -1 : 0), 0);
}

export const dynamitePrice = membership => membership ? 5 : 8;

export function buyDynamite(wallet, { date, membership, enabled }) {
  const price = dynamitePrice(membership);
  if (!enabled || balance(wallet) < price) return false;
  wallet.entries.push({ kind: 'dynamite-purchase', date, coins: -price });
  return true;
}

export function spendDynamite(wallet, { date, enabled }) {
  if (!enabled || dynamiteCount(wallet) < 1) return false;
  wallet.entries.push({ kind: 'dynamite-used', date, coins: 0 });
  return true;
}

export const STREAK_REDEEM_PRICE = 7;
export const STREAK_REDEEM_LIMIT = 3;

export function streakRedeemCount(wallet) {
  return wallet.entries.reduce((count, entry) =>
    count + Number(entry.kind === 'streak-redeem-purchase') - Number(entry.kind === 'streak-redeem-use'), 0);
}

export function buyStreakRedeem(wallet, date) {
  if (streakRedeemCount(wallet) >= STREAK_REDEEM_LIMIT || balance(wallet) < STREAK_REDEEM_PRICE) return false;
  wallet.entries.push({ kind: 'streak-redeem-purchase', date, coins: -STREAK_REDEEM_PRICE });
  return true;
}

export function redeemedStreakDays(wallet, previous) {
  return [
    ...(Array.isArray(previous) ? previous : []),
    ...wallet.entries.filter(entry => entry.kind === 'streak-redeem-use').map(entry => entry.date)
  ];
}

export function pendingStreakRedeems(wallet, checks, now, previous) {
  const inStock = streakRedeemCount(wallet);
  if (inStock <= 0) return [];
  const purchases = wallet.entries.filter(entry => entry.kind === 'streak-redeem-purchase')
    .map(entry => entry.date).sort().slice(-inStock);
  const today = localDate(now);
  if (purchases[0] >= today) return [];

  const days = streakDates(checks, now, redeemedStreakDays(wallet, previous));
  if (days.at(-1) !== today) days.push(today);
  const missed = [];
  for (let index = 1; index < days.length && missed.length < inStock; index++) {
    const next = Date.parse(days[index]);
    for (let day = Date.parse(days[index - 1]) + DAY_LENGTH; day < next && missed.length < inStock; day += DAY_LENGTH) {
      const date = streakDate(day);
      if (date < purchases[missed.length]) break;
      missed.push(date);
    }
  }
  return missed;
}

export function applyStreakRedeems(wallet, checks, now, previous) {
  const missed = pendingStreakRedeems(wallet, checks, now, previous);
  for (const date of missed) wallet.entries.push({ kind: 'streak-redeem-use', date, coins: 0 });
  return missed.length;
}
