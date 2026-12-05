import { MONTHLY_GAME } from '../dist/monthly-bot.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {Chess} from '../dist/vendor/chess.js';
import {CONTROLS,gameSummary} from '../dist/game-core.js';
import {rapidGameWon,todayGoals} from '../dist/daily-goals.js';

const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const extract=name=>{
  const start=source.indexOf('function '+name+'(');
  return source.slice(start,source.indexOf('\n}',start)+2);
};
const fn=extract('recordGame')+'\n'+extract('canClaimSavedRapidWin');
const moves=['e4','e5','Bc4','Nc6','Qh5','Nf6','Qxf7#'];
function fixture({result,control='10',kind='game',learnFailure=false}={}) {
  const date='2026-12-05',key='daily:'+date,board=new Chess();
  for(const move of moves)board.move(move);
  const state={checks:{},dailyActivity:{day:key},match:{moves,control,level:8,kind,result}};
  const order=[];
  const context=vm.createContext({
      MONTHLY_GAME,state,rapidGameWon,todayGoals,gameSummary,board,game:null,
    localDate:()=>date,controlInfo:key=>CONTROLS[key],
    completeDailyGoal:goal=>{order.push(goal);(state.checks[key]??={})[goal]=true;},
    save:()=>order.push('save'),payChallenge:()=>order.push('challenge'),
    learnGame:()=>{order.push('learn');if(learnFailure)throw Error('test failure in optional learning');},
  });
  vm.runInContext(fn,context);
  return {state,key,order,run:(text,game)=>{context.game=game;return vm.runInContext(text,context)}};
}
test('the recorded Auto checkmate earns its rapid goal even when the live result was missing',()=>{
  const f=fixture();
  f.run('recordGame(board)');
  f.run('recordGame(board)');
  assert.equal(f.state.games.length,1);
  assert.equal(f.state.games[0].result,'win');
  assert.equal(f.state.checks[f.key].rapid,true);
  assert.deepEqual(f.order,['rapid','save','learn','save']);
});
test('the goal and game save before optional bot learning',()=>{
  const f=fixture({result:'win',learnFailure:true});
  assert.throws(()=>f.run('recordGame(board)'),/optional learning/);
  assert.equal(f.state.games[0].result,'win');
  assert.equal(f.state.checks[f.key].rapid,true);
  assert.deepEqual(f.order,['rapid','save','learn']);
});
test('explicit recovery is limited to a previously saved, uncredited rapid win from today',()=>{
  const f=fixture();
  const eligible={date:'2026-12-05',moves,control:'10',level:8,kind:'game',result:'win'};
  const can=game=>f.run('canClaimSavedRapidWin(game)',game);
  assert.equal(can(eligible),true);
  for(const invalid of [{date:'2026-12-04'},{result:'loss'},{result:'ended'},{control:'5'},{kind:'daily-challenge'}]) {
    assert.equal(can({...eligible,...invalid}),false);
  }
  f.state.checks[f.key]={rapid:true};
  assert.equal(can(eligible),false);
});
