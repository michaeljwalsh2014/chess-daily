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

// Compress evaluations near a decided game so mate scores and large leads
// don't make small changes in practical winning chances look like blunders.
const reviewOutlook = score => 50 * (1 + Math.tanh(score / 400));

export function reviewPerformanceSummary(game, rows) {
  const sides = {
    w: { checked: 0, ahead: 0, mistakes: 0, blunders: 0 },
    b: { checked: 0, ahead: 0, mistakes: 0, blunders: 0 },
  };
  let checked = 0;
  rows.forEach((row, index) => {
    const before = index === 0 ? game.startingAnalysis : game.analysis?.[index - 1];
    const after = game.analysis?.[index];
    if (before?.reviewVersion !== 3 || after?.reviewVersion !== 3 ||
        !Number.isFinite(before.score) || !Number.isFinite(after.score)) return;

    const side = sides[row.color];
    checked++;
    side.checked++;
    if (-after.score >= 200) side.ahead++;
    const played = row.from + row.to + (row.promotion || '');
    if (before.bestCode === played || row.san.endsWith('#')) return;
    const loss = reviewOutlook(before.score) - reviewOutlook(-after.score);
    if (loss >= 18) side.blunders++;
    else if (loss >= 8) side.mistakes++;
  });

  const winner = game.result === 'win' ? 'w' : game.result === 'loss' ? 'b' : null;
  for (const [color, side] of Object.entries(sides)) {
    const costly = side.mistakes + side.blunders;
    if (!checked || checked < rows.length || !side.checked) side.label = 'Analyzing…';
    else if (winner === color && side.ahead > side.checked / 2 && costly / side.checked <= 0.15) {
      side.label = 'Solid game · converted the advantage';
    } else if (costly >= 3 || side.blunders >= 2) side.label = 'Several costly moves';
    else if (costly) side.label = 'A few costly moves';
    else if (winner && winner !== color && sides[winner].ahead > sides[winner].checked / 2) {
      side.label = 'Under pressure most of the game';
    } else side.label = 'Solid game';
  }
  return { sides, checked };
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
