const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");
const {
  calculateFrequency,
} = require("../analytics/frequency/frequency.calculator");

async function getFrequencyByGame(gameIdentifier) {
  // Find the requested game using its key or slug.
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) {
    return null;
  }

  const [gameKey, game] = gameEntry;

  // Frequency calculator currently supports combination games only.
  if (game.type !== "combination") {
    const error = new Error(
      `Frequency analysis is not yet supported for ${game.name}.`,
    );
    error.statusCode = 400;
    throw error;
  }

  // Retrieve historical results from the existing results service.
  const results = await getAllResults();
  
  // Get only the draws belonging to the requested game.
  const draws = results.draws.filter((draw) => draw.game === gameKey);

  // Calculate number frequencies.
  const analysis = calculateFrequency(draws, game);

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
      type: game.type,
    },
    source: results.source,
    fetchedAt: results.fetchedAt,
    ...analysis,
  };
}

module.exports = { getFrequencyByGame };
