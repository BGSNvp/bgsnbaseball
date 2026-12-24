import test from "node:test";
import assert from "node:assert/strict";

import {
  createGameFeedState,
  validateGameData,
  receiveGameData,
  disconnectGameFeed,
  getGameFeedStatus,
  getCurrentGameData
} from "../src/game-feed.js";

const sampleGame = {
  gameId: "bb993877-b7ab-4cfa-9def-a4fe4d03f89e",
  inning: 1,
  inningHalf: "top",
  balls: 1,
  strikes: 2,
  outs: 1,
  homeScore: 0,
  awayScore: 1
};

test("starts disconnected", () => {
  const state = createGameFeedState();

  assert.equal(getGameFeedStatus(state).connected, false);
  assert.equal(getCurrentGameData(state), null);
});

test("accepts valid baseball game data", () => {
  assert.equal(validateGameData(sampleGame), true);
});

test("receives valid game data", () => {
  const state = receiveGameData(
    createGameFeedState(),
    sampleGame,
    12345
  );

  assert.equal(getGameFeedStatus(state).connected, true);
  assert.equal(getGameFeedStatus(state).lastUpdated, 12345);
  assert.equal(getCurrentGameData(state).balls, 1);
});

test("rejects missing required fields", () => {
  const incomplete = { ...sampleGame };
  delete incomplete.outs;

  assert.throws(() => validateGameData(incomplete));
});

test("rejects invalid balls count", () => {
  assert.throws(() =>
    validateGameData({ ...sampleGame, balls: 4 })
  );
});

test("rejects invalid strikes count", () => {
  assert.throws(() =>
    validateGameData({ ...sampleGame, strikes: 3 })
  );
});

test("rejects invalid outs count", () => {
  assert.throws(() =>
    validateGameData({ ...sampleGame, outs: 4 })
  );
});

test("rejects invalid inning half", () => {
  assert.throws(() =>
    validateGameData({ ...sampleGame, inningHalf: "middle" })
  );
});

test("rejects negative scores", () => {
  assert.throws(() =>
    validateGameData({ ...sampleGame, homeScore: -1 })
  );
});

test("disconnects the feed without deleting the last game", () => {
  const connected = receiveGameData(
    createGameFeedState(),
    sampleGame,
    12345
  );

  const disconnected = disconnectGameFeed(
    connected,
    "Feed unavailable"
  );

  assert.equal(getGameFeedStatus(disconnected).connected, false);
  assert.equal(getGameFeedStatus(disconnected).error, "Feed unavailable");
  assert.equal(getCurrentGameData(disconnected).gameId, sampleGame.gameId);
});
