import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyStreakRedeems, awardStreakMilestones, balance, buyStreakRedeem, newWallet, redeemedStreakDays, streakRedeemCount
} from '../dist/coins.js';
import { dailyStreak, localDate, nextStreakRewardDate, practiceDates, streakHistory } from '../dist/core.js';

const date = day => new Date(2026, 11, day, 12);
const key = day => '2026-12-' + String(day).padStart(2, '0');
const dates = (...days) => Object.fromEntries(days.map(day => ['daily:' + key(day), { puzzles: true }]));
const fundedWallet = coins => ({ ...newWallet(), entries: [{ kind: 'review', coins }] });

test('redeems start at zero, cost seven coins each, and cap at three', () => {
  const wallet = fundedWallet(28);
  assert.equal(streakRedeemCount(wallet), 0);
  for (let index = 0; index < 3; index++) assert.equal(buyStreakRedeem(wallet, key(5)), true);
  assert.equal(buyStreakRedeem(wallet, key(5)), false);
  assert.equal(balance(wallet), 7);

  assert.equal(applyStreakRedeems(wallet, dates(5), date(7)), 1);
  assert.equal(buyStreakRedeem(wallet, key(7)), true);
  assert.equal(streakRedeemCount(wallet), 3);
  assert.equal(balance(wallet), 0);
  assert.equal(buyStreakRedeem(fundedWallet(6), key(5)), false);
});

test('missed days automatically count toward the streak and consume one redeem each', () => {
  const wallet = fundedWallet(21);
  for (let index = 0; index < 3; index++) buyStreakRedeem(wallet, key(5));
  const checks = dates(1, 2, 3, 4, 5, 8);
  assert.equal(applyStreakRedeems(wallet, checks, date(6)), 0);
  assert.equal(applyStreakRedeems(wallet, checks, date(8)), 2);
  assert.equal(applyStreakRedeems(wallet, checks, date(8)), 0);
  assert.equal(applyStreakRedeems(JSON.parse(JSON.stringify(wallet)), checks, date(8)), 0);
  assert.equal(streakRedeemCount(wallet), 1);
  assert.deepEqual(redeemedStreakDays(wallet), [key(6), key(7)]);
  assert.deepEqual(dailyStreak(checks, date(8), redeemedStreakDays(wallet)), {
    current: 8, best: 8, completedToday: true
  });
  assert.equal(practiceDates(checks, date(8)).includes(key(6)), false);
});

test('a redeem buys future protection and an uncovered gap breaks the streak', () => {
  const wallet = fundedWallet(21);
  buyStreakRedeem(wallet, key(5));
  const checks = dates(5, 9);
  assert.equal(applyStreakRedeems(wallet, checks, date(9)), 1);
  assert.equal(dailyStreak(checks, date(9), redeemedStreakDays(wallet)).current, 1);
  buyStreakRedeem(wallet, key(9));
  assert.equal(applyStreakRedeems(wallet, checks, date(9)), 0);
  assert.equal(applyStreakRedeems(wallet, checks, date(11)), 1);
  assert.equal(dailyStreak(checks, date(11), redeemedStreakDays(wallet)).current, 2);
});

test('existing saved redemptions remain covered and inventory does not start a streak', () => {
  const wallet = fundedWallet(7);
  buyStreakRedeem(wallet, key(5));
  assert.equal(applyStreakRedeems(wallet, {}, date(8)), 0);
  assert.equal(applyStreakRedeems(wallet, dates(5, 7), date(8), [key(6)]), 0);
  assert.equal(dailyStreak(dates(5, 7), date(8), redeemedStreakDays(wallet, [key(6)])).current, 3);
});

test('streak history marks each seventh day and starts over after a gap', () => {
  const checks = dates(...Array.from({ length: 14 }, (_, index) => index + 4),
    19, 20, 21, 22, 23, 24, 25, 26);
  assert.deepEqual(streakHistory(checks, date(5)).milestones, []);
  const { milestones } = streakHistory(checks, date(25));
  assert.deepEqual(milestones, [key(10), key(17), key(25)]);

  const wallet = newWallet();
  assert.equal(awardStreakMilestones(wallet, [key(10)]), 15);
  assert.equal(awardStreakMilestones(wallet, milestones), 30);
  assert.equal(awardStreakMilestones(JSON.parse(JSON.stringify(wallet)), milestones), 0);
  assert.equal(balance(wallet), 45);
});

test('three redeems preserve the streak but two more days of practice are needed for coins', () => {
  const wallet = fundedWallet(21);
  const checks = dates(1, 2, 3, 4, 5);
  for(let i=0;i<3;i++) assert.equal(buyStreakRedeem(wallet,key(5)),true);
  assert.equal(applyStreakRedeems(wallet,checks,date(9)),3);
  const covered=redeemedStreakDays(wallet);
  assert.equal(dailyStreak(checks,date(9),covered).current,8);
  assert.equal(streakHistory(checks,date(9),covered).remaining,2);
  assert.equal(awardStreakMilestones(wallet,streakHistory(checks,date(9),covered).milestones),0);
  Object.assign(checks,dates(9));
  assert.equal(streakHistory(checks,date(9),covered).remaining,1);
  assert.equal(awardStreakMilestones(wallet,streakHistory(checks,date(9),covered).milestones),0);
  Object.assign(checks,dates(10));
  assert.deepEqual(streakHistory(checks,date(10),covered).milestones,[key(10)]);
  assert.equal(awardStreakMilestones(wallet,streakHistory(checks,date(10),covered).milestones),15);
});

test('a previously paid freeze-assisted reward stays credited without a duplicate payout', () => {
  const checks=dates(4,5,6,7,8,9,11);
  const covered=[key(10)], credited=[key(10)];
  assert.deepEqual(streakHistory(checks,date(11),covered,credited).milestones,[]);
  assert.equal(localDate(nextStreakRewardDate(checks,date(11),covered,credited)),key(18));
  Object.assign(checks,dates(12,13,14,15,16,17,18));
  assert.deepEqual(streakHistory(checks,date(18),covered,credited).milestones,[key(18)]);
});

test('the next gold date follows the current streak across missed days and month boundaries', () => {
  const target = (checks, day, covers) => localDate(nextStreakRewardDate(checks, date(day), covers));
  assert.equal(target(dates(4, 5), 5), key(10));
  assert.equal(target(dates(4, 5), 6), key(10));
  assert.equal(target(dates(4, 5), 7), key(13));
  assert.equal(target(dates(4, 5), 7, [key(6)]), key(11));
  assert.equal(target(dates(4, 5, 6, 7, 8, 9), 10), key(10));
  assert.equal(target(dates(4, 5, 6, 7, 8, 9, 10), 10), key(17));
  assert.equal(target(dates(29, 30), 30), '2027-01-04');
});
