import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyChallengeLineup, recommendationRatings, recommendedBotKeys, recommendedBotsForClock, challengeBotForRating, quickPlayBotLevel} from '../dist/bot-recommendations.js';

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

test('Quick Play picks a manageable challenge based on rating and access', () => {
  assert.equal(quickPlayBotLevel([1, 2, 3, 12], 838), 3);
  assert.equal(quickPlayBotLevel([1, 2, 3, 12], 600), 2);
  assert.equal(quickPlayBotLevel([1, 2, 3, 12], 1600), 12);
  assert.equal(quickPlayBotLevel([1, 2, 3], 1600), 8);
  assert.equal(quickPlayBotLevel([1, 2, 3], null), 8);
});

test('Quick Play adapts to recent results against known opponents', () => {
  const game = (level, result, length = 16) => ({level, result, moves: Array(length).fill('move')});
  const available = [1, 2, 3, 20];
  assert.equal(quickPlayBotLevel(available, 838, [game(3, 'win'), game(3, 'win')]), 20);
  assert.equal(quickPlayBotLevel(available, 750, [game(2, 'loss'), game(2, 'loss')]), 2);
  assert.equal(quickPlayBotLevel(available, 838, [game(3, 'ended'), game(3, 'win', 2)]), 3);
});

test('home Quick Play excludes the previous opponent even with a narrow rating range', () => {
  const available = [1, 3, 4, 8];
  for (const rating of [838, 2500, null]) {
    let previous = 3;
    for (let game = 0; game < 12; game++) {
      const next = quickPlayBotLevel(available, rating, [], previous);
      assert.ok(available.includes(next));
      assert.notEqual(next, previous);
      previous = next;
    }
  }
});

test('daily challenge rotates all three difficulties on consecutive Central dates', () => {
  for (const rating of [null, 200, 400, 600, 950, 1200, 1600, 2150, 3200]) {
    const before = dailyChallengeLineup('2026-12-06', rating);
    const after = dailyChallengeLineup('2026-12-07', rating);
    assert.deepEqual(dailyChallengeLineup('2026-12-06', rating), before);
    for (const lineup of [before, after]) {
      assert.ok(recommendationRatings[lineup.easier] < recommendationRatings[lineup.normal]);
      assert.ok(recommendationRatings[lineup.normal] < recommendationRatings[lineup.harder]);
    }
    for (const tier of Object.keys(before)) assert.notEqual(before[tier], after[tier]);
  }
});

test('a rating update cannot cause a consecutive-day repeat in the same tier', () => {
  for (let rating = 300; rating <= 3000; rating += 50) {
    const before = dailyChallengeLineup('2026-12-31', rating);
    for (const nextRating of [rating - 100, rating + 100]) {
      const after = dailyChallengeLineup('2027-01-01', nextRating);
      for (const tier of Object.keys(before)) assert.notEqual(before[tier], after[tier]);
    }
  }

});


test('clock recommendations match bullet specialists to the player and skip Megalodon on short clocks', () => {
  const keys = ['2', '3', '4', '6', '7', '8', '12'];
  assert.equal(recommendedBotsForClock(keys, 1650, null, 60)[0], '6');
  assert.equal(recommendedBotsForClock(keys, 2000, null, 45)[0], '7');
  assert.equal(recommendedBotsForClock(keys, 850, null, 30)[0], '3');
  assert.ok(!recommendedBotsForClock(keys, 1600, {level:12,result:'draw'}, 300).includes('12'));
  assert.equal(recommendedBotsForClock(keys, 1600, null, 600)[0], '12');
  assert.equal(recommendedBotsForClock(keys.filter(key => key !== '12'), 1600, null, 720)[0], '4');
});

test('Home Quick Play rotates beginner opponents even when random keeps choosing the first option', t => {
  t.mock.method(Math, 'random', () => 0);
  const available = [1, 2, 3, 4, 5, 12];
  const recent = [1];
  for (let i = 0; i < 12; i++) {
    const next = quickPlayBotLevel(available, 400, [], recent.at(-1), recent.slice(-2));
    assert.ok([1, 2, 8].includes(next));
    assert.ok(!recent.slice(-2).includes(next));
    recent.push(next);
  }
});

test('Recommended includes Auto and a recent bot outside the rating range without replacing nearby picks', () => {
  const choices = recommendedBotsForClock(['1','2','3','8'], 600, null, 600, ['30','31','32'], 0);
  assert.deepEqual(choices, ['2','3','8','30']);
  const stronger = recommendedBotsForClock(['1','2','3','8'], 650, null, 600, ['32']);
  assert.equal(stronger.length, 4);
  assert.ok(stronger.includes('32'));
  assert.ok(stronger.includes('8'));
  assert.equal(new Set(stronger).size, 4);
});


test('only one out-of-range new bot is featured and the slot rotates hourly', () => {
  const available = ['2', '3', '8', '11', '30', '36', '37'];
  const recent = ['36', '37', '35', '32'];
  const lastGame = {level:11, result:'loss'};
  const expectedFeatured = ['36', '37', '35', '32', '36'];
  for (const [hour, featured] of expectedFeatured.entries()) {
    const at = hour * 3_600_000;
    assert.deepEqual(recommendedBotsForClock(available, 650, lastGame, 600, recent, at),
      ['2', '30', '8', featured]);
    assert.deepEqual(recommendedBotsForClock(available, 650, lastGame, 600, recent, at + 3_599_999),
      ['2', '30', '8', featured]);
  }
  assert.deepEqual(recommendedBotsForClock(available, 650, null, 600), ['2', '30', '8', '3']);
  assert.deepEqual(recommendedBotsForClock(['8', '11'], 650, lastGame, 600), ['8']);
});

test('Home Quick Play prefers available new bots near the player until their badge expires', () => {
  const release = Date.parse('2026-12-08T17:12:45Z');
  assert.equal(quickPlayBotLevel([1, 2, 3, 30], 900, [], null, [], release), 30);
  assert.equal(quickPlayBotLevel([1, 2, 3, 30], 400, [], null, [], release), 1);
  assert.equal(quickPlayBotLevel([1, 2, 3, 30], 900, [], null, [], release + 48 * 3600000), 3);
});

test('a sized recommendation list respects clock eligibility and fills from the closest eligible bots', () => {
  const available = ['1','2','3','4','5','6','7','8','9','10','12','27'];
  for (const limit of [3,4,5,6,7,8,9,10]) {
    const bullet = recommendedBotsForClock(available, 1650, null, 60, [], 0, limit);
    assert.equal(bullet.length,limit);
    assert.equal(bullet[0],'6');
    assert.ok(bullet.includes('8'));
    assert.ok(!bullet.includes('12'));
    assert.equal(new Set(bullet).size,limit);
    assert.equal(recommendedBotsForClock(available.filter(x=>!['6','7'].includes(x)), 1650, null, 600, [], 0, limit)[0],'12');
  }
});
