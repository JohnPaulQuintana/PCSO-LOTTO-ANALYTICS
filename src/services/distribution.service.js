const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");

const {
  calculateDistribution,
} = require("../analytics/distribution/distribution.calculator");

async function getDistributionByGame(gameIdentifier) {
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) {
    return null;
  }

  const [gameKey, game] = gameEntry;

  if (game.type !== "combination" || !game.minNumber || !game.maxNumber) {
    const error = new Error(
      `Distribution analysis is not yet supported for ${game.name}.`,
    );

    error.statusCode = 400;
    throw error;
  }

  const results = await getAllResults();

  const draws = results.draws.filter((draw) => draw.game === gameKey);

  const analysis = calculateDistribution(draws, game);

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

module.exports = {
  getDistributionByGame,
};
