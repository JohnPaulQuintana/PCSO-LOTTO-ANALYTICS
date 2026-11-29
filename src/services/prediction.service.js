const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");

const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

const {
  scoreCombinations,
  analyzeCombination,
} = require("../analytics/prediction/combination.scorer");

// Find and validate a supported six-number game.
function findSupportedGame(gameIdentifier) {
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) {
    return null;
  }

  const [gameKey, game] = gameEntry;

  if (
    game.type !== "combination" ||
    game.pickCount !== 6 ||
    !game.minNumber ||
    !game.maxNumber
  ) {
    const error = new Error(`Analysis is not supported for ${game.name}.`);

    error.statusCode = 400;
    throw error;
  }

  return { gameKey, game };
}

// Retrieve historical draws for the selected game.
async function getGameDraws(gameKey, game) {
  const results = await getAllResults();

  const draws = results.draws
    .filter((draw) => draw.game === gameKey)
    .sort((a, b) => {
      const dateComparison = b.date.localeCompare(a.date);

      if (dateComparison !== 0) return dateComparison;

      return (b.time || "").localeCompare(a.time || "");
    });

  if (draws.length === 0) {
    throw new Error(`No historical results available for ${game.name}.`);
  }

  return { results, draws };
}

// Existing prediction functionality.
async function getPredictionsByGame(gameIdentifier, options = {}) {
  const gameEntry = findSupportedGame(gameIdentifier);

  if (!gameEntry) {
    return null;
  }

  const { gameKey, game } = gameEntry;

  const candidateCount = options.candidateCount ?? 1000;
  const resultCount = options.resultCount ?? 20;
  const recentDrawCount = options.recentDrawCount ?? 20;

  if (
    !Number.isInteger(candidateCount) ||
    candidateCount < 1 ||
    candidateCount > 100000
  ) {
    throw new Error("Candidate count must be between 1 and 100000.");
  }

  if (
    !Number.isInteger(resultCount) ||
    resultCount < 1 ||
    resultCount > candidateCount
  ) {
    throw new Error("Result count must be between 1 and candidate count.");
  }

  if (!Number.isInteger(recentDrawCount) || recentDrawCount < 1) {
    throw new Error("Recent draw count must be a positive integer.");
  }

  const { results, draws } = await getGameDraws(gameKey, game);

  const combinations = generateCombinations({
    minNumber: game.minNumber,
    maxNumber: game.maxNumber,
    pickCount: game.pickCount,
    count: candidateCount,
  });

  const ranked = scoreCombinations(combinations, draws, game, {
    recentDrawCount,
  });

  const recommendations = ranked.slice(0, resultCount).map((item) => ({
    ranking: item.ranking,
    combination: item.combination,
    score: item.score,
    breakdown: item.breakdown,
    analysis: item.analysis,
  }));

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
      type: game.type,
      pickCount: game.pickCount,
      minNumber: game.minNumber,
      maxNumber: game.maxNumber,
    },
    source: results.source,
    fetchedAt: results.fetchedAt,
    historicalDraws: draws.length,
    generatedCandidates: combinations.length,
    recentDrawCount: Math.min(recentDrawCount, draws.length),
    recommendationCount: recommendations.length,
    recommendations,
  };
}

// New user-submitted combination analysis.
async function analyzeCombinationByGame(
  gameIdentifier,
  combination,
  options = {},
) {
  const gameEntry = findSupportedGame(gameIdentifier);

  if (!gameEntry) {
    return null;
  }

  const { gameKey, game } = gameEntry;

  const recentDrawCount = options.recentDrawCount ?? 20;

  if (!Number.isInteger(recentDrawCount) || recentDrawCount < 1) {
    throw new Error("Recent draw count must be a positive integer.");
  }

  const { results, draws } = await getGameDraws(gameKey, game);

  // Analyze the user's exact combination using the existing model.
  const result = analyzeCombination(combination, draws, game, {
    recentDrawCount,
  });

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
      type: game.type,
      pickCount: game.pickCount,
      minNumber: game.minNumber,
      maxNumber: game.maxNumber,
    },
    source: results.source,
    fetchedAt: results.fetchedAt,
    historicalDraws: draws.length,
    recentDrawCount: Math.min(recentDrawCount, draws.length),
    result,
  };
}

module.exports = {
  getPredictionsByGame,
  analyzeCombinationByGame,
};
