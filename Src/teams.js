
/**
 * BGSN Multi-Team GameChanger Configuration
 * Version 1.0.0
 *
 * Supports:
 * - Multiple monitored teams
 * - Enable / disable teams
 * - Manual game selection
 * - Automatic discovery configuration
 */

export function createTeamConfig() {
  return {
    version: 1,
    selectionMode: "both",

    discovery: {
      enabled: false,
      provider: "authorized-source-required"
    },

    teams: [
      {
        teamId: "hp37BG0UfOwi",
        name: "My GameChanger Team",
        enabled: true,
        autoDetect: true
      }
    ],

    selectedGame: null
  };
}

export function addTeam(config, team) {
  if (!team.teamId || !team.name) {
    throw new Error("Team ID and name are required");
  }

  if (config.teams.some(t => t.teamId === team.teamId)) {
    throw new Error("Team already exists");
  }

  return {
    ...config,
    teams: [
      ...config.teams,
      {
        teamId: team.teamId,
        name: team.name,
        enabled: team.enabled ?? true,
        autoDetect: team.autoDetect ?? true
      }
    ]
  };
}

export function setTeamEnabled(config, teamId, enabled) {
  return {
    ...config,
    teams: config.teams.map(team =>
      team.teamId === teamId
        ? { ...team, enabled }
        : team
    )
  };
}

export function setSelectionMode(config, mode) {
  const allowed = ["manual", "automatic", "both"];

  if (!allowed.includes(mode)) {
    throw new Error("Invalid selection mode");
  }

  return {
    ...config,
    selectionMode: mode
  };
}

export function selectGame(config, teamId, gameId) {
  const team = config.teams.find(
    t => t.teamId === teamId && t.enabled
  );

  if (!team) {
    throw new Error("Enabled team not found");
  }

  if (!gameId) {
    throw new Error("Game ID is required");
  }

  return {
    ...config,
    selectedGame: {
      teamId,
      gameId,
      teamName: team.name
    }
  };
}

export function clearSelectedGame(config) {
  return {
    ...config,
    selectedGame: null
  };
}

export function getEnabledTeams(config) {
  return config.teams.filter(team => team.enabled);
}

export function getTeam(config, teamId) {
  return config.teams.find(
    team => team.teamId === teamId
  ) ?? null;
}

export function getSelectedGame(config) {
  return config.selectedGame;
}
