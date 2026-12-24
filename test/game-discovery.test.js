import test from "node:test";
import assert from "node:assert/strict";

import {
  createDiscoveryState,
  setAvailableGames,
  requestGameSelection,
  confirmGameSelection,
  cancelGameSelection,
  clearActiveGame,
  getAvailableGames,
  getPendingGame,
  getActiveGame
} from "../src/game-discovery.js";

const sampleGame = {
  teamId: "hp37BG0UfOwi",
  gameId: "bb993877-b7ab-4cfa-9def-a4fe4d03f89e",
  teamName: "My GameChanger Team",
  opponent: "Opponent",
  status: "live"
};

test("starts with no games selected", () => {
  const state = createDiscoveryState();

  assert.equal(getAvailableGames(state).length, 0);
  assert.equal(getPendingGame(state), null);
  assert.equal(getActiveGame(state), null);
});

test("lists detected live games", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [sampleGame]
  );

  assert.equal(getAvailableGames(state).length, 1);
});

test("does not list games that are not live", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [{ ...sampleGame, status: "final" }]
  );

  assert.equal(getAvailableGames(state).length, 0);
});

test("requests confirmation before activating a game", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [sampleGame]
  );

  const pending = requestGameSelection(
    state,
    sampleGame.teamId,
    sampleGame.gameId
  );

  assert.equal(getPendingGame(pending).gameId, sampleGame.gameId);
  assert.equal(getActiveGame(pending), null);
});

test("activates a game only after confirmation", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [sampleGame]
  );

  const pending = requestGameSelection(
    state,
    sampleGame.teamId,
    sampleGame.gameId
  );

  const confirmed = confirmGameSelection(pending);

  assert.equal(getActiveGame(confirmed).gameId, sampleGame.gameId);
  assert.equal(getPendingGame(confirmed), null);
});

test("cancels a pending game selection", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [sampleGame]
  );

  const pending = requestGameSelection(
    state,
    sampleGame.teamId,
    sampleGame.gameId
  );

  const cancelled = cancelGameSelection(pending);

  assert.equal(getPendingGame(cancelled), null);
  assert.equal(getActiveGame(cancelled), null);
});

test("rejects confirmation when no game is pending", () => {
  assert.throws(() =>
    confirmGameSelection(createDiscoveryState())
  );
});

test("rejects games that are not in the available list", () => {
  assert.throws(() =>
    requestGameSelection(
      createDiscoveryState(),
      sampleGame.teamId,
      sampleGame.gameId
    )
  );
});

test("clears the active game", () => {
  const state = setAvailableGames(
    createDiscoveryState(),
    [sampleGame]
  );

  const pending = requestGameSelection(
    state,
    sampleGame.teamId,
    sampleGame.gameId
  );

  const confirmed = confirmGameSelection(pending);
  const cleared = clearActiveGame(confirmed);

  assert.equal(getActiveGame(cleared), null);
});
