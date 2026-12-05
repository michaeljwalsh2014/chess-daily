import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import * as coins from '../dist/coins.js';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const page = app.slice(app.indexOf('function coinsPage()'), app.indexOf('function rematchOfferHTML'));
const date = '2026-12-05';
const entry = (kind, id) => ({kind, date, id, coins: 1});
const game = id => ({id, moves: Array(22).fill('e4')});

function render({entries = [], games = [], member = false} = {}) {
  const context = vm.createContext({
    ...coins, state: {games}, readWallet: () => ({entries}),
    localDate: () => date, rewardDate: () => date, hasPlan: () => member,
    reviewId: game => game.id, esc: String, fmt: String,
  });
  const html = vm.runInContext(page + '\ncoinsPage()', context);
  return html.split('<h2>Recent activity</h2>');
}

test('claimed rewards leave the earning list but remain in recent activity', () => {
  const [earning, activity] = render({entries: [entry('challenge'), entry('checklist'), entry('streak')]});
  assert.doesNotMatch(earning, /Beat the Bot|Complete all five|Keep a streak/);
  assert.match(earning, /No coin rewards available right now/);
  assert.match(activity, /Daily checklist complete/);
});

test('a purchased rematch shows separately until won', () => {
  const entries = [entry('challenge'), entry('challenge-rematch-purchase')];
  assert.match(render({entries})[0], /Beat the Bot rematch/);
  assert.doesNotMatch(render({entries: [...entries, entry('challenge-rematch')]})[0], /Play rematch/);
});

test('free reviews require an eligible game and remaining daily credit, and Pro always sees reviews', () => {
  const entries = [entry('review', 1)];
  assert.doesNotMatch(render({entries, games: [game(1)]})[0], /Choose a game/);
  assert.match(render({entries, games: [game(1), game(2)]})[0], /Choose a game/);
  assert.doesNotMatch(render({entries: [...entries, entry('review', 2)], games: [game(3)]})[0], /Choose a game/);
  assert.match(render({entries: [...entries, entry('review', 2)], member: true})[0], /Unlimited qualifying reviews/);
});
