const NEW_BADGE_MS = 48 * 60 * 60 * 1000;

// First successful public release, in UTC. These times only control the badge,
// not the Store offer, the bot's availability, or the player's ownership.
const botReleasedAt = new Map([
  ['20', '2026-12-05T16:35:44Z'],
  ['21', '2026-12-05T16:35:44Z'],
  ['22', '2026-12-05T16:35:44Z'],
  ['24', '2026-12-06T18:03:39Z'],
  ['25', '2026-12-06T18:03:39Z'],
  ['26', '2026-12-06T18:03:39Z'],
]);

export function botNewBadgeUntil(level, now = Date.now()) {
  const release = Date.parse(botReleasedAt.get(String(level)));
  const expires = release + NEW_BADGE_MS;
  return now >= release && now < expires ? expires : null;
}
