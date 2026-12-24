import test from "node:test";
import assert from "node:assert/strict";

import { bridgeSituation } from "../src/game-bridge.js";
import { createGameFeedState } from "../src/game-feed.js";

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

test("bridges GameChanger data into BGSN", () => {
  const result = bridgeSituation(
    createGameFeedState(),
    samplePayload,
    12345
  );

  assert.equal(result.feedState.connected, true);
  assert.equal(result.scoreboard.homeScore, 0);
  assert.equal(result.scoreboard.awayScore, 1);
  assert.equal(result.scoreboard.balls, 1);
  assert.equal(result.scoreboard.strikes, 2);
  assert.equal(result.scoreboard.outs, 1);
});

test("converts bottom inning correctly", () => {
  const payload = {
    ...samplePayload,
    situation: {
      ...samplePayload.situation,
      half: "bottom"
    }
  };

  const result = bridgeSituation(
    createGameFeedState(),
    payload
  );

  assert.equal(result.feedState.game.inningHalf, "bottom");
});

test("preserves base runner information", () => {
  const payload = {
    ...samplePayload,
    situation: {
      ...samplePayload.situation,
      baserunners: {
        first: { occupied: true },
        second: { occupied: false },
        third: { occupied: true }
      }
    }
  };

  const result = bridgeSituation(
    createGameFeedState(),
    payload
  );

  assert.equal(result.scoreboard.on1, true);
  assert.equal(result.scoreboard.on2, false);
  assert.equal(result.scoreboard.on3, true);
});

test("rejects missing event ID", () => {
  const payload = {
    ...samplePayload,
    event_id: null
  };

  assert.throws(() =>
    bridgeSituation(createGameFeedState(), payload)
  );
});

test("rejects invalid GameChanger payload", () => {
  assert.throws(() =>
    bridgeSituation(createGameFeedState(), {})
  );
});
