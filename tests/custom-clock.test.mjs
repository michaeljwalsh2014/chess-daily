import test from 'node:test';
import assert from 'node:assert/strict';
import {customClockKey, customClockInfo} from '../dist/custom-clock.js';
import {commitMove} from '../dist/game-core.js';
import {rapidGameWon} from '../dist/daily-goals.js';

test('custom clocks accept minutes, seconds and an optional increment', ()=>{
  assert.equal(customClockKey(15, 0, 0), 'custom:900');
  assert.equal(customClockKey(0, 10, 0), 'custom:10');
  assert.equal(customClockKey(20, 15, 5), 'custom:1215:5');
  assert.deepEqual(customClockInfo('custom:1215:5'), {name:'Custom · 20:15 + 5s',seconds:1215,increment:5});
  assert.deepEqual(customClockInfo('custom:900'), {name:'Custom · 15:00',seconds:900,increment:0});
  assert.equal(customClockKey(60,0,60), 'custom:3600:60');
});

test('custom clocks reject zero, sub-10-second, invalid or overflowing times', ()=>{
  for (const form of [[0,0,0],[0,9,0],[60,1,0],[0,60,0],[-1,30,0],[1,0,61],[1,0,-1],[1,0,.5],[NaN,10,0]]) {
    assert.equal(customClockKey(...form), null);
  }
  for (const key of ['custom:','custom:9','custom:3601','custom:30:-1','custom:10:61','custom:30:0junk','custom:900:','custom']) {
    assert.equal(customClockInfo(key), undefined);
  }
});

test('a custom increment is added to the mover’s clock and used for rapid eligibility', ()=>{
  const {seconds,increment}=customClockInfo('custom:900:5');
  const match={moves:[],control:'custom:900:5',increment,clock:{w:seconds,b:seconds},turn:'w',runningSince:1000};
  commitMove(match,'e4',3000);
  assert.deepEqual(match.clock,{w:903,b:900});
  assert.equal(rapidGameWon({...match,result:'win'},customClockInfo(match.control)),true);
  assert.equal(rapidGameWon({...match,result:'win'},customClockInfo('custom:300')),false);
  assert.equal(rapidGameWon({...match,result:'win'},customClockInfo('custom:300:8')),true);
});
