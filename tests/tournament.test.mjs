import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendationRatings } from '../dist/bot-recommendations.js';
import {
  balance, enterTournamentRun, newWallet, settleTournamentRound,
  TOURNAMENT_ENTRY_COST, TOURNAMENT_ROUNDS, tournamentLineup, tournamentStatus,
} from '../dist/coins.js';

const date = '2026-12-12';
const levels = Object.keys(recommendationRatings).concat('6', '8', '38');
const lineup = tournamentLineup(levels, 1100, () => 0);

function walletWithCoins() {
  const wallet = newWallet();
  wallet.entries.push({ kind: 'test', coins: 25 });
  return wallet;
}

function result(wallet, round, outcome = 'win') {
  return settleTournamentRound(wallet, {
    id: round + 100, tournamentId: 'run', tournamentRound: round,
    level: lineup[round]?.level ?? lineup.at(-1).level, result: outcome,
  }, date);
}

test('a tournament chooses five distinct, increasingly strong bots around the player rating', () => {
  const beginner = tournamentLineup(levels, 500, () => 0);
  const advanced = tournamentLineup(levels, 2000, () => 0);
  for (const opponents of [beginner, advanced]) {
    assert.equal(opponents.length, TOURNAMENT_ROUNDS);
    assert.equal(new Set(opponents.map(bot => bot.level)).size, TOURNAMENT_ROUNDS);
    const ratings = opponents.map(bot => recommendationRatings[bot.level]);
    assert.deepEqual(ratings, [...ratings].sort((a, b) => a - b));
    assert.ok(opponents[0].coins < opponents.at(-1).coins);
  }
  assert.ok(recommendationRatings[beginner[0].level] < recommendationRatings[advanced[0].level]);
  assert.notDeepEqual(beginner, tournamentLineup(levels, 500, () => 0.99));
});

test('wins pay once, losses and draws advance, and finished runs can be retried', () => {
  const wallet = walletWithCoins();
  assert.equal(enterTournamentRun(newWallet(), 'run', date, lineup), false);
  assert.equal(enterTournamentRun(wallet, 'run', date, lineup), true);
  assert.equal(enterTournamentRun(wallet, 'duplicate', date, lineup), false);
  assert.equal(result(wallet, 1), false);
  assert.equal(result(wallet, 0).coins, lineup[0].coins);
  assert.equal(result(wallet, 0), false);
  assert.equal(result(wallet, 1, 'loss').coins, 0);
  assert.equal(tournamentStatus(wallet).next.level, lineup[2].level);
  assert.equal(result(wallet, 2, 'draw').coins, 0);
  assert.equal(result(wallet, 3, 'loss').coins, 0);
  assert.equal(result(wallet, 4, 'loss').coins, 0);
  assert.equal(tournamentStatus(wallet).result, 'complete');
  assert.equal(tournamentStatus(wallet).wins, 1);
  assert.equal(balance(wallet), 25 - TOURNAMENT_ENTRY_COST + lineup[0].coins);
  assert.equal(enterTournamentRun(wallet, 'next-run', date, lineup), true);
});

test('a pressured win adds up to two coins within the eight-coin cap', () => {
  const wallet = walletWithCoins();
  enterTournamentRun(wallet, 'run', date, lineup);
  for (const [round, bot] of lineup.entries()) {
    const game = {id: round, tournamentId: 'run', tournamentRound: round, level: bot.level, result: 'win'};
    assert.equal(settleTournamentRound(wallet, game, date, 5).coins, Math.min(8, bot.coins + 2));
    assert.equal(settleTournamentRound(wallet, game, date, 5), false);
  }
});

test('a fifth win completes the run, without a sixth round or another payout', () => {
  const wallet = walletWithCoins();
  enterTournamentRun(wallet, 'run', date, lineup);
  const wrongBot = {tournamentId: 'run', tournamentRound: 0, level: 8, result: 'win'};
  assert.equal(settleTournamentRound(wallet, wrongBot, date), false);
  for (const [round, bot] of lineup.entries()) {
    assert.equal(result(wallet, round).coins, bot.coins);
  }
  const earned = lineup.reduce((sum, bot) => sum + bot.coins, 0);
  assert.equal(tournamentStatus(wallet).result, 'complete');
  assert.equal(tournamentStatus(wallet).wins, 5);
  assert.equal(tournamentStatus(wallet).coins, earned);
  assert.equal(result(wallet, 5), false);
  assert.equal(result(wallet, 4), false);
  assert.equal(balance(wallet), 25 - TOURNAMENT_ENTRY_COST + earned);
});

test('already-paid three-bot runs can finish under the original payout terms', () => {
  const wallet = walletWithCoins();
  wallet.entries.push({ kind: 'tournament-entry', id: 'old', date, coins: -5 });
  wallet.entries.push({ kind: 'tournament-round', id: 'old', date, coins: 0, round: 0, result: 'win' });
  assert.equal(tournamentStatus(wallet).next.level, 3);
  assert.equal(enterTournamentRun(wallet, 'run', date, lineup), false);
  for (const [round, level] of [[1, 3], [2, 4]]) {
    assert.equal(settleTournamentRound(wallet, {tournamentId: 'old', tournamentRound: round, level, result: 'win'}, date).coins, 0);
  }
  assert.equal(tournamentStatus(wallet).result, 'complete');
  assert.equal(tournamentStatus(wallet).coins, 12);
  assert.equal(balance(wallet), 32);
});
