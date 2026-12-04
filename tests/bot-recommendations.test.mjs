import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recommendedBotKeys, challengeBotForRating} from '../dist/bot-recommendations.js';

test('recommendations start near the entered rating and only offer available bots',()=>{
  assert.deepEqual(recommendedBotKeys(['9','1','2','3','10','8'],700,[]),['2','1','3','8']);
  assert.equal(recommendedBotKeys(['3','10','4','8'],1600,[])[0],'4');
});

test('wins and losses move recommendations in opposite directions',()=>{
  const keys=['9','1','2','3','10','12','4','8'];
  const games=result=>Array.from({length:8},()=>({level:3,result}));
  assert.equal(recommendedBotKeys(keys,1000,games('win'))[0],'10');
  assert.equal(recommendedBotKeys(keys,1000,games('loss'))[0],'2');
});

test('returning players get a stronger option after losses, including against Auto',()=>{
  const keys=['9','1','2','3','10','12','4','5','11','8'];
  const games=Array.from({length:20},()=>({level:8,result:'loss',autoState:{playerRating:1250}}));
  const picks=recommendedBotKeys(keys,450,games);
  assert.ok(picks.includes('10'));
  assert.equal(picks.length,5);
  assert.ok(recommendedBotKeys(keys,1500,games).includes('12'));
});

test('the daily challenge matches the playing level without jumping to a much stronger bot', () => {
  assert.equal(challengeBotForRating(null), 1);
  assert.equal(challengeBotForRating(200), 9);
  assert.equal(challengeBotForRating(600), 2);
  assert.equal(challengeBotForRating(1100), 10);
  assert.equal(challengeBotForRating(1600), 5);
  assert.equal(challengeBotForRating(2150), 16);
});

test('the difficulty choices change the opponent for a 600-rated player', () => {
  assert.equal(challengeBotForRating(600, 'easier'), 1);
  assert.equal(challengeBotForRating(600, 'normal'), 2);
  assert.equal(challengeBotForRating(600, 'harder'), 3);
});

test('Harder uses a stronger bot than the assigned Normal opponent after rating changes', () => {
  assert.equal(challengeBotForRating(850, 'harder'), 10);
  assert.equal(challengeBotForRating(850, 'harder', 10), 12);
});
