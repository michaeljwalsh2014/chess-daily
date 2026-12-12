import test from 'node:test';
import assert from 'node:assert/strict';
import { rapidGameWon, rapidClockHint, todayGoals, countPuzzle, restorePuzzleSolves, recoverDailyGoals, awardGoal, undoGoal } from '../dist/daily-goals.js';
import { CONTROLS } from '../dist/game-core.js';

test('the rapid checklist goal requires a win in a qualifying game', () => {
  const game = { kind: 'game', moves: Array(20).fill('e4'), reason: 'Checkmate' };
  for (const result of ['loss', 'draw', 'ended', undefined]) {
    assert.equal(rapidGameWon({ ...game, result }, CONTROLS['15+10']), false);
  }
  const win = { ...game, result: 'win' };
  assert.equal(rapidGameWon(win, CONTROLS['15+10']), true);
  assert.equal(rapidGameWon(win, CONTROLS['5']), false);
  for (const difficulty of ['easier', 'normal', 'harder']) {
    const challenge = { ...win, kind: 'daily-challenge', challengeDifficulty: difficulty };
    assert.equal(rapidGameWon(challenge, CONTROLS['10']), true);
    assert.equal(rapidGameWon(challenge, CONTROLS['5']), false);
    assert.equal(rapidGameWon(challenge, null), false);
    assert.equal(rapidGameWon({ ...challenge, result: 'loss' }, CONTROLS['10']), false);
  }
  assert.equal(rapidGameWon({ ...win, kind: 'monthly-bot' }, CONTROLS['10']), true);
  assert.equal(rapidGameWon({ ...win, kind: 'monthly-bot' }, CONTROLS['0']), false);
  assert.equal(rapidGameWon({ ...win, kind: 'monthly-bot', result: 'loss' }, CONTROLS['10']), false);
  assert.equal(rapidGameWon({ ...win, reason: 'Time expired', moves: ['e4'] }, CONTROLS['10']), true);
  assert.equal(rapidGameWon({ ...win, reason: 'Time expired', moves: [] }, CONTROLS['10']), false);
  assert.equal(rapidGameWon({ ...win, kind: undefined }, CONTROLS['10']), true);
  assert.equal(rapidGameWon({ ...win, kind: 'power-up' }, CONTROLS['10']), false);
});

test('clock guidance matches rapid credit for presets and custom increments', () => {
  const win = { kind: 'game', result: 'win', moves: ['e4'] };
  for (const [control, clock] of [...Object.entries(CONTROLS),
    ['custom', {seconds: 300, increment: 10}], ['custom', {seconds: 3600, increment: 0}],
    ['custom', {seconds: 599, increment: 0}], ['custom', null]]) {
    assert.equal(rapidClockHint(control, clock).startsWith('Rapid clock selected'), rapidGameWon(win, clock), control);
  }
  assert.match(rapidClockHint('5', CONTROLS['5']), /5 min is Blitz, not Rapid/);
  assert.match(rapidClockHint('1', CONTROLS['1']), /Bullet clock, not Rapid/);
  assert.match(rapidClockHint('0', CONTROLS['0']), /Untimed games don’t count/);
});

test('reload and new activity retain saved checkmarks when activity metadata is missing', () => {
  const day = 'daily:2026-12-05';
  const state = { checks: { [day]: { rapid: true, lesson: true } } };
  assert.deepEqual(todayGoals(state, day), { rapid: true, lesson: true });
  countPuzzle(state, day, 'first');
  assert.deepEqual(todayGoals(state, day), { rapid: true, lesson: true });
  assert.deepEqual(todayGoals(state, 'daily:2026-12-06'), {});
});

test('verified activity restores missing goals but honors an explicit undo', () => {
  const day = 'daily:2026-12-05';
  const state = { checks: {} };
  awardGoal(state, day, 'rapid', 100);
  assert.equal(undoGoal(state, day, day, 'rapid', 120), true);
  state.dailyActivity.earned.lesson = 123;
  assert.equal(recoverDailyGoals(state, day, { rapid: true, puzzles: true }), true);
  assert.deepEqual(todayGoals(state, day), { rapid: false, puzzles: true, lesson: true });
  assert.equal(recoverDailyGoals(state, day, { rapid: true, puzzles: true }), false);
});

test('an overnight puzzle session restores partial credit by solve date', () => {
  const day = 'daily:2026-12-05';
  const state = { checks: {} };
  const sessions = [
    {date: '2026-12-04', results: [
      {id: 'yesterday'},
      {id: 'first', solvedOn: '2026-12-05'},
      {id: 'revealed', solvedOn: '2026-12-05', revealed: true},
      {id: 'tomorrow', solvedOn: '2026-12-06'},
    ]},
    {date: '2026-12-05', results: [{id: 'second'}, {id: 'first'}]},
  ];
  assert.equal(restorePuzzleSolves(state, day, sessions), true);
  assert.deepEqual(state.dailyActivity.solved, ['first', 'second']);
  assert.equal(restorePuzzleSolves(state, day, sessions), false);
  assert.equal(countPuzzle(state, day, 'third'), true);
});
