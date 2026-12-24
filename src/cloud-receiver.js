/**
 * BGSN Cloud Receiver
 *
 * Accepts normalized game updates from an authorized
 * upstream source. This module does not expose a
 * public HTTP endpoint or fetch GameChanger data.
 */

import { bridgeSituation } from "./game-bridge.js";

export function createCloudReceiverState() {
  return {
    connected: false,
    lastReceivedAt: null,
    lastEventId: null,
    feedState: null,
    error: null
  };
}

export function receiveCloudUpdate(
  state,
  payload,
  timestamp = Date.now()
) {
  if (!Number.isFinite(timestamp) || timestamp < 0) {
    throw new Error("Invalid receive timestamp");
  }

  const result = bridgeSituation(
    state.feedState ?? {
      connected: false,
      lastUpdated: null,
      game: null,
      error: null
    },
    payload,
    timestamp
  );

  return {
    connected: true,
    lastReceivedAt: timestamp,
    lastEventId: payload.event_id,
    feedState: result.feedState,
    error: null
  };
}

export function disconnectCloudReceiver(state, error = null) {
  return {
    ...state,
    connected: false,
    error
  };
}

export function getCloudReceiverStatus(state) {
  return {
    connected: state.connected,
    lastReceivedAt: state.lastReceivedAt,
    lastEventId: state.lastEventId,
    error: state.error
  };
}

export function getCloudScoreboard(state) {
  return state.feedState?.game ?? null;
}
