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

export function recommendedBotKeys(available, currentRating) {
  const baseline = Number.isFinite(currentRating) && currentRating > 0 ? currentRating : 700;
  const nearby = available.filter(key => {
    const rating = recommendationRatings[key];
    return rating >= baseline && rating <= baseline + 400;
  }).sort((a, b) => recommendationRatings[a] - recommendationRatings[b]);
  return [...nearby.slice(0, 2), ...available.filter(key => key === '8')];
}
