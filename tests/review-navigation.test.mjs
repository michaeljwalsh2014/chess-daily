import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { gameFrom } from '../dist/game-core.js';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const modes = app.slice(app.indexOf('const reviewModes ='), app.indexOf('let premovesEnabled='));
const slice = (from, to) => app.slice(app.indexOf('function ' + from), app.indexOf('function ' + to));

test('review jumps prioritize the selected position before filling in nearby analysis', () => {
  const game = { moves: Array(45).fill('move'), analysis: [] };
  const context = vm.createContext({
    game, gameAnalysisAt: (record, step) => step === 0 ? record.startingAnalysis : record.analysis[step - 1],
  });
  vm.runInContext(slice('meetsReviewQuality', 'startReviewAnalysis'), context);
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
    reviewVariation: [],
    resetReviewVariation() {},
    cancelReviewAnalysis: keepBackground => calls.push(['cancel', keepBackground]),
    noteReviewAction: () => calls.push('activity'),
    render: () => calls.push('render'),
    followReviewMove: () => calls.push('scroll'),
  });
  vm.runInContext(slice('setReviewStep', 'followReviewMove') + '\nsetReviewStep(40, false);', context);
  assert.equal(context.gameStep, 40);
  assert.deepEqual(calls, [['cancel', true], 'activity', 'render']);
});

test('review board plays an alternate line for both sides and returns to the saved game', () => {
  const game = { moves: ['e4','e5','Nf3'], analysis: [] };
  const context = vm.createContext({
    state: { games: [game] }, gameFrom, reviewGameIndex: 0, gameStep: 1,
    reviewDrawMode: false, selectedSquare: null, cancelReviewAnalysis() {},
    noteReviewAction() {}, render() {}, followReviewMove() {},
  });
  vm.runInContext(app.slice(app.indexOf('let reviewVariation ='), app.indexOf('function followReviewMove')), context);
  const position = () => vm.runInContext('reviewPosition(state.games[0])', context);
  context.handleReviewSquare('c7');
  context.handleReviewSquare('c5');
  context.handleReviewSquare('g1');
  context.handleReviewSquare('f3');
  assert.deepEqual(position().history(), ['e4','c5','Nf3']);
  assert.deepEqual(game.moves, ['e4','e5','Nf3']);
  assert.deepEqual(game.analysis, []);
  context.undoReviewMove();
  assert.deepEqual(position().history(), ['e4','c5']);
  context.setReviewStep(1);
  assert.deepEqual(position().history(), ['e4']);
});

test('the worker receives the variation and keeps its result out of the saved game', () => {
  const game = { moves: ['e4','e5'], analysis: [] };
  let worker;
  const context = vm.createContext({
    state: {games: [game]}, gameFrom, reviewGameIndex: 0, gameStep: 1, reviewVariation: ['c7c5'],
    variationAnalysis: new Map(), analysisBusy: false, analysisToken: 0, analysisWorker: null,
    view: 'games', render() {}, scheduleSave() { assert.fail('variation results are temporary'); },
    Worker: class { constructor() { worker = this; } postMessage(message) { this.message = message; } },
  });
  vm.runInContext(modes + slice('startReviewAnalysis', 'queueReviewAnalysis'), context);
  const board = gameFrom({ moves: ['e4','c5'] });
  context.startReviewAnalysis(0, 1, 'quick', board, '0:1:c7c5');
  assert.deepEqual(worker.message.history, ['e4','c7c5']);
  assert.equal(worker.message.fen, board.fen());
  worker.onmessage({data: {id: worker.message.id, reviewVersion: 3, move: {from: 'g1', to: 'f3'}}});
  assert.equal(context.variationAnalysis.get('0:1:c7c5').move.to, 'f3');
  assert.deepEqual(game.analysis, []);
});

test('Quick samples long games and Think Hard revisits quickly analyzed positions', () => {
  const game = {moves:Array(100).fill('move'), startingAnalysis:{reviewVersion:3,reviewQuality:'quick'},
    analysis:Array.from({length:100}, () => ({reviewVersion:3,reviewQuality:'hard'}))};
  game.analysis[18] = undefined;
  const context = vm.createContext({game, gameAnalysisAt:(g, step) => step ? g.analysis[step-1] : g.startingAnalysis});
  vm.runInContext(slice('meetsReviewQuality', 'startReviewAnalysis'), context);
  assert.equal(context.reviewAnalysisTarget(game, 0, true, 'quick'), null);
  assert.equal(context.reviewAnalysisTarget(game, 19, true, 'quick'), 19);
  assert.equal(context.reviewAnalysisTarget(game, 0, true, 'normal'), 0);
  assert.equal(context.reviewAnalysisTarget(game, 0, true, 'hard'), 0);
  game.startingAnalysis.reviewQuality='hard';
  assert.equal(context.reviewAnalysisTarget(game, 0, true, 'hard'), 19);
});
