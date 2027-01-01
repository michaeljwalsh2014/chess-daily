import {botNewBadgeUntil} from './bot-newness.js?v=20270101';

export const recommendationRatings = {
  9: 300, 1: 500, 2: 700, 3: 1000, 10: 1250,
  27: 800, 28: 1450, 29: 2000,
  30: 900, 31: 1400, 32: 1650,
  33: 700, 34: 1250, 35: 1650,
  24: 950, 25: 1350, 26: 1750,
  20: 1150, 21: 1500, 22: 1850, 17: 1675, 12: 1600, 18: 1820, 4: 1700, 5: 1750, 19: 1935, 15: 2000, 16: 2400, 36: 2600, 37: 2800, 11: 3200, 39: 1000, 40: 1700, 41: 1150, 42: 1200, 43: 1000, 44: 1100, 45: 2650, 46: 1100, 47: 550, 48: 750, 49: 650, 50: 1250, 51: 1750, 52: 500, 53: 1050, 54: 2000, 55: 800, 56: 1500,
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

// Index parity alternates by Central calendar day, so a tier can't repeat
// the next day even if the player's rating moves to a different part of the roster.
export function dailyChallengeLineup(date, rating) {
  const day = Math.floor(Date.parse(date) / 86400000);
  const parity = Number.isFinite(day) ? ((day % 2) + 2) % 2 : 0;
  const estimate = Number.isFinite(rating) && rating > 0 ? rating : 400;
  const strength = index => recommendationRatings[challengeBots[index]];
  const candidates = [];
  for (let easy = parity; easy + 2 < challengeBots.length; easy += 2) {
    for (let normal = easy + 1; normal + 1 < challengeBots.length; normal += 2) {
      for (let hard = normal + 1; hard < challengeBots.length; hard += 2) {
        const score = Math.abs(strength(normal) - (estimate + 150)) * 2 +
          Math.abs(strength(easy) - (estimate + 30)) +
          Math.abs(strength(hard) - (estimate + 400));
        candidates.push({ easy, normal, hard, score });
      }
    }
  }
  candidates.sort((a, b) => a.score - b.score);
  // Rotate among comparably suitable lineups rather than stretching the rating
  // gap just for variety. Each parity advances every second day.
  const nearby = candidates.filter(({score}) => score <= candidates[0].score + 200).slice(0, 4);
  const turn = Number.isFinite(day) ? Math.floor(day / 2) : 0;
  const {easy, normal, hard} = nearby[((turn % nearby.length) + nearby.length) % nearby.length];
  return { easier: challengeBots[easy], normal: challengeBots[normal], harder: challengeBots[hard] };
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

export function recommendationClockGroup(seconds) {
  if (seconds >= 10 && seconds <= 60) return 'bullet';
  if (seconds > 60 && seconds < 600) return 'short';
  return 'long';
}

export function recommendedBotsForClock(available, rating, lastGame, seconds, recent = [], now = Date.now(), limit = null, rotation = Math.floor(now / 3_600_000)) {
  const group = recommendationClockGroup(seconds);
  const matching = group === 'long' ? available : available.filter(key => !['12', '13', '14'].includes(key));
  const baseline = Number.isFinite(rating) && rating > 0 ? rating : 700;
  const nearby = matching.filter(key => key in recommendationRatings &&
    Math.abs(recommendationRatings[key] - baseline) <= recommendationRange);
  const recentResult = Math.abs(recommendationRatings[lastGame?.level] - baseline) <= recommendationRange ? lastGame : null;
  const eligible = recommendedBotKeys([...nearby, ...matching.filter(key => key === '8')], rating, recentResult);
  const specialists = group === 'bullet' ? [['6', 1700], ['7', 2000]]
    : group === 'long' ? [['12', recommendationRatings[12]]] : [];
  const preferred = specialists.filter(([key, strength]) =>
    matching.includes(key) && Math.abs(strength - baseline) <= 250
  ).sort((a, b) => Math.abs(a[1] - baseline) - Math.abs(b[1] - baseline))[0]?.[0];
  const picks = preferred
    ? [preferred, ...eligible.filter(key => key !== preferred && key !== '8').slice(0, 1),
        ...eligible.filter(key => key === '8')]
    : [...eligible];
  const closestFirst = (a, b) =>
    Math.abs(recommendationRatings[a] - baseline) - Math.abs(recommendationRatings[b] - baseline);
  const featuredPool = [...new Set(recent)].filter(key => key in recommendationRatings &&
    (group === 'long' || !['12', '13', '14'].includes(key)));
  const featured = featuredPool.length ? featuredPool[rotation % featuredPool.length] : undefined;
  const backups = nearby.filter(key => !picks.includes(key) && key !== featured).sort(closestFirst);
  const count = Number.isInteger(limit) ? Math.min(10, Math.max(3, limit)) : 4;
  // When a player chooses the list size, fill with the closest eligible options
  // if there aren't enough strictly in range. Never add out-of-clock specialists.
  const extra = limit == null ? [] : matching
    .filter(key => key in recommendationRatings && !nearby.includes(key) &&
      !picks.includes(key) && key !== featured)
    .sort(closestFirst);
  const recommendations = [...picks.filter(key => key !== featured), ...backups, ...extra].slice(0, count - (featured ? 1 : 0));
  if (featured) recommendations.push(featured);
  return recommendations;
}


export function quickPlayBotLevel(available, rating, recentGames = [], previousLevel = null, recentOpponents = [], now = Date.now()) {
  const hasRating = Number.isFinite(rating) && rating > 0;
  if (!hasRating && previousLevel == null) return 8;
  if (!hasRating) rating = 700;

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
  if (previousLevel == null) {
    const newBots = candidates.filter(level => botNewBadgeUntil(level, now) != null);
    return closestChallengeBot(newBots.length ? newBots : candidates, target, 8);
  }

  const previous = Number(previousLevel);
  const alternatives = available.filter(level => Number(level) !== previous && level in recommendationRatings);
  const nearby = alternatives.filter(level => Math.abs(recommendationRatings[level] - estimate) <= recommendationRange);
  if (previous !== 8) nearby.push(8);
  const recent = new Set(recentOpponents.map(Number));
  const fresh = nearby.filter(level => !recent.has(level));
  const pool = fresh.length ? fresh : nearby;
  const newBots = fresh.filter(level => botNewBadgeUntil(level, now) != null);
  const preferred = newBots.length ? newBots : pool;
  if (preferred.length) return preferred[Math.floor(Math.random() * preferred.length)];
  return closestChallengeBot(alternatives, target, 8);
}
