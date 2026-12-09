import test from 'node:test';
import assert from 'node:assert/strict';
import { lineup, rewardDate } from '../dist/daily-lineup.js';
import { STORE_UNLOCKS, FREE_BOTS, awardChallenge, assignedChallengeBot, awardReview, awardStreak, awardChecklist, checklistRewardEarned, balance, availableChallengeRound, boughtRematch, buyRematch, buyBot, buyUnlock, ownsUnlock, buyDynamite, dynamiteCount, spendDynamite, newWallet, reviewCount, startChallenge } from '../dist/coins.js';

test('Little Fish is included in the free bot lineup', () => {
  assert.ok(FREE_BOTS.includes(2));
});

const launch = '2026-12-04';

test('the shared daily lineup resets at Central midnight', () => {
  assert.equal(rewardDate(new Date('2026-12-04T05:59:59Z')), '2026-12-03');
  assert.equal(rewardDate(new Date('2026-12-04T06:00:00Z')), launch);
  assert.deepEqual(lineup(launch), { challenge: 10, offers: [[19, 12], [16, 15], [17, 15]] });
  assert.notDeepEqual(lineup('2026-12-05'), lineup(launch));
  const newAndExisting = [[19, 12], [16, 15], [17, 15], [20, 10], [21, 13], [22, 15]];
  assert.deepEqual(lineup('2026-12-05').offers, newAndExisting);
  const newOffers = [[24, 8], [25, 11], [26, 15]];
  assert.deepEqual(lineup('2026-12-06').offers, [...newAndExisting, ...newOffers]);
  const decemberSeven = [[27, 7], [28, 12], [29, 17]];
  assert.deepEqual(lineup('2026-12-07').offers, [...newAndExisting.slice(2), ...newOffers, ...decemberSeven]);
  for (const [level, price] of decemberSeven) {
    const wallet = newWallet();
    wallet.entries.push({kind:'test', coins:price});
    assert.equal(buyBot(wallet, {level, date:'2026-12-06'}), false);
    assert.equal(buyBot(wallet, {level, date:'2026-12-07'}), true);
    assert.deepEqual(wallet.owned, [level]);
    assert.equal(balance(wallet), 0);
  }
  for (const [level, price] of newOffers) {
    const wallet = newWallet();
    wallet.entries.push({kind:'test', coins:price});
    assert.equal(buyBot(wallet, {level, date:'2026-12-06'}), true);
    assert.deepEqual(wallet.owned, [level]);
    assert.equal(balance(wallet), 0);
  }
});

test('a loss allows another attempt but the first win pays only once per date', () => {
  const wallet = newWallet();
  // Retain compatibility with an attempt stored by the first release.
  wallet.challengeAttempts[launch] = 1;
  const loss = { date: launch, id: 1, level: 10, result: 'loss' };
  assert.equal(awardChallenge(wallet, loss), 0);
  assert.equal(startChallenge(wallet, launch, 2), true);
  assert.equal(startChallenge(wallet, launch, 2), false);
  const win = { ...loss, id: 2, result: 'win' };
  assert.equal(awardChallenge(wallet, { ...win, level: 19 }), 0);
  assert.equal(awardChallenge(wallet, { ...win, id: 3 }), 0);
  assert.equal(awardChallenge(wallet, win), 5);
  assert.equal(awardChallenge(wallet, win), 0);
  assert.equal(awardChallenge(wallet, { ...win, id: 1 }), 0);
  assert.equal(startChallenge(wallet, launch, 3), false);
  assert.equal(startChallenge(wallet, '2026-12-05', 3), true);
  assert.equal(balance(wallet), 5);
});

test('review rewards require play length, active time, and engagement', () => {
  const wallet = newWallet();
  const review = { id: '1', date: launch, plies: 21, elapsed: 30000, positions: 2 };
  assert.equal(awardReview(wallet, { ...review, plies: 20 }), 0);
  assert.equal(awardReview(wallet, { ...review, elapsed: 29999 }), 0);
  assert.equal(awardReview(wallet, { ...review, positions: 1 }), 0);
  assert.equal(awardReview(wallet, review), 2);
  assert.equal(awardReview(wallet, { ...review, date: '2026-12-05', membership: true }), 0);
  assert.equal(awardReview(wallet, { ...review, id: '2', positions: 0, annotated: true }), 2);
  assert.equal(awardReview(wallet, { ...review, id: '3' }), 0);
  assert.equal(awardReview(wallet, { ...review, id: '4' }), 0);
  assert.equal(reviewCount(wallet, launch), 2);
  assert.equal(awardReview(wallet, { ...review, id: '4', membership: true }), 2);
  assert.equal(awardReview(wallet, { ...review, id: '5', date: '2026-12-05' }), 2);
  assert.equal(balance(wallet), 8);
});

