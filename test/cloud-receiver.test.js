import test from "node:test";
import assert from "node:assert/strict";

import {
  createCloudReceiverState,
  receiveCloudUpdate,
  disconnectCloudReceiver,
  getCloudReceiverStatus,
  getCloudScoreboard
} from "../src/cloud-receiver.js";

const samplePayload = {
  event_id: "bb993877-b7ab-4cfa-9def-a4fe4d03f89e",
  game_status: "live",

  meta: {
    home_away: "home",
    team_id: "hp37BG0UfOwi",
    opponent_id: "opponent-1"
  },

  situation: {
    inning: 1,
    half: "top",
    balls: 1,
    strikes: 2,
    outs: 1,
    at_bat: "opponent",

    scores: {
      team: 0,
      opponent: 1
    },

    baserunners: {
      first: { occupied: false },
      second: { occupied: false },
      third: { occupied: false }
    }
  }
};

test("starts disconnected", () => {
  const state = createCloudReceiverState();

  assert.equal(getCloudReceiverStatus(state).connected, false);
  assert.equal(getCloudScoreboard(state), null);
});

test("receives a valid cloud update", () => {
  const state = receiveCloudUpdate(
    createCloudReceiverState(),
    samplePayload,
    12345
  );

  assert.equal(getCloudReceiverStatus(state).connected, true);
  assert.equal(getCloudReceiverStatus(state).lastReceivedAt, 12345);
  assert.equal(
    getCloudReceiverStatus(state).lastEventId,
    samplePayload.event_id
  );
});

test("provides scoreboard data", () => {
  const state = receiveCloudUpdate(
    createCloudReceiverState(),
    samplePayload,
    12345
  );

  const scoreboard = getCloudScoreboard(state);

  assert.equal(scoreboard.homeScore, 0);
  assert.equal(scoreboard.awayScore, 1);
  assert.equal(scoreboard.balls, 1);
  assert.equal(scoreboard.strikes, 2);
  assert.equal(scoreboard.outs, 1);
});

test("preserves the last scoreboard after disconnection", () => {
  const received = receiveCloudUpdate(
    createCloudReceiverState(),
    samplePayload,
    12345
  );

  const disconnected = disconnectCloudReceiver(
    received,
    "Connection lost"
  );

  assert.equal(getCloudReceiverStatus(disconnected).connected, false);
  assert.equal(getCloudReceiverStatus(disconnected).error, "Connection lost");
  assert.equal(getCloudScoreboard(disconnected).awayScore, 1);
});

test("rejects invalid game data", () => {
  assert.throws(() =>
    receiveCloudUpdate(
      createCloudReceiverState(),
      {},
      12345
    )
  );
});

test("rejects an invalid timestamp", () => {
  assert.throws(() =>
    receiveCloudUpdate(
      createCloudReceiverState(),
      samplePayload,
      -1
    )
  );
});
