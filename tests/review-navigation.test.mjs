import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const slice = (from, to) => app.slice(app.indexOf('function ' + from), app.indexOf('function ' + to));

test('review jumps prioritize the selected position before filling in nearby analysis', () => {
  const game = { moves: Array(45).fill('move'), analysis: [] };
  const context = vm.createContext({
    game, gameAnalysisAt: (record, step) => step === 0 ? record.startingAnalysis : record.analysis[step - 1],
  });
  vm.runInContext(slice('reviewAnalysisTarget', 'startReviewAnalysis'), context);
  const target = () => vm.runInContext('reviewAnalysisTarget(game, 40, true)', context);
  assert.equal(target(), 40);
  game.analysis[39] = { reviewVersion: 3, streaming: true };
  assert.equal(target(), 40);
  game.analysis[39].streaming = false;
  assert.equal(target(), 41);
});

test('clicking a move cancels the old search without scrolling the move list', () => {
  const calls = [];
  const context = vm.createContext({
    gameStep: 3,
    cancelReviewAnalysis: keepBackground => calls.push(['cancel', keepBackground]),
    noteReviewAction: () => calls.push('activity'),
    render: () => calls.push('render'),
    followReviewMove: () => calls.push('scroll'),
  });
  vm.runInContext(slice('setReviewStep', 'followReviewMove') + '\nsetReviewStep(40, false);', context);
  assert.equal(context.gameStep, 40);
  assert.deepEqual(calls, [['cancel', true], 'activity', 'render']);
});
