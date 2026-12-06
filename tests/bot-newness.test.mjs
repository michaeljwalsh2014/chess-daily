import test from 'node:test';
import assert from 'node:assert/strict';
import {botNewBadgeUntil} from '../dist/bot-newness.js';
import {lineup} from '../dist/daily-lineup.js';

test('each blue New badge lasts exactly 48 hours from its batch release', () => {
  for (const [ids, date] of [
    [[20, 21, 22], '2026-12-05T16:35:44Z'],
    [[24, 25, 26], '2026-12-06T18:03:39Z'],
  ]) {
    const release = Date.parse(date);
    const cutoff = release + 48 * 60 * 60 * 1000;
    for (const id of ids) {
      assert.equal(botNewBadgeUntil(id, release - 1), null);
      assert.equal(botNewBadgeUntil(id, release), cutoff);
      assert.equal(botNewBadgeUntil(String(id), cutoff - 1), cutoff);
      assert.equal(botNewBadgeUntil(id, cutoff), null);
    }
  }
});

test('retired labels stay gone and expiring NEW does not remove Store offers', () => {
  const later = Date.parse('2026-12-20T18:03:39Z');
  for (const id of [9, 12, 19, 20, 24, 26, 99]) assert.equal(botNewBadgeUntil(id, later), null);
  const offered = lineup('2026-12-20').offers.map(([id]) => id);
  for (const id of [20, 21, 22, 24, 25, 26]) assert.ok(offered.includes(id));
});
