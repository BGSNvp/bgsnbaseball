const finiteNumber = (value, field) => {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`Missing or invalid numeric field: ${field}`);
  return n;
};

/** Convert a GameChanger situation response into BGSN scoreboard fields.
 * This function does not fetch GameChanger data or write to Firebase.
 */
export function normalizeSituation(payload) {
  if (!payload || typeof payload !== 'object' || !payload.situation || !payload.meta) {
    throw new Error('Expected a GameChanger situation payload with situation and meta objects');
  }
  const { situation, meta } = payload;
  const homeAway = String(meta.home_away || '').toLowerCase();
  if (!['home', 'away'].includes(homeAway)) {
    throw new Error('meta.home_away must be "home" or "away"');
  }
  const teamScore = finiteNumber(situation.scores?.team, 'situation.scores.team');
  const opponentScore = finiteNumber(situation.scores?.opponent, 'situation.scores.opponent');
  const halfRaw = String(situation.half || '').toLowerCase();
  const half = halfRaw === 'bottom' || halfRaw === 'bot' ? 'bot' : halfRaw === 'top' ? 'top' : null;
  if (!half) throw new Error(`Unsupported inning half: ${situation.half}`);

  const teamIsHome = homeAway === 'home';
  const battingSide = String(situation.at_bat || '').toLowerCase();
  const battingTeam = battingSide === 'team'
    ? (teamIsHome ? 'home' : 'away')
    : battingSide === 'opponent'
      ? (teamIsHome ? 'away' : 'home')
      : null;

  return {
    homeScore: teamIsHome ? teamScore : opponentScore,
    awayScore: teamIsHome ? opponentScore : teamScore,
    inning: finiteNumber(situation.inning, 'situation.inning'),
    half,
    balls: finiteNumber(situation.balls, 'situation.balls'),
    strikes: finiteNumber(situation.strikes, 'situation.strikes'),
    outs: finiteNumber(situation.outs, 'situation.outs'),
    on1: situation.baserunners?.first?.occupied === true,
    on2: situation.baserunners?.second?.occupied === true,
    on3: situation.baserunners?.third?.occupied === true,
    battingTeam,
    gameChanger: {
      eventId: payload.event_id ?? null,
      gameStatus: payload.game_status ?? null,
      homeAway,
      teamId: meta.team_id ?? null,
      opponentId: meta.opponent_id ?? null,
      lastEventSequence: meta.last_event_sequence ?? null,
      lastEventAt: meta.last_event_at ?? null,
      computedAt: meta.computed_at ?? null,
      isStale: meta.is_stale === true,
      isDelayed: meta.is_delayed === true,
      statusMessage: meta.status_message ?? null,
      nextUpdateMs: meta.next_update_ms ?? null
    }
  };
}
