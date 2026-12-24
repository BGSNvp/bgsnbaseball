import { normalizeSituation } from "./normalizer.js";

import {
  receiveGameData
} from "./game-feed.js";

/**
 * Connects GameChanger situation data
 * to the BGSN game feed.
 *
 * This does not fetch GameChanger data.
 */

export function bridgeSituation(
  feedState,
  payload,
  timestamp = Date.now()
) {
  const scoreboard = normalizeSituation(payload);

  const gameId = payload.event_id;

  if (!gameId) {
    throw new Error("GameChanger event ID is required");
  }

  const feedData = {
    ...scoreboard,
    gameId,
    inningHalf:
      scoreboard.half === "bot" ? "bottom" : "top"
  };

  const updatedFeed = receiveGameData(
    feedState,
    feedData,
    timestamp
  );

  return {
    feedState: updatedFeed,
    scoreboard
  };
}
