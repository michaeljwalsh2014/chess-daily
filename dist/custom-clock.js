export const CUSTOM_CLOCK_MIN_SECONDS = 10;
export const CUSTOM_CLOCK_MAX_MINUTES = 60;
export const CUSTOM_CLOCK_MAX_INCREMENT = 60;
const MAX_SECONDS = CUSTOM_CLOCK_MAX_MINUTES * 60;

const wholeInRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

export function customClockKey(minutes, seconds, increment = 0) {
  if (!wholeInRange(minutes, 0, CUSTOM_CLOCK_MAX_MINUTES) ||
      !wholeInRange(seconds, 0, 59) ||
      !wholeInRange(increment, 0, CUSTOM_CLOCK_MAX_INCREMENT)) return null;
  const total = minutes * 60 + seconds;
  if (!wholeInRange(total, CUSTOM_CLOCK_MIN_SECONDS, MAX_SECONDS)) return null;
  return 'custom:' + total + (increment ? ':' + increment : '');
}

export function customClockInfo(key) {
  // Older saved games and setups use custom:<totalSeconds> (zero increment).
  const match = /^custom:(\d+)(?::(\d+))?$/.exec(key);
  if (!match) return undefined;
  const seconds = Number(match[1]), increment = Number(match[2] ?? 0);
  if (!wholeInRange(seconds, CUSTOM_CLOCK_MIN_SECONDS, MAX_SECONDS) ||
      !wholeInRange(increment, 0, CUSTOM_CLOCK_MAX_INCREMENT)) return undefined;
  const base = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return {name: 'Custom · ' + base + (increment ? ' + ' + increment + 's' : ''), seconds, increment};
}
