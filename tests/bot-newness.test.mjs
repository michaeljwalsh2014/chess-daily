import test from 'node:test';
import assert from 'node:assert/strict';
import {botNewBadgeUntil,newestBotKeys,launchedBotKeys} from '../dist/bot-newness.js';
import {lineup} from '../dist/daily-lineup.js';

test('each blue New badge lasts exactly 48 hours from its batch release', () => {
  for (const [ids, date] of [
    [[20, 21, 22], '2026-12-05T16:35:44Z'],
    [[24, 25, 26], '2026-12-06T18:03:39Z'],
    [[27, 28, 29], '2026-12-07T15:11:58Z'],
    [[30, 31, 32], '2026-12-08T17:12:45Z'],
    [[33, 34, 35], '2026-12-09T18:28:05Z'],
    [[36, 37], '2026-12-09T18:36:19Z'],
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

test('New Bots shows at most six, newest batches first, and drops expired entries', () => {
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-08T17:30:00Z')), ['30','31','32','27','28','29']);
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-09T15:11:58Z')), ['30','31','32']);
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-09T18:28:05Z')), ['33','34','35','30','31','32']);
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-10T17:12:45Z')), ['36','37','33','34','35']);
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-09T18:36:19Z')).slice(0, 2), ['36','37']);
  assert.deepEqual(newestBotKeys(Date.parse('2026-12-09T18:36:19Z') + 48*60*60*1000), []);

});

test('the latest releases stay in New Bots after the blue badge expires', () => {
  const before = Date.parse('2026-12-14T17:49:23Z');
  assert.ok(!launchedBotKeys(before).includes('41'));
  const later = Date.parse('2026-12-17T15:00:00Z');
  assert.deepEqual(launchedBotKeys(later).slice(0, 7), ['41','42','40','39','36','37','33']);
  assert.equal(botNewBadgeUntil(41,later),null);
  assert.deepEqual(newestBotKeys(later),[]);
});