test('streak and purchase events update the wallet once', () => {
  const wallet = newWallet();
  const streak = { date: launch, current: 7, completedToday: true };
  assert.equal(buyBot(wallet, { level: 19, date: launch }), false);
  assert.equal(awardStreak(wallet, { ...streak, current: 6 }), 0);
  assert.equal(awardStreak(wallet, streak), 15);
  assert.equal(awardStreak(wallet, streak), 0);
  assert.equal(awardStreak(wallet, { ...streak, date: '2026-12-05', completedToday: false }), 0);
  assert.equal(buyBot(wallet, { level: 19, date: launch }), true);
  assert.equal(buyBot(wallet, { level: 19, date: launch }), false);
  assert.equal(buyBot(wallet, { level: 17, date: launch }), false);
  assert.deepEqual(wallet.owned, [19]);
  assert.equal(balance(wallet), 3);
  assert.equal(awardStreak(wallet, { ...streak, date: '2026-12-11', current: 14 }), 15);
  assert.equal(balance(wallet), 18);
});

test('one paid rematch unlocks after a daily win, retries freely, and pays only once', () => {
  const wallet = newWallet();
  const game = { date: launch, id: 1, level: 10, result: 'win' };
  const rematch = { ...game, id: 2, challengeRound: 'rematch', finishedDate: launch };
  assert.equal(buyRematch(wallet, launch), false);
  assert.equal(startChallenge(wallet, launch, 2, 'rematch'), false);
  assert.equal(startChallenge(wallet, launch, 1), true);
  assert.equal(awardChallenge(wallet, game), 5);
  assert.equal(availableChallengeRound(wallet, launch), null);
  assert.equal(buyRematch(wallet, launch), true);
  assert.equal(balance(wallet), 2);
  assert.equal(boughtRematch(wallet, launch), true);
  assert.equal(buyRematch(wallet, launch), false);
  assert.equal(availableChallengeRound(wallet, launch), 'rematch');
  assert.equal(startChallenge(wallet, launch, 2, 'rematch'), true);
  assert.equal(awardChallenge(wallet, game), 0);
  assert.equal(awardChallenge(wallet, { ...rematch, result: 'loss' }), 0);
  assert.equal(startChallenge(wallet, launch, 3, 'rematch'), true);
  assert.equal(balance(wallet), 2);
  assert.equal(startChallenge(wallet, '2026-12-05', 4, 'rematch'), false);
  assert.equal(awardChallenge(wallet, { ...rematch, id: 3, finishedDate: '2026-12-05' }), 0);
  assert.equal(awardChallenge(wallet, { ...rematch, id: 3 }), 4);
  assert.equal(awardChallenge(wallet, rematch), 0);
  assert.equal(buyRematch(wallet, launch), false);
  assert.equal(availableChallengeRound(wallet, launch), null);
  assert.equal(availableChallengeRound(wallet, '2026-12-05'), 'daily');
  assert.equal(balance(wallet), 6);
});

test('a rating-based opponent is fixed across retries and the paid rematch', () => {
  const wallet = newWallet();
  assert.equal(assignedChallengeBot(wallet, launch), null);
  assert.equal(startChallenge(wallet, launch, 1, 'daily', 2), true);
  assert.equal(assignedChallengeBot(wallet, launch), 2);
  assert.equal(startChallenge(wallet, launch, 2, 'daily', 3), false);
  assert.equal(startChallenge(wallet, launch, 2, 'daily', 2), true);
  const win = { date: launch, id: 2, level: 2, result: 'win' };
  assert.equal(awardChallenge(wallet, { ...win, level: 10 }), 0);
  assert.equal(awardChallenge(wallet, win), 5);
  assert.equal(buyRematch(wallet, launch), true);
  assert.equal(startChallenge(wallet, launch, 3, 'rematch', 3), false);
  assert.equal(startChallenge(wallet, launch, 3, 'rematch', 2), true);
  assert.equal(awardChallenge(wallet, { ...win, id: 3, finishedDate: launch, challengeRound: 'rematch' }), 4);
  assert.equal(assignedChallengeBot(wallet, '2026-12-05'), null);
});

