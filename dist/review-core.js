const supported = analysis => analysis && ['search', 'stockfish'].includes(analysis.engine);

export function moveGrade(analysis, played) {
  if (!supported(analysis)) return { label: 'Analyzing…', kind: 'pending' };
  if (analysis.bestCode === played) return { label: 'Best move', kind: 'best' };
  const loss = Math.max(0, Number(analysis.loss) || 0);
  return loss <= 35 ? { label: 'Good move', kind: 'good' }
    : loss <= 90 ? { label: 'Decent move', kind: 'decent' }
      : loss < 250 ? { label: 'Mistake', kind: 'mistake' }
        : { label: 'Blunder', kind: 'blunder' };
}

export function evaluation(analysis, color) {
  if (!supported(analysis)) return { text: '—', white: 50, description: 'Evaluation pending' };
  const sign = color === 'w' ? 1 : -1;
  const cp = (Number(analysis.actualScore) || 0) * sign;
  const mate = analysis.actualMate == null ? null : analysis.actualMate * sign;
  const white = mate != null ? (cp > 0 || (mate > 0 || mate === 0 && cp > 0) ? 97 : 3) : Math.max(3, Math.min(97, 50 + 45 * Math.tanh(cp / 500)));
  return {
    text: mate != null ? `${(mate > 0 || mate === 0 && cp > 0) ? '+' : '−'}M${Math.abs(mate)}` : `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(1)}`,
    white,
    description: mate != null ? `${(mate > 0 || mate === 0 && cp > 0) ? 'White' : 'Black'} has a forced mate`
      : Math.abs(cp) < 30 ? 'Roughly equal' : `${cp > 0 ? 'White' : 'Black'} is ahead`,
  };
}

export function whiteScore(analysis, color) {
  if (!supported(analysis)) return null;
  return (Number(analysis.actualScore) || 0) * (color === 'w' ? 1 : -1);
}

export function moveInsight(analysis, played, san, previousWhiteScore = null, playedColor = 'w') {
  if (!supported(analysis)) return 'Checking this move…';
  let choice;
  if (analysis.bestCode === played) choice = `The engine agrees: ${san || 'this'} was its top choice.`;
  else if (analysis.best) choice = `The engine preferred ${analysis.best}${san ? ` over ${san}` : ''}.`;
  else choice = 'The engine compared this move with its other legal choices.';
  const loss = Math.max(0, Number(analysis.loss) || 0);
  let impact = '';
  if (analysis.bestCode !== played && loss >= 35) {
    impact = `Estimated cost: ${(loss / 100).toFixed(1)} pawn${loss >= 200 ? 's' : ''}.`;
  } else if (analysis.bestCode !== played) {
    impact = 'The estimated difference is small.';
  }
  const current = whiteScore(analysis, playedColor);
  let swing = '';
  if (previousWhiteScore != null && current != null) {
    const delta = current - previousWhiteScore;
    if (Math.abs(delta) >= 45) {
      const side = delta > 0 ? 'White' : 'Black';
      swing = ` Position shifted toward ${side} by about ${(Math.abs(delta) / 100).toFixed(1)}.`;
    }
  }
  return `${choice}${impact ? ` ${impact}` : ''}${swing}`;
}

export function gamePerformance(samples) {
  const winChance = score => (1 + Math.tanh(score / 350)) / 2;
  let totalLoss = 0;
  let ratingMoves = 0;
  let estimatedCentipawnLoss = 0;
  let estimatedMoves = 0;
  let mistakes = 0;
  let blunders = 0;
  for (const {before, after, played} of samples) {
    const start = winChance(before.score);
    const end = winChance(-after.score);
    const best = before.move;
    const bestCode = best ? best.from + best.to + (best.promotion || '') : before.bestCode;
    const cpLoss = before.mate == null && after.mate == null
      && Math.abs(before.score) < 10000 && Math.abs(after.score) < 10000
      ? Math.max(0, before.score + after.score) : 0;
    if (before.mate == null && after.mate == null && Math.abs(before.score) < 10000 && Math.abs(after.score) < 10000) {
      estimatedCentipawnLoss += bestCode === played ? 0 : Math.min(cpLoss, 400);
      estimatedMoves++;
    }
    // A large position loss still matters when both win chances are near zero.
    const allowsMate = before.mate == null && after.mate != null && after.score > 0;
    const loss = bestCode === played ? 0 : Math.max(
      0, start - end, Math.min(0.5, cpLoss / 1000), allowsMate ? 0.25 : 0
    );
    // Routine moves in a decided position should not dilute earlier mistakes.
    // A move that gives away a decisive advantage still counts.
    if ((start > 0.05 && start < 0.95) || loss >= 0.1) {
      totalLoss += bestCode === played ? 0 : Math.max(0, start - end);
      ratingMoves++;
    }
    if (loss >= 0.25) blunders++;
    else if (loss >= 0.1) mistakes++;
  }
  if (samples.length < 5) return {elo: null, label: 'Too few moves for an estimate', mistakes, blunders, ratingMoves};
  // Use competitive positions when they provide enough evidence. Otherwise
  // include every analyzed move so long, one-sided games still get an estimate.
  const movesUsed = ratingMoves >= 8 ? ratingMoves : samples.length;
  const mean = totalLoss / movesUsed;
  const elo = estimatedMoves < 5 ? null : Math.max(400, Math.min(2600, Math.round((2600 - 250 * Math.sqrt(estimatedCentipawnLoss / estimatedMoves)) / 100) * 100));
  const label = mean <= 0.015 ? 'Very precise' : mean <= 0.05 ? 'Solid game'
    : mean < 0.10 ? 'Some inaccuracies' : 'Several costly moves';
  return {elo, label, mistakes, blunders, ratingMoves: movesUsed};
}
