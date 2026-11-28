const { GAMES } = require("../config/games.config");

const {
  getCachedResults,
  setCachedResults,
} = require("../cache/results.cache");

const { ingestAllGames } = require("./ingestion.service");

// Prevent multiple simultaneous requests from triggering duplicate ingestion.
let ingestionPromise = null;

async function getAllResults() {
  const cachedResults = getCachedResults();

  if (cachedResults) {
    return cachedResults;
  }

  if (ingestionPromise) {
    return ingestionPromise;
  }

  ingestionPromise = ingestAllGames()
    .then((results) => setCachedResults(results))
    .finally(() => {
      ingestionPromise = null;
    });

  return ingestionPromise;
}

async function getResultsByGame(gameIdentifier, options = {}) {
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) {
    return null;
  }

  const [gameKey, game] = gameEntry;
  const results = await getAllResults();

  let draws = results.draws.filter((draw) => draw.game === gameKey);

  const { from, to, page = 1, limit = 20 } = options;

  if (from) {
    draws = draws.filter((draw) => draw.date >= from);
  }

  if (to) {
    draws = draws.filter((draw) => draw.date <= to);
  }

  const totalDraws = draws.length;
  const totalPages = Math.ceil(totalDraws / limit);
  const startIndex = (page - 1) * limit;

  const paginatedDraws = draws.slice(startIndex, startIndex + limit);

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
      type: game.type,
    },
    source: results.source,
    fetchedAt: results.fetchedAt,
    summary: {
      totalDraws,
      returned: paginatedDraws.length,
    },
    pagination: {
      page,
      limit,
      totalRecords: totalDraws,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
    filters: {
      from: from || null,
      to: to || null,
    },
    draws: paginatedDraws,
  };
}

module.exports = {
  getAllResults,
  getResultsByGame,
};
