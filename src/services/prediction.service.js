const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");

const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

const {
  scoreCombinations,
} = require("../analytics/prediction/combination.scorer");

async function getPredictionsByGame(gameIdentifier, options = {}) {
  // Find requested lotto game.
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) {
    return null;
  }

  const [gameKey, game] = gameEntry;

  // Only support 6-number combination games.
  if (
    game.type !== "combination" ||
    game.pickCount !== 6 ||
    !game.minNumber ||
    !game.maxNumber
  ) {
    const error = new Error(`Predictions are not supported for ${game.name}.`);

    error.statusCode = 400;
    throw error;
  }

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

  // Load historical results.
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

  // Generate candidate combinations.
  const combinations = generateCombinations({
    minNumber: game.minNumber,
    maxNumber: game.maxNumber,
    pickCount: game.pickCount,
    count: candidateCount,
  });

  // Score and rank candidates.
  const ranked = scoreCombinations(combinations, draws, game, {
    recentDrawCount,
  });

  const recommendations = ranked.slice(0, resultCount).map((item) => ({
    ranking: item.ranking,
    combination: item.combination,
    score: item.score,
    breakdown: item.breakdown,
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

module.exports = {
  getPredictionsByGame,
};
