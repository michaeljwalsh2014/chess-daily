import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { Chess } from '../dist/vendor/chess.js';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const puzzles = JSON.parse(readFileSync(new URL('../dist/puzzles.json', import.meta.url), 'utf8'));
const puzzle = puzzles.find(({ id }) => id === '03DuL');
const uci = move => ({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
const slice = (from, to) => app.slice(app.indexOf('function ' + from), app.indexOf('function ' + to));
const clamp = (value, low, high) => Math.max(low, Math.min(value, high));

test('explains why taking the pinned bishop lets White mate', () => {
  const board = new Chess(puzzle.fen);
  board.move('Bb5');
  const context = vm.createContext({ Chess, fen: board.fen() });
  vm.runInContext(slice('puzzleCapturePunishments', 'openReplyExplanation'), context);
  assert.equal(vm.runInContext("puzzleCapturePunishments(fen, 'b5').join(' ')", context), 'axb5 allows Qd8#. Qxb5 allows Qd8#.');
});

test('arrow navigation replays played moves without changing puzzle progress', () => {
  const attempt = { id: puzzle.id, cursor: 2 };
  const context = vm.createContext({
    state: { active: { puzzle: attempt } }, puzzleMap: new Map([[puzzle.id, puzzle]]),
    Chess, uci, clamp, replayStep: null, render() {}, stopPuzzleAdvance() {},
  });
  vm.runInContext(slice('activeGame', 'activePage') + slice('browsePuzzleMoves', 'puzzleCapturePunishments'), context);
  assert.equal(vm.runInContext('browsePuzzleMoves(-1); activeGame().history().join(" ")', context), 'Bb5');
  assert.equal(vm.runInContext('browsePuzzleMoves(1); activeGame().history().join(" ")', context), 'Bb5 O-O');
  assert.equal(context.replayStep, null);
  assert.equal(attempt.cursor, 2);
});

test('a review variation can be played and rewound independently of the puzzle line', () => {
  const review = { id: puzzle.id, step: 1 };
  const context = vm.createContext({
    review, puzzleMap: new Map([[puzzle.id, puzzle]]), Chess, uci, clamp,
    stopPuzzleReviewAnalysis() {}, render() {}, selectedSquare: null,
  });
  vm.runInContext(slice('puzzleReviewLine', 'updatePuzzleReviewEngine'), context);
  vm.runInContext(slice('handleAnalysisSquare', 'setReviewStep'), context);
  assert.equal(vm.runInContext(`
    function click(square) { handleAnalysisSquare(square, puzzleReviewPosition(), tryPuzzleReviewMove); }
    click('a6'); click('b5');
    click('d1'); click('d8');
    puzzleReviewPosition().isCheckmate();
  `, context), true);
  assert.equal(vm.runInContext('changePuzzleReviewStep(-1); puzzleReviewPosition().history().at(-1)', context), 'axb5');
  assert.equal(vm.runInContext('delete review.branch; changePuzzleReviewStep(1); puzzleReviewPosition().history().at(-1)', context), 'O-O');
});
