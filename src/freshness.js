/** Keep the last valid scoreboard values, but flag data that GameChanger marks stale/delayed. */
export function assessFreshness(normalized) {
  const gc = normalized?.gameChanger;
  if (!gc) throw new Error('Expected normalized data with gameChanger metadata');
  const stale = gc.isStale || gc.isDelayed;
  return {
    fresh: !stale,
    stale,
    warning: stale ? (gc.statusMessage || 'GameChanger data is stale or delayed') : null,
    lastEventAt: gc.lastEventAt,
    computedAt: gc.computedAt
  };
}
