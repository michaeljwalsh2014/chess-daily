import {test} from 'node:test';import assert from 'node:assert/strict';import {moveGrade,evaluation,reviewPerformanceSummary} from '../dist/review-core.js';
test('move grades distinguish best, good, decent, mistakes and blunders',()=>{const a={engine:'search',bestCode:'e2e4'};assert.equal(moveGrade({...a,loss:0},'e2e4').label,'Best move');for(const [loss,label] of [[20,'Good move'],[75,'Decent move'],[150,'Mistake'],[300,'Blunder']])assert.equal(moveGrade({...a,loss},'d2d4').label,label)});
test('evaluation bar always uses White perspective, including after Black moves',()=>{const a={engine:'search',actualScore:200,actualMate:null};assert.equal(evaluation(a,'w').text,'+2.0');assert.equal(evaluation(a,'b').text,'-2.0');assert.ok(evaluation(a,'b').white<50);assert.equal(evaluation(null,'w').text,'—')});
test('legacy local game records keep their previously saved engine reviews readable',()=>{const old={engine:'stockfish',actualScore:150,actualMate:null,bestCode:'e2e4',loss:0};assert.equal(moveGrade(old,'e2e4').label,'Best move');assert.equal(evaluation(old,'w').text,'+1.5')});

test('a sustained win and costly moves by the opponent get different game summaries', () => {
  const at = score => ({ reviewVersion: 3, score });
  const rows = Array.from({ length: 205 }, (_, i) => ({
    color: i % 2 ? 'b' : 'w', from: 'a1', to: 'a2', san: i === 204 ? 'Rb7#' : 'Ra2',
  }));
  const opening = [0, 180, 0, 180, 0, 300];
  const game = {
    result: 'win',
    startingAnalysis: at(0),
    analysis: rows.map((_, i) => at(opening[i] ?? (i % 2 ? 2100 : i === 204 || i % 4 === 0 ? -100000 : -2200))),
  };
  const summary = reviewPerformanceSummary(game, rows);
  assert.equal(summary.checked, 205);
  assert.equal(summary.sides.w.label, 'Solid game · converted the advantage');
  assert.equal(summary.sides.w.blunders, 2);
  assert.equal(summary.sides.b.label, 'Several costly moves');
  assert.equal(summary.sides.b.mistakes + summary.sides.b.blunders, 3);

  game.analysis.pop();
  const partial = reviewPerformanceSummary(game, rows);
  assert.equal(partial.checked, 204);
  assert.equal(partial.sides.w.label, 'Analyzing…');
});

test('a win on the record does not hide a large loss of advantage', () => {
  const at = score => ({ reviewVersion: 3, score });
  const rows = [{ color: 'w', from: 'a1', to: 'a2', san: 'Ra2' }];
  const { sides } = reviewPerformanceSummary({
    result: 'win', startingAnalysis: at(100000), analysis: [at(0)],
  }, rows);
  assert.equal(sides.w.blunders, 1);
  assert.equal(sides.w.label, 'A few costly moves');
});
