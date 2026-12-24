/**
 * BGSN Game Feed
 *
 * Receives and validates game data from an authorized source.
 * Does not connect directly to private GameChanger endpoints.
 */

const REQUIRED_FIELDS = [
  "gameId",
  "inning",
  "inningHalf",
  "balls",
  "strikes",
  "outs",
  "homeScore",
  "awayScore"
];

export function createGameFeedState() {
  return {
    connected: false,
    lastUpdated: null,
    game: null,
    error: null
  };
}

export function validateGameData(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Game data must be an object");
  }

  for (const field of REQUIRED_FIELDS) {
    if (data[field] === undefined || data[field] === null) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (!Number.isInteger(data.inning) || data.inning < 1) {
    throw new Error("Invalid inning");
  }

  if (!["top", "bottom"].includes(data.inningHalf)) {
    throw new Error("Invalid inning half");
  }

  if (!Number.isInteger(data.balls) || data.balls < 0 || data.balls > 3) {
    throw new Error("Invalid balls count");
  }

  if (!Number.isInteger(data.strikes) || data.strikes < 0 || data.strikes > 2) {
    throw new Error("Invalid strikes count");
  }

  if (!Number.isInteger(data.outs) || data.outs < 0 || data.outs > 3) {
    throw new Error("Invalid outs count");
  }

  if (!Number.isInteger(data.homeScore) || data.homeScore < 0) {
    throw new Error("Invalid home score");
  }

  if (!Number.isInteger(data.awayScore) || data.awayScore < 0) {
    throw new Error("Invalid away score");
  }

  return true;
}

export function receiveGameData(state, data, timestamp = Date.now()) {
  validateGameData(data);

  return {
    connected: true,
    lastUpdated: timestamp,
    game: { ...data },
    error: null
  };
}

export function disconnectGameFeed(state, error = null) {
  return {
    ...state,
    connected: false,
    error
  };
}

export function getGameFeedStatus(state) {
  return {
    connected: state.connected,
    lastUpdated: state.lastUpdated,
    error: state.error
  };
}

export function getCurrentGameData(state) {
  return state.game;
}