test('difficulty determines the first win reward and a rematch uses Normal', () => {
  for (const [difficulty, level, coins] of [['easier', 1, 3], ['normal', 2, 5], ['harder', 3, 8]]) {
    const wallet = newWallet();
    assert.equal(startChallenge(wallet, launch, 1, 'daily', level, difficulty, 2), true);
    const win = { date: launch, level, id: 1, result: 'win' };
    assert.equal(awardChallenge(wallet, { ...win, result: 'loss' }), 0);
    assert.equal(awardChallenge(wallet, win), coins);
    assert.equal(startChallenge(wallet, launch, 2, 'daily', 10, 'harder'), false);
    assert.equal(buyRematch(wallet, launch), true);
    assert.equal(startChallenge(wallet, launch, 2, 'rematch', 10), false);
    assert.equal(startChallenge(wallet, launch, 2, 'rematch', 2), true);
    assert.equal(awardChallenge(wallet, { ...win, id: 2, level: 2, challengeRound: 'rematch', finishedDate: launch }), 4);
  }
});

test('difficulty can change after a loss and the payout comes from the winning attempt', () => {
  const wallet = newWallet();
  assert.equal(startChallenge(wallet, launch, 1, 'daily', 3, 'harder'), true);
  assert.equal(awardChallenge(wallet, { date: launch, id: 1, level: 3, result: 'loss' }), 0);
  assert.equal(startChallenge(wallet, launch, 2, 'daily', 1, 'easier'), true);
  assert.equal(assignedChallengeBot(wallet, launch, 'harder'), 3);
  assert.equal(awardChallenge(wallet, { date: launch, id: 2, level: 3, result: 'win' }), 0);
  assert.equal(awardChallenge(wallet, { date: launch, id: 2, level: 1, result: 'win' }), 3);
  assert.equal(awardChallenge(wallet, { date: launch, id: 1, level: 3, result: 'win' }), 0);
});

test('a saved Harder opponent can be repaired without invalidating the older attempt', () => {
  const wallet = newWallet();
  assert.equal(startChallenge(wallet, launch, 1, 'daily', 10, 'harder'), true);
  assert.equal(startChallenge(wallet, launch, 2, 'daily', 10, 'normal'), true);
  assert.equal(startChallenge(wallet, launch, 3, 'daily', 10, 'harder', 10), false);
  assert.equal(startChallenge(wallet, launch, 3, 'daily', 12, 'harder', 10), true);
  assert.equal(assignedChallengeBot(wallet, launch, 'harder'), 12);
  assert.equal(awardChallenge(wallet, { id: 1, date: launch, level: 10, result: 'win' }), 8);
});

test('expired Store offers cannot be purchased and previously bought bots stay owned', () => {
  const wallet = newWallet();
  wallet.entries.push({ kind: 'streak', coins: 100 });
  assert.equal(buyBot(wallet, { level: 19, date: '2026-12-06' }), true);
  assert.equal(buyBot(wallet, { level: 16, date: '2026-12-07' }), false);
  for (const level of [17, 20, 21, 22]) assert.equal(buyBot(wallet, { level, date: '2026-12-07' }), true);
  assert.deepEqual(wallet.owned, [19, 17, 20, 21, 22]);
  assert.equal(balance(wallet), 35);
});

test('Pro Extras cost coins once and require membership', () => {
  const wallet = newWallet();
  wallet.entries.push({ kind: 'streak', coins: 8 });
  assert.equal(buyUnlock(wallet, { id: 'haunted_reef', date: launch }), false);
  assert.equal(buyUnlock(wallet, { id: 'victory_effects', date: launch }), false);
  assert.equal(buyUnlock(wallet, { id: 'haunted_reef', date: launch, membership: true }), true);
  assert.equal(balance(wallet), 3);
  assert.equal(buyUnlock(wallet, { id: 'victory_effects', date: launch, membership: true }), true);
  assert.equal(buyUnlock(wallet, { id: 'victory_effects', date: launch, membership: true }), false);
  assert.ok(ownsUnlock(wallet, 'haunted_reef') && ownsUnlock(wallet, 'victory_effects'));
  assert.equal(balance(wallet), 0);
});

