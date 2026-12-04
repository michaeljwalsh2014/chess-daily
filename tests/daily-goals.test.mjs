import test from 'node:test';
import assert from 'node:assert/strict';
import { rapidGameWon } from '../dist/daily-goals.js';
import { CONTROLS } from '../dist/game-core.js';

test('the rapid checklist goal requires a win in a qualifying game', () => {
  const game = { kind: 'game', moves: Array(20).fill('e4'), reason: 'Checkmate' };
  for (const result of ['loss', 'draw', 'ended', undefined]) {
    assert.equal(rapidGameWon({ ...game, result }, CONTROLS['15+10']), false);
  }
  const win = { ...game, result: 'win' };
  assert.equal(rapidGameWon(win, CONTROLS['15+10']), true);
  assert.equal(rapidGameWon(win, CONTROLS['5']), false);
  assert.equal(rapidGameWon({ ...win, kind: 'daily-challenge' }, CONTROLS['10']), false);
  assert.equal(rapidGameWon({ ...win, reason: 'Time expired', moves: ['e4'] }, CONTROLS['10']), false);
  assert.equal(rapidGameWon({ ...win, reason: 'Time expired' }, CONTROLS['10']), true);
});
