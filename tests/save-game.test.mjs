import test from 'node:test';
import assert from 'node:assert/strict';
import {isTemporaryPause,savedGameSnapshot,resumeSavedGameSnapshot} from '../dist/save-game.js';
import {normalize,validBackup} from '../dist/core.js';
import {DEFAULT_POSITION} from '../dist/vendor/chess.js';

const game = {id: 99, kind:'game', level:8, fen:DEFAULT_POSITION, moves:['e4','e5'],
  clock:{w:585,b:595}, increment:0, paused:true, temporaryPause:true, runningSince:100,
  autoState:{strength:0.3}, drawOffersUsed:1};
test('only explicitly temporary pauses end on reopen; completed, live and legacy games stay intact',()=>{
  assert.equal(isTemporaryPause(game),true);
  for(const overrides of [{paused:false},{temporaryPause:undefined},{result:'win'},{kind:'tournament'}]){
    assert.equal(isTemporaryPause({...game,...overrides}),false);
  }
});
test('save and resume preserve the board, clock, opponent state and offer count',()=>{
  const snapshot=savedGameSnapshot(game);
  assert.equal(snapshot.temporaryPause,undefined);
  assert.equal(isTemporaryPause(snapshot),false);
  const resumed=resumeSavedGameSnapshot(snapshot,9999);
  assert.deepEqual(resumed,{...snapshot,paused:false,runningSince:9999});
  assert.deepEqual(resumed.moves,['e4','e5']);
  assert.deepEqual(resumed.clock,{w:585,b:595});
  assert.equal(game.paused,true);
  assert.equal(validBackup(normalize({savedGame:snapshot}),new Set()),true);
  assert.equal(validBackup(normalize({savedGame:{...snapshot,paused:false}}),new Set()),false);
});
test('tournament rounds and finished games cannot be moved to the save-for-later slot',()=>{
  for(const overrides of [{kind:'tournament'},{result:'loss'},{paused:false}]){
    assert.equal(savedGameSnapshot({...game,...overrides}),null);
    assert.equal(resumeSavedGameSnapshot({...game,...overrides}),null);
  }
});