test('Dynamite respects opt-in, tier pricing, and single-use inventory', () => {
  const wallet = newWallet();
  wallet.entries.push({ kind: 'streak', coins: 13 });
  const options = { enabled: true, date: launch };
  assert.equal(buyDynamite(wallet, { ...options, enabled: false }), false);
  assert.equal(buyDynamite(wallet, options), true);
  assert.equal(balance(wallet), 5);
  assert.equal(buyDynamite(wallet, { ...options, membership: true }), true);
  assert.equal(balance(wallet), 0);
  assert.equal(dynamiteCount(wallet), 2);
  assert.equal(spendDynamite(wallet, { ...options, enabled: false }), false);
  assert.equal(spendDynamite(wallet, options), true);
  assert.equal(spendDynamite(wallet, options), true);
  assert.equal(spendDynamite(wallet, options), false);
});

test('all five checklist goals earn five coins once per local checklist date', () => {
  const wallet = newWallet();
  const complete = {puzzles: true, rapid: true, review: true, lesson: true, endgame: true};
  assert.equal(awardChecklist(wallet, launch, {...complete, lesson: false, extra: true}), 0);
  assert.equal(checklistRewardEarned(wallet, launch), false);
  assert.equal(awardChecklist(wallet, launch, complete), 5);
  assert.equal(checklistRewardEarned(wallet, launch), true);
  assert.equal(awardChecklist(wallet, launch, complete), 0);
  assert.equal(awardChecklist(wallet, '2026-12-05', complete), 5);
  assert.equal(balance(wallet), 10);
});

test('only the six Standard board packs are available to Standard and purchases charge once', () => {
  const packs = Object.entries(STORE_UNLOCKS).filter(([, offer]) => offer.theme);
  assert.equal(packs.length, 10);
  for (const [id, offer] of packs) {
    const wallet = newWallet();
    wallet.entries.push({ kind: 'seed', coins: offer.price });
    const purchase = { id, date: '2026-12-07' };
    const standardCanBuy=['storm-tide','ink-cloud','kelp-forest','crab-reef','riptide','christmas'].includes(id);
    assert.equal(buyUnlock(wallet, purchase), standardCanBuy);
    assert.equal(buyUnlock(wallet, { ...purchase, membership: true }), !standardCanBuy);
    assert.equal(balance(wallet), 0);
    assert.equal(ownsUnlock(wallet, id), true);
    assert.equal(buyUnlock(wallet, { ...purchase, membership: true }), false);
  }
});

test('every sound, clock, checkmate and banter upgrade requires Pro', () => {
  const offers=Object.entries(STORE_UNLOCKS).filter(([,offer])=>offer.extra);
  assert.deepEqual([...new Set(offers.map(([,offer])=>offer.extra))], ['sound','clock','mate','banter']);
  for(const [id,offer] of offers){
    const wallet=newWallet();
    wallet.entries.push({kind:'seed',coins:offer.price});
    const purchase={id,date:'2026-12-07'};
    assert.equal(buyUnlock(wallet,purchase),false);
    assert.equal(buyUnlock(wallet,{...purchase,membership:true}),true);
  }
});

test('December 8 launches Clockwork, Ember, and The Librarian at their listed prices', () => {
  const date = '2026-12-08';
  const offers = [[30, 6], [31, 12], [32, 16]];
  assert.deepEqual(lineup(date).offers, [...lineup('2026-12-07').offers, ...offers]);
  for (const [level, price] of offers) {
    const wallet = newWallet();
    wallet.entries.push({kind:'test', coins:price});
    assert.equal(buyBot(wallet, {level, date}), true);
    assert.equal(balance(wallet), 0);
  }
});

test('today’s Store bots become purchasable December 9', () => {
  const date='2026-12-09';
  const offers=[[33,6],[34,10],[35,14],[36,20],[37,24]];
  assert.deepEqual(lineup(date).offers.slice(-5),offers);
  const wallet=newWallet();
  wallet.entries.push({kind:'seed',coins:74});
  for(const [level] of offers) {
    assert.equal(buyBot(wallet,{level,date:'2026-12-08'}),false);
    assert.equal(buyBot(wallet,{level,date}),true);
  }
  assert.equal(balance(wallet),0);
});

test('Minnow is included and Barracuda is a permanent paid bot unlock', () => {
  assert.ok(FREE_BOTS.includes(9));
  assert.ok(!FREE_BOTS.includes(10));
  const wallet = newWallet();
  const date = '2026-12-20';
  assert.equal(buyBot(wallet, {level:10, date}), false);
  wallet.entries.push({kind:'seed', coins:8});
  assert.equal(buyBot(wallet, {level:10, date}), true);
  assert.deepEqual(wallet.owned, [10]);
  assert.equal(balance(wallet), 0);
  assert.equal(buyBot(wallet, {level:10, date}), false);
});
