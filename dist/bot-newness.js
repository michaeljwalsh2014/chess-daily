const NEW_BADGE_MS = 48 * 60 * 60 * 1000;

// First successful public release, in UTC. These times only control the badge,
// not the Store offer, the bot's availability, or the player's ownership.
const botReleasedAt = new Map([
  ['43','2027-01-01T15:52:01Z'], ['44','2027-01-01T15:52:01Z'],
  ['55','2026-12-27T06:00:00Z'], ['56','2026-12-27T06:00:00Z'],
  ['52', '2026-12-24T06:00:00Z'],
  ['53', '2026-12-24T06:00:00Z'],
  ['54', '2026-12-24T06:00:00Z'],
  ['49', '2026-12-21T17:55:43Z'],
  ['50', '2026-12-21T17:55:43Z'],
  ['51', '2026-12-21T17:55:43Z'],
  ['47', '2026-12-18T16:23:24Z'],
  ['48', '2026-12-18T16:23:24Z'],
  ['45', '2026-12-17T17:39:20Z'],
  ['46', '2026-12-17T17:39:20Z'],
  ['41', '2026-12-14T17:49:24Z'],
  ['42', '2026-12-14T17:49:24Z'],
  ['39', '2026-12-12T16:53:24.464Z'],
  ['40', '2026-12-12T16:53:24.475Z'],
  ['20', '2026-12-05T16:35:44Z'],
  ['21', '2026-12-05T16:35:44Z'],
  ['22', '2026-12-05T16:35:44Z'],
  ['24', '2026-12-06T18:03:39Z'],
  ['25', '2026-12-06T18:03:39Z'],
  ['26', '2026-12-06T18:03:39Z'],
  ['27', '2026-12-07T15:11:58Z'],
  ['28', '2026-12-07T15:11:58Z'],
  ['29', '2026-12-07T15:11:58Z'],
  ['30', '2026-12-08T17:12:45Z'],
  ['31', '2026-12-08T17:12:45Z'],
  ['32', '2026-12-08T17:12:45Z'],
  ['33', '2026-12-09T18:28:05Z'],
  ['34', '2026-12-09T18:28:05Z'],
  ['35', '2026-12-09T18:28:05Z'],
  ['36', '2026-12-09T18:36:19Z'],
  ['37', '2026-12-09T18:36:19Z'],
]);

export function botNewBadgeUntil(level, now = Date.now()) {
  const release = Date.parse(botReleasedAt.get(String(level)));
  const expires = release + NEW_BADGE_MS;
  return now >= release && now < expires ? expires : null;
}

export function newestBotKeys(now = Date.now()) {
  return [...botReleasedAt.keys()]
    .filter(level => botNewBadgeUntil(level, now) != null)
    .sort((a, b) => Date.parse(botReleasedAt.get(b)) - Date.parse(botReleasedAt.get(a)))
    .slice(0, 6);
}

// The New Bots list is a catalog of releases, not the expiring NEW badge.
export function launchedBotKeys(now = Date.now()) {
  return [...botReleasedAt.entries()]
    .filter(([, released]) => Date.parse(released) <= now)
    .sort((a, b) => Date.parse(b[1]) - Date.parse(a[1]))
    .map(([key]) => key);
}
