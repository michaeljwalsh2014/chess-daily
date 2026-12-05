import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recommendedBotKeys, challengeBotForRating} from '../dist/bot-recommendations.js';

test('an 850-rated player gets Big Fish and up to one nearby stretch bot', () => {
  assert.deepEqual(recommendedBotKeys(['9','1','2','3','4','12','8'], 850), ['3','8']);
  assert.deepEqual(recommendedBotKeys(['9','1','2','3','20','10','12','8'], 850), ['3','20','8']);
});

test('recommendations respect available bots and offer Auto when none are nearby', () => {
  assert.deepEqual(recommendedBotKeys(['3','10','4','8'], 1600), ['4','8']);
  assert.deepEqual(recommendedBotKeys(['3','4','8'], 1300), ['4','8']);
  assert.deepEqual(recommendedBotKeys(['3','4','8'], 1250), ['8']);
  assert.deepEqual(recommendedBotKeys(['2','3','8'], null), ['2','3','8']);
});

test('a win steps up, a loss steps down, and a draw offers a rematch', () => {
  const keys = ['1','2','3','20','10','12','8'];
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:3,result:'win'}), ['20','3','8']);
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:3,result:'loss'}), ['2','3','8']);
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:20,result:'draw'}), ['20','3','8']);
});

test('Auto leads if the next bot is too far away or unavailable', () => {
  const keys = ['1','3','12','8'];
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:3,result:'win'}), ['8','3']);
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:3,result:'loss'}), ['8','3']);
  assert.deepEqual(recommendedBotKeys(keys, 850, {level:3,result:'ended'}), ['3','8']);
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
