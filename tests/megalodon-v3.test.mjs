import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../dist/vendor/chess.js';
import {LEVELS,botTiming} from '../dist/game-core.js';
import {chooseMove} from '../dist/megalodon-v3-engine.js';
import fs from 'node:fs';

test('V3 is a custom Megalodon engine with clock-aware search budget',()=>{
  assert.equal(LEVELS[14].name,'Megalodon V3');
  assert.equal(botTiming(14,{b:600}).budget,20000);
  assert.ok(botTiming(14,{b:10}).budget<20000);
});

test('V3 returns legal moves and finds immediate mate',()=>{
  const chess=new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1');
  const result=chooseMove(chess.fen(),14,null,600);
  assert.equal(result.engine,'search');
  assert.ok(chess.move(result.move));
  assert.ok(chess.isCheckmate());
});

test('V3 routes to its own engine and appears in the testing room',()=>{
  const opponent=fs.readFileSync(new URL('../dist/opponent.js',import.meta.url),'utf8');
  const lab=fs.readFileSync(new URL('../dist/megalodon-lab.js',import.meta.url),'utf8');
  assert.match(opponent,/chooseMegalodonV3Move/);
  assert.doesNotMatch(opponent,/\[4, 5, 7, 11, 14\]/);
  assert.match(lab,/Megalodon V3/);
});


test('self-play PGNs reinforce only Megalodon V3 moves from its own results',async()=>{
  const {learnPgnBatch}=await import('../dist/megalodon-learning.js');
  const pgn='[Event "Training"]\n[White "Megalodon V3"]\n[Black "Megalodon V2"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';
  const result=learnPgnBatch(null,pgn);
  assert.equal(result.imported,1);
  assert.equal(result.learning.positions['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'].e2e4.score,1);
  assert.equal(result.learning.positions['r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -'],undefined);
});


test('V3 ships trained positions from the sparring PGN batches',async()=>{
  const {trainedPositions}=await import('../dist/megalodon-v3-training.js');
  assert.ok(Object.keys(trainedPositions).length>=800);
  assert.ok(Object.values(trainedPositions).some(bucket=>Object.values(bucket).some(stat=>stat.count>0)));
});


test('V3 quiescence sees a quiet checking move that traps the queen',()=>{
  const chess=new Chess('r1b1kb1r/ppp2ppp/2n2n2/1N1pq1N1/P1P1p2P/3P4/1P2PPP1/R1BQKB1R b KQkq - 0 8');
  const result=chooseMove(chess.fen(),14,null,5000,{history:['c4','e5','Nc3','Nf6','Nf3','Nc6','a4','e4','Ng5','Qe7','Nb5','Qe5','h4','d5','d3']});
  assert.notEqual(result.san,'Qxg5');
});

test('V3 learns to avoid a repeatedly losing move when a close alternative exists',()=>{
  const chess=new Chess();
  const result=chooseMove(chess.fen(),14,null,1000,{learning:{e2e4:{count:2,score:-2}}});
  assert.notEqual(result.bestCode,'e2e4');
});

test('V3 rejects a move that allows immediate checkmate',()=>{
  const chess=new Chess();
  const history=['Nc3','Nc6','Nf3','Nf6','d4','d5','a4','a5','h4','h5','Be3','Ng4','Bf4','Bf5','Bxc7','Qxc7','Nxd5','Qd6','Nc3','g6','e4','Qe6','d5','Qd6','dxc6','Qc5','Qd4','bxc6','Qxc5','Bd7','Qd4','Rh6','Qb6','Bg7','Ne2','f5','exf5','gxf5','c4','Rc8','Qxa5','Bxb2','Rb1','Bf6','g3','e5','Qc3','e4','Nfd4','c5','a5','cxd4','Nxd4','Bxd4','Qxd4','Ra6','Rb7','Rd8','Qc3','Raa8','c5','Kf7','c6','Nf6','cxd7','Rab8','Qc4+','Kg6','Rxb8','Rxb8','Qc7','Rb1+','Kd2','Nxd7','Qxd7','Rb2+','Kc1','Rxf2','Bh3','Kh6','Rd1'];
  for(const san of history)chess.move(san);
  const result=chooseMove(chess.fen(),14,null,1500,{history});
  chess.move(result.move);
  assert.equal(chess.moves({verbose:true}).some(move=>move.san.includes('#')),false,`${result.san} allows ${chess.moves({verbose:true}).filter(move=>move.san.includes('#')).map(move=>move.san).join(', ')}`);
});

test('V3 avoids promoting when the new queen can be captured immediately',()=>{
  const chess=new Chess();
  const history='c4 Nc6 Nf3 Nf6 Nc3 e5 h4 Bd6 Nb5 O-O Nxd6 cxd6 d3 d5 Bg5 dxc4 dxc4 e4 Nd2 d5 Bxf6 gxf6 Qb3 Na5 Qe3 Re8 cxd5 Qxd5 Qg3+ Kh8 b4 Nc6 a3 a5 Rb1 e3 fxe3 axb4 e4 Qd4 axb4 Rxe4 Nxe4 Qxe4 Qd3 f5 Qc3+ Ne5 Rd1 Be6 Qc5 h5 Rh3 Rc8 Qb6 Kg8 Rg3+ Kh7 Qd4 Rc4 Qd8 Ng6 Rg5 Qxh4+ g3 Qh2 b5 Kh6 Qf6 Rg4 Rxg4 hxg4 Rd3 f4 Qd4 fxg3 Qe3+ Kh7 Qxg3 Qh5 Rc3 b6 e4 Ne5 Qe3 Nd7 Rc6 Qh4+ Kd1 g3 Rc7 Qd8 Rc6 Ne5+ Kc1 Nxc6 bxc6 Qc7 Bb5 Bd7 Qc3 g2 Qe3 f6 Kb1 Qh2 cxd7 g1=Q+ Qxg1 Qxg1+ Ka2 Qd4 Kb3 Qd6 Ba4 Qd3+ Kb4 Qxe4+ Kc3 Qd5 Bc2+ Kh6 Ba4 Qa5+ Kb2 b5'.split(' ');
  for(const san of history)chess.move(san);
  const result=chooseMove(chess.fen(),14,null,1500,{history});
  assert.notEqual(result.san,'d8=Q');
});



test('finished V3 games are learned from V3 perspective and passed to future moves',()=>{
  const app=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
  assert.match(app,/const v3=Number\(m\.level\)===14/);
  assert.match(app,/learning:\[12,13,14\]\.includes\(Number\(m\.level\)\)/);
});
