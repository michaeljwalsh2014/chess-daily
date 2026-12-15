import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../dist/vendor/chess.js';
import {chooseMove} from '../dist/engine-core.js';

test('rook-styled bots address the queen threat in the reported game', () => {
  const game = new Chess();
  for (const san of 'e4 c6 d4 d5 exd5 Qxd5 Nc3 Qa5 Be3 Na6 Ne2 Rb8 Ng3 Ra8 Bd3 Rb8 O-O Ra8 Qd2 Rb8 Nce2'.split(' ')) game.move(san);
  for (const level of [28, 35, 42]) {
    const result = chooseMove(game.fen(), level, null, 3000, {history:game.history(), seed:12});
    assert.ok(result.depth > 0, 'search must complete a depth');
    assert.notEqual(result.san, 'Ra8', 'do not leave the queen to be captured');
    const next = new Chess(game.fen());
    next.move(result.move);
    assert.ok(
      !next.moves({verbose:true}).some(move => move.to === 'a5' && move.captured === 'q'),
      'the queen must escape, trade, or block the attack',
    );
  }
});
