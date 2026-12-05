import {test} from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../dist/vendor/chess.js';import {LEVELS,ENDGAMES,settleClock,commitMove,gameFrom,gameSummary,dynamitePosition} from '../dist/game-core.js';import {chooseMove} from '../dist/engine-core.js';
const fresh=()=>({moves:[],clock:{w:600,b:600},increment:10,turn:'w',runningSince:1000});
test('clocks charge the moving side and add the increment only after a legal move',()=>{const m=fresh();commitMove(m,'e4',6000);assert.equal(m.clock.w,605);assert.equal(m.turn,'b');settleClock(m,9000);assert.equal(m.clock.b,597);assert.throws(()=>commitMove(m,'e4',10000));assert.equal(m.clock.b,596);assert.equal(m.moves.length,1)});
test('pause and saved timestamps prevent clock drift across reloads',()=>{const m=fresh();settleClock(m,11000);m.paused=true;settleClock(m,100000);assert.equal(m.clock.w,590);m.paused=false;m.runningSince=100000;const resumed=JSON.parse(JSON.stringify(m));settleClock(resumed,105000);assert.equal(resumed.clock.w,585)});
test('timeout blocks late moves and does not add increment',()=>{const m=fresh();m.clock.w=1;assert.equal(commitMove(m,'e4',3000),null);assert.equal(m.result,'loss');assert.equal(m.clock.w,0);assert.equal(m.moves.length,0)});
test('full games produce a checkmate result and useful replay notes',()=>{const m={moves:[],turn:'w'};for(const move of ['f3','e5','g4','Qh4#'])commitMove(m,move);assert.equal(m.result,'loss');assert.equal(m.reason,'Checkmate');assert.equal(gameFrom(m).isCheckmate(),true);assert.match(gameSummary(m).rows.at(-1).text,/Checkmate/)});
test('all endgame starting positions are legal, unfinished and playable',()=>{for(const e of ENDGAMES){const c=new Chess(e.fen);assert.equal(c.turn(),'w');assert.equal(c.isGameOver(),false);assert.ok(c.moves().length);assert.ok(!c.isAttacked(c.board().flat().find(p=>p?.type==='k'&&p.color==='b').square,'w'));}});
test('engine finds mate and detects the cost of missing it',()=>{const fen='7k/8/5KQ1/8/8/8/8/8 w - - 0 1';const r=chooseMove(fen,3,'Qf7',300);const c=new Chess(fen);c.move(r.move);assert.equal(c.isCheckmate(),true);assert.ok(r.depth>=1);assert.ok(r.loss>0)});
test('computer levels scale search limits while keeping replies quick',()=>{assert.ok(LEVELS[1].delay<500);assert.ok(LEVELS[2].budget>LEVELS[1].budget);assert.ok(LEVELS[3].depth>LEVELS[2].depth);assert.ok(LEVELS[3].budget>LEVELS[2].budget);assert.ok(LEVELS[5].depth>LEVELS[4].depth);assert.ok(LEVELS[5].budget>LEVELS[4].budget)});

test('Dynamite removes only a non-king opposing piece on the player turn', () => {
  const game = { kind: 'game', moves: [] };
  assert.equal(dynamitePosition(game, 'e1'), null);
  assert.equal(dynamitePosition(game, 'e8'), null);
  assert.equal(dynamitePosition({ ...game, moves: ['e4'] }, 'a8'), null);
  assert.equal(dynamitePosition({ ...game, kind: 'daily-challenge' }, 'a8'), null);
  const fen = dynamitePosition(game, 'a8');
  assert.ok(fen);
  const board = new Chess(fen);
  assert.equal(board.get('a8'), undefined);
  assert.equal(board.turn(), 'w');
  assert.equal(board.getCastlingRights('b').q, false);
  assert.equal(gameFrom(game).get('a8').type, 'r');
});
