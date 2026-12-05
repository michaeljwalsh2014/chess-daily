import { MONTHLY_GAME } from '../dist/monthly-bot.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { awardReview, balance, newWallet, reviewQualifies } from '../dist/coins.js';

const source = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const handler = source.slice(source.indexOf('function reviewRewardDetails('), source.indexOf('function gamesPage()'));

for (const finish of [true, false]) {
  test(`${finish ? 'Finish review' : 'Claim review coins'} pays for a qualifying review`, async () => {
    const game = { id: 7, moves: Array(21).fill('e4') };
    const wallet = newWallet();
    let navigated = false;
    const context = vm.createContext({
      MONTHLY_GAME,
      reviewActivity: { game, elapsed: 30000, positions: new Set([1, 2]), annotated: false },
      $: () => null, reviewId: () => '7', rewardDate: () => '2026-12-04', localDate: () => '2026-12-04', hasPlan: () => false,
      reviewGoalReady: () => false, reviewQualifies, tickReviewActivity() {},
      updateWallet: async action => action(wallet), awardReview,
      completeDailyGoal() {}, save() {}, checkStreakReward() {}, toast() {},
      view: 'games', go(page) { navigated = page === 'dashboard'; },
    });
    await vm.runInContext(handler + `\ncompleteGameReview({ finish: ${finish} })`, context);
    assert.equal(balance(wallet), 2);
    assert.equal(game.reviewed, true);
    assert.equal(navigated, finish);
    await vm.runInContext('completeGameReview({ finish: true })', context);
    assert.equal(balance(wallet), 2);
  });
}
