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
  assert.ok(costly.elo < safe.elo);
  const recommended = gamePerformance([{...sample(30, 390),before:{score:30,move:{from:'e2',to:'e4'}}}]);
  assert.equal(recommended.blunders, 0);
});
