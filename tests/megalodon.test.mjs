import {launchedBotKeys} from '../dist/bot-newness.js';
import {customClockInfo} from '../dist/custom-clock.js';
import { FREE_BOTS, ownsUnlock } from '../dist/coins.js';
import {recommendedBotKeys, recommendedBotsForClock, recommendationClockGroup, recommendationRatings} from '../dist/bot-recommendations.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../dist/vendor/chess.js';
import {chooseMove} from '../dist/megalodon-engine.js';
import {botTiming,CONTROLS,LEVELS} from '../dist/game-core.js';
import fs from 'node:fs';
import vm from 'node:vm';

test('Megalodon finds immediate checkmate and returns legal moves',()=>{
  const c=new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1');
  const result=chooseMove(c.fen(),12,null,600);
  assert.equal(result.engine,'search');
  assert.ok(c.move(result.move));
  assert.ok(c.isCheckmate());
});

test('Megalodon speeds up when low on time',()=>{
  assert.equal(LEVELS[12].name,'Megalodon');
  assert.equal(LEVELS[12].depth,30);
  assert.equal(botTiming(12,{b:600}).budget,20000);
  assert.ok(botTiming(12,{b:10}).budget<botTiming(12,{b:60}).budget);
});

test('Megalodon saves clock time early and allows deeper searches later',()=>{
  for(const level of [12,13,14]){
    const budget=(plies,seconds=600)=>botTiming(level,{b:seconds},0,plies).budget;
    assert.equal(budget(0),3000);
    assert.equal(budget(7),3000);
    assert.equal(budget(8),6000);
    assert.equal(budget(15),6000);
    assert.equal(budget(16),12000);
    assert.equal(budget(31),12000);
    assert.equal(budget(32),20000);
    assert.equal(budget(7,10),800);
    assert.equal(budget(40,60),4800);
  }
});

test('Megalodon clock access stays available manually while recommendations account for the clock',()=>{
  const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
  const fragment=source.slice(source.indexOf('const eloLabels='),source.indexOf('function refreshBotSelect('));
  const wallet={owned:[10],entries:[]};
  let rating=1600;
  let day = '2026-12-08';
  const games = [];
  const ctx=vm.createContext({
    LEVELS,CONTROLS,customClockInfo,recommendationRatings,recommendedBotKeys,recommendedBotsForClock,recommendationClockGroup,FREE_BOTS,ownsUnlock,
    readWallet:()=>wallet,hasPlan:()=>false,hyperAllowed:()=>false,
    currentRating:()=>rating,ratedGames:()=>games, rewardDate:()=>day,
    Date: class extends Date { static now() { return Date.parse('2026-12-08T18:00:00Z'); } },
    botListSize:()=>4,
    launchedBotKeys,
  });
  const clocks = source.slice(source.indexOf('function controlInfo('),source.indexOf('function customTimeHTML('));
  vm.runInContext(clocks+fragment+';this.available=availableBotKeys;',ctx);
  const controls=[...Object.keys(CONTROLS),'custom:45','custom:120','custom:720','custom:45:15'];
  for(const unlocked of [false,true]){
    if(unlocked)wallet.entries.push({kind:'unlock',id:'megalodon_clocks'});
    for(const mode of ['easy','advanced','master','recommended','all']){
      ctx.botListMode=mode;
      for(const control of controls){
        const keys=ctx.available(control);
        const clock = CONTROLS[control] ?? customClockInfo(control);
        const shortClock = clock.seconds > 0 && clock.seconds + 40 * clock.increment < 600;
        assert.equal(keys.includes('12'), (unlocked || control === '10') && !(mode === 'recommended' && shortClock), mode+' · '+control);
        assert.ok(keys.includes('8'),'Auto stays available');
        assert.ok(!keys.includes('11'),'Unowned Leviathan stays locked in Play');
        assert.equal(ctx.available(control,true).includes('12'),unlocked||control==='10');
      }
    }
  }
  const manualLineups={
    easy:['9','1','2','3','8','12','10'],
    advanced:['3','10','4','43','44','8','12'],
    master:['4','5','8','12','10'],
    all:['9','1','2','3','10','4','5','12','43','44','8'],
  };
  for(const [mode,expected] of Object.entries(manualLineups)){
    ctx.botListMode=mode;
    assert.deepEqual(Array.from(ctx.available('5')),expected,mode);
  }
  ctx.botListMode='recommended';
  rating=1070;
  const initial = Array.from(ctx.available('5'));
  assert.equal(initial.length, 4);
  assert.ok(initial.includes('8'));
  games.push({kind:'game', level:Number(initial[0])});
  const afterGame = Array.from(ctx.available('5'));
  assert.equal(new Set(afterGame).size, 4);
  day = '2026-12-09';
  assert.equal(new Set(ctx.available('5')).size, 4);
});

test('finished games teach winner moves and reject unfinished data',async()=>{
  const {learnGame,learnPgn,positionKey}=await import('../dist/megalodon-learning.js');
  const data=learnGame(null,{moves:['e4','e5','Nf3'],result:'win'}),c=new Chess();
  assert.deepEqual(data.positions[positionKey(c.fen())].e2e4,{count:1,score:1});
  c.move('e4');assert.deepEqual(data.positions[positionKey(c.fen())].e7e5,{count:1,score:-1});
  assert.equal(learnGame(data,{moves:['d4'],result:'ended'}),data);
  const trained=learnPgn(data,'[Event "Example"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 1-0');
  assert.equal(trained.games,2);assert.equal(trained.positions[positionKey(new Chess().fen())].e2e4.count,2);
  assert.throws(()=>learnPgn(data,'[Result "*"]\n\n1. e4 *'));
});

test('training cannot override a clearly stronger capture',()=>{
  const c=new Chess('4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1');
  const r=chooseMove(c.fen(),12,null,800,{learning:{e1f1:{count:50,score:50}}});
  assert.equal(r.move.from,'e4');assert.equal(r.move.to,'d5');
});
