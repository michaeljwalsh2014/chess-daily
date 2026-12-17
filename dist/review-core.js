const supported = analysis => analysis && ['search', 'stockfish'].includes(analysis.engine);

export function moveGrade(analysis, played) {
  if (!supported(analysis)) return { label: 'Analyzing…', kind: 'pending' };
  if (analysis.bestCode === played) return { label: 'Best move', kind: 'best' };
  let loss = Math.max(0, Number(analysis.loss) || 0);
  // A large numerical drop is not a blunder if the mover remains decisively ahead.
  if (Number.isFinite(analysis.score) && Number.isFinite(analysis.actualScore) &&
      analysis.score >= 500 && analysis.actualScore >= 500) loss = Math.min(loss, 90);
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
    // A large position loss still matters when both win chances are near zero.
    const allowsMate = before.mate == null && after.mate != null && after.score > 0;
    // Preserve a small cost for imperfect conversion, but do not turn a
    // still-winning position into a blunder solely due to centipawn swings.
    const stillWinning = before.score >= 500 && -after.score >= 500;
    const positionLoss = Math.min(stillWinning ? 0.075 : 0.5, cpLoss / 1000);
    const loss = bestCode === played ? 0 : Math.max(
      0, start - end, positionLoss, allowsMate ? 0.25 : 0
    );
    // Routine moves in a decided position should not dilute earlier mistakes.
    // A move that gives away a decisive advantage still counts.
    if ((start > 0.05 && start < 0.95) || loss >= 0.1 || (stillWinning && loss > 0.01)) {
      totalLoss += loss;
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
  const elo = Math.max(400, Math.min(2600, Math.round((2600 - 3800 * Math.sqrt(mean)) / 100) * 100));
  const label = mean <= 0.015 ? 'Very precise' : mean <= 0.05 ? 'Solid game'
    : mean < 0.10 ? 'Some inaccuracies' : 'Several costly moves';
  return {elo, label, mistakes, blunders, ratingMoves: movesUsed};
}

/** Display scale for a single game. Keep the underlying rating input separate. */
export function reviewDisplayElo(elo, opponentElo) {
  if (!Number.isFinite(elo)) return null;
  // A strong opponent provides context only when the moves also score well.
  // Keep the adjustment off for ordinary opponents and low-quality games.
  const opponentWeight = Math.max(0, Math.min(1, ((opponentElo ?? 1800) - 1800) / 850));
  const qualityWeight = Math.max(0, Math.min(1, (elo - 1500) / 500));
  const strongGameAdjustment = 1250 * opponentWeight * qualityWeight;
  const display = base => {
    const adjusted = Math.min((opponentElo ?? 1800) + 250, base + strongGameAdjustment);
    return 100 * Math.round(Math.max(base, adjusted) / 100);
  };

  const anchors = [[400, 400], [1300, 800], [2000, 1400], [2600, 2100]];
  for (let i = 1; i < anchors.length; i++) {
    const [upperInput, upperOutput] = anchors[i];
    if (elo > upperInput) continue;
    const [lowerInput, lowerOutput] = anchors[i - 1];
    const fraction = Math.max(0, (elo - lowerInput) / (upperInput - lowerInput));
    return display(lowerOutput + fraction * (upperOutput - lowerOutput));
  }
  return display(anchors.at(-1)[1]);
}
