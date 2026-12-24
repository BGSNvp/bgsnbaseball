
import test from "node:test";
import assert from "node:assert/strict";

import {
  createTeamConfig,
  addTeam,
  setTeamEnabled,
  setSelectionMode,
  selectGame,
  clearSelectedGame,
  getEnabledTeams,
  getTeam,
  getSelectedGame
} from "../src/teams.js";

test("creates initial BGSN team configuration", () => {
  const config = createTeamConfig();

  assert.equal(config.selectionMode, "both");
  assert.equal(config.teams.length, 1);
  assert.equal(config.teams[0].teamId, "hp37BG0UfOwi");
});

test("adds multiple teams", () => {
  const config = createTeamConfig();

  const updated = addTeam(config, {
    teamId: "team-two",
    name: "Second Team"
  });

  assert.equal(updated.teams.length, 2);
});

test("prevents duplicate teams", () => {
  const config = createTeamConfig();

  assert.throws(() =>
    addTeam(config, {
      teamId: "hp37BG0UfOwi",
      name: "Duplicate"
    })
  );
});

test("enables and disables teams", () => {
  const config = createTeamConfig();

  const updated = setTeamEnabled(
    config,
    "hp37BG0UfOwi",
    false
  );

  assert.equal(getEnabledTeams(updated).length, 0);
});

test("changes selection mode", () => {
  const config = createTeamConfig();

  const updated = setSelectionMode(config, "manual");

  assert.equal(updated.selectionMode, "manual");
});

test("rejects invalid selection mode", () => {
  const config = createTeamConfig();

  assert.throws(() =>
    setSelectionMode(config, "invalid")
  );
});

test("selects a game for broadcasting", () => {
  const config = createTeamConfig();

  const updated = selectGame(
    config,
    "hp37BG0UfOwi",
    "bb993877-b7ab-4cfa-9def-a4fe4d03f89e"
  );

  assert.equal(
    getSelectedGame(updated).gameId,
    "bb993877-b7ab-4cfa-9def-a4fe4d03f89e"
  );
});

test("clears selected game", () => {
  const config = createTeamConfig();

  const selected = selectGame(
    config,
    "hp37BG0UfOwi",
    "game-one"
  );

  const cleared = clearSelectedGame(selected);

  assert.equal(getSelectedGame(cleared), null);
});

test("retrieves a team by ID", () => {
  const config = createTeamConfig();

  assert.equal(
    getTeam(config, "hp37BG0UfOwi").name,
    "My GameChanger Team"
  );
});
