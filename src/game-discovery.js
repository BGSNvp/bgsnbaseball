/**
 * BGSN Game Discovery and Confirmation
 *
 * Receives detected games, prepares choices,
 * and requires explicit confirmation before activation.
 */

export function createDiscoveryState() {
  return {
    availableGames: [],
    pendingGame: null,
    activeGame: null
  };
}

export function setAvailableGames(state, games) {
  return {
    ...state,
    availableGames: games.filter(game =>
      game.gameId &&
      game.teamId &&
      game.status === "live"
    )
  };
}

export function requestGameSelection(state, teamId, gameId) {
  const game = state.availableGames.find(
    item =>
      item.teamId === teamId &&
      item.gameId === gameId
  );

  if (!game) {
    throw new Error("Game is not available for selection");
  }

  return {
    ...state,
    pendingGame: game
  };
}

export function confirmGameSelection(state) {
  if (!state.pendingGame) {
    throw new Error("No game is awaiting confirmation");
  }

  return {
    ...state,
    activeGame: state.pendingGame,
    pendingGame: null
  };
}

export function cancelGameSelection(state) {
  return {
    ...state,
    pendingGame: null
  };
}

export function clearActiveGame(state) {
  return {
    ...state,
    activeGame: null,
    pendingGame: null
  };
}

export function getAvailableGames(state) {
  return state.availableGames;
}

export function getPendingGame(state) {
  return state.pendingGame;
}

export function getActiveGame(state) {
  return state.activeGame;
}
