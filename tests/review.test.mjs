import {test} from 'node:test';import assert from 'node:assert/strict';import {moveGrade,evaluation,gamePerformance} from '../dist/review-core.js';
test('move grades distinguish best, good, decent, mistakes and blunders',()=>{const a={engine:'search',bestCode:'e2e4'};assert.equal(moveGrade({...a,loss:0},'e2e4').label,'Best move');for(const [loss,label] of [[20,'Good move'],[75,'Decent move'],[150,'Mistake'],[300,'Blunder']])assert.equal(moveGrade({...a,loss},'d2d4').label,label)});
test('evaluation bar always uses White perspective, including after Black moves',()=>{const a={engine:'search',actualScore:200,actualMate:null};assert.equal(evaluation(a,'w').text,'+2.0');assert.equal(evaluation(a,'b').text,'-2.0');assert.ok(evaluation(a,'b').white<50);assert.equal(evaluation(null,'w').text,'—')});
test('legacy local game records keep their previously saved engine reviews readable',()=>{const old={engine:'stockfish',actualScore:150,actualMate:null,bestCode:'e2e4',loss:0};assert.equal(moveGrade(old,'e2e4').label,'Best move');assert.equal(evaluation(old,'w').text,'+1.5')});

test('game estimates distinguish costly swings from harmless forced-mate scores', () => {
  const sample = (score, reply) => ({before:{score}, after:{score:reply}, played:'e2e4'});
  const safe = gamePerformance([sample(100000, -2000), sample(-100000, 100000)]);
  assert.equal(safe.blunders, 0);
  const costly = gamePerformance([sample(30, 390), sample(0, 300)]);
  assert.equal(costly.blunders, 2);
  assert.equal(safe.elo, null);
  const recommended = gamePerformance([{...sample(30, 390),before:{score:30,move:{from:'e2',to:'e4'}}}]);
  assert.equal(recommended.blunders, 0);
});

test('routine moves in a decided endgame do not inflate either game rating', () => {
  const sample = (score, reply) => ({before:{score}, after:{score:reply}, played:'e2e4'});
  const competitive = Array.from({length: 12}, () => sample(30, -30));
  competitive[3] = sample(30, 390);
  const estimate = gamePerformance(competitive);
  assert.ok(Number.isFinite(estimate.elo));
  for (const score of [-100000, 100000]) {
    const endgame = Array.from({length: 90}, () => sample(score, -score));
    assert.deepEqual(gamePerformance([...competitive, ...endgame]), estimate);
    assert.ok(Number.isFinite(gamePerformance([...competitive.slice(0, 7), ...endgame]).elo));
  }
  const thrownWin = gamePerformance([...competitive, sample(100000, 0)]);
  assert.equal(thrownWin.blunders, estimate.blunders + 1);
  assert.ok(thrownWin.elo < estimate.elo);
});

test('a reduced but decisive advantage is a small cost, not a blunder', () => {
  const grade = moveGrade({engine:'search', bestCode:'b7b8', score:1480, actualScore:987, loss:493}, 'b7c6');
  assert.equal(grade.label, 'Decent move');
  const base = Array.from({length: 12}, () => ({before:{score:30}, after:{score:-30}, played:'a2a3'}));
  const imperfect = {before:{score:1480}, after:{score:-987}, played:'b7c6'};
  const estimate = gamePerformance([...base, imperfect]);
  assert.equal(estimate.blunders, 0);
  assert.ok(estimate.elo < gamePerformance(base).elo, 'the missed improvement still has a modest cost');
});

test('losing a winning advantage and allowing mate remain blunders', () => {
  for (const sample of [
    {before:{score:900}, after:{score:0}, played:'a2a3'},
    {before:{score:900}, after:{score:100000,mate:2}, played:'a2a3'},
    {before:{score:-103}, after:{score:733}, played:'b8a8'},
  ]) {
    assert.equal(gamePerformance([sample]).blunders, 1);
  }
  assert.equal(moveGrade({engine:'search',score:900,actualScore:0,loss:900}, 'a2a3').label,'Blunder');
});

test('poor moves in already lost positions are not excused as winning conversions', () => {
  const sample = {before:{score:-578}, after:{score:831}, played:'b8a8'};
  assert.equal(gamePerformance([sample]).blunders, 1);
});
