export const recommendationRatings = {
  9: 300, 1: 500, 2: 700, 3: 1000, 10: 1250,
  20: 1150, 21: 1500, 22: 1850, 17: 1675, 12: 1600, 18: 1820, 4: 1700, 5: 1750, 19: 1935, 15: 2000, 16: 2400, 11: 3200,
};

// These opponents support the challenge's ten-minute clock.
const challengeBots = [9, 1, 2, 3, 10, 12, 17, 4, 5, 18, 19, 15, 16, 11];

function closestChallengeBot(candidates, target, fallback) {
  let best = candidates[0] ?? fallback;
  for (const level of candidates) {
    if (Math.abs(recommendationRatings[level] - target) < Math.abs(recommendationRatings[best] - target)) best = level;
  }
  return best;
}

export function challengeBotForRating(rating, difficulty = 'normal', assignedNormal) {
  const estimate = Number.isFinite(rating) && rating > 0 ? rating : 400;
  const reachable = challengeBots.filter(level => recommendationRatings[level] <= estimate + 300);
  const normal = assignedNormal ?? closestChallengeBot(reachable, estimate + 150, challengeBots[0]);
  const normalRating = recommendationRatings[normal];
  if (difficulty === 'easier') {
    const easier = challengeBots.filter(level => recommendationRatings[level] < normalRating);
    return closestChallengeBot(easier, estimate + 30, normal);
  }
  if (difficulty === 'harder') {
    const harder = challengeBots.filter(level => recommendationRatings[level] > normalRating);
    return closestChallengeBot(harder, estimate + 400, normal);
  }
  return normal;
}

const recommendationRange = 400;

export function recommendedBotKeys(available, currentRating, lastGame) {
  const baseline = Number.isFinite(currentRating) && currentRating > 0 ? currentRating : 700;
  const ranked = available.filter(key => key in recommendationRatings)
    .sort((a, b) => recommendationRatings[a] - recommendationRatings[b]);
  const nearby = ranked.filter(key => recommendationRatings[key] >= baseline &&
    recommendationRatings[key] <= baseline + recommendationRange);
  const auto = available.filter(key => key === '8');
  const previous = String(lastGame?.level);
  const previousRating = recommendationRatings[previous];
  const result = lastGame?.result;
  if (previousRating == null || !['win', 'loss', 'draw'].includes(result)) {
    return [...nearby.slice(0, 2), ...auto];
  }

  const step = result === 'win'
    ? ranked.find(key => recommendationRatings[key] > previousRating &&
      recommendationRatings[key] <= previousRating + recommendationRange)
    : result === 'loss'
      ? ranked.findLast(key => recommendationRatings[key] < previousRating &&
        recommendationRatings[key] >= previousRating - recommendationRange)
      : ranked.find(key => key === previous);
  const rematch = ranked.filter(key => key === previous);
  const named = [...new Set([...(step ? [step] : []), ...rematch, ...nearby])].slice(0, 2);
  return step ? [...named, ...auto] : [...auto, ...named];
}


export function quickPlayBotLevel(available, rating, recentGames = []) {
  if (!Number.isFinite(rating) || rating <= 0) return 8;

  // Favor recent results and weigh them against the strength of each opponent.
  const outcomes = {win: 1, draw: 0.5, loss: 0};
  const results = recentGames.filter(game =>
    Object.hasOwn(outcomes, game.result) &&
    recommendationRatings[game.level] &&
    game.moves?.length >= 10
  ).slice(-5).reverse();
  let adjustment = 0;
  for (const [index, game] of results.entries()) {
    const expected = 1 / (1 + 10 ** ((recommendationRatings[game.level] - rating) / 400));
    adjustment += (outcomes[game.result] - expected) * 130 * 0.7 ** index;
  }
  const estimate = rating + Math.max(-175, Math.min(175, adjustment));
  const target = estimate + 100;
  const candidates = available.filter(level =>
    recommendationRatings[level] >= estimate - 180 &&
    recommendationRatings[level] <= estimate + 260
  );
  return closestChallengeBot(candidates, target, 8);
}
