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


test('finished V3 games are learned from V3 perspective and passed to future moves',()=>{
  const app=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
  assert.match(app,/const v3=Number\(m\.level\)===14/);
  assert.match(app,/learning:\[12,13,14\]\.includes\(Number\(m\.level\)\)/);
});
