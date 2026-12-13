// Tournament rounds keep their existing recovery rules, so pausing cannot
// be used to erase a round or restart it without a recorded result.
export function canSaveForLater(game) {
  return !!game && !game.result && game.kind !== 'tournament';
}

export function isTemporaryPause(game) {
  return canSaveForLater(game) && game.paused === true && game.temporaryPause === true;
}

export function savedGameSnapshot(game) {
  if (!canSaveForLater(game) || !game.paused) return null;
  const {temporaryPause, ...snapshot} = game;
  return snapshot;
}

export function resumeSavedGameSnapshot(game, now = Date.now()) {
  if (!canSaveForLater(game) || game.paused !== true) return null;
  const {temporaryPause, ...snapshot} = game;
  return {...snapshot, paused: false, runningSince: now};
}
