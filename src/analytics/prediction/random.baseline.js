const { evaluateRecommendations } = require("./backtest.calculator");

const { createSeededRandom } = require("../../utils/random");

function evaluateRandomBaseline({
  candidates,
  actualNumbers,
  recommendationCount = 20,
  trials = 100,
  seed,
}) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error("Candidates must be a non-empty array.");
  }

  if (!Array.isArray(actualNumbers) || actualNumbers.length !== 6) {
    throw new Error("Actual draw must contain exactly 6 numbers.");
  }

  if (
    !Number.isInteger(recommendationCount) ||
    recommendationCount < 1 ||
    recommendationCount > candidates.length
  ) {
    throw new Error("Invalid recommendation count.");
  }

  if (!Number.isInteger(trials) || trials < 1) {
    throw new Error("Trials must be a positive integer.");
  }

  if (seed !== undefined && !Number.isInteger(seed)) {
    throw new Error("Seed must be an integer.");
  }

  const random = seed === undefined ? Math.random : createSeededRandom(seed);

  const topRankedMatches = {
    top1: 0,
    top5: 0,
    top10: 0,
    top20: 0,
  };

  const matchDistribution = {};
  const bestMatchDistribution = {};

  for (let matches = 0; matches <= 6; matches++) {
    matchDistribution[`${matches}Matches`] = 0;
    bestMatchDistribution[`${matches}Matches`] = 0;
  }

  const trialBestMatches = [];

  let totalBestMatches = 0;
  let maximumBestMatchCount = 0;

  for (let trial = 0; trial < trials; trial++) {
    const shuffled = [...candidates];

    // Fisher-Yates shuffle.
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));

      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const recommendations = shuffled
      .slice(0, recommendationCount)
      .map((combination, index) => ({
        ranking: index + 1,
        combination,
        score: null,
      }));

    const evaluation = evaluateRecommendations(recommendations, actualNumbers);

    const bestMatchCount = evaluation.bestMatchCount;

    trialBestMatches.push(bestMatchCount);

    totalBestMatches += bestMatchCount;

    maximumBestMatchCount = Math.max(maximumBestMatchCount, bestMatchCount);

    bestMatchDistribution[`${bestMatchCount}Matches`]++;

    for (const key of Object.keys(topRankedMatches)) {
      topRankedMatches[key] += evaluation.bestMatchesByTopN[key] ?? 0;
    }

    for (const recommendation of evaluation.evaluated) {
      const key = `${recommendation.matchCount}Matches`;
      matchDistribution[key]++;
    }
  }

  const averageBestMatches = totalBestMatches / trials;

  const squaredDifferences = trialBestMatches.reduce(
    (total, value) => total + (value - averageBestMatches) ** 2,
    0,
  );

  const variance = trials > 1 ? squaredDifferences / (trials - 1) : 0;

  const standardDeviation = Math.sqrt(variance);
  const standardError = standardDeviation / Math.sqrt(trials);

  const marginOfError = 1.96 * standardError;

  for (const key of Object.keys(topRankedMatches)) {
    topRankedMatches[key] = Number((topRankedMatches[key] / trials).toFixed(4));
  }

  return {
    trials,
    recommendationCount,

    averageBestMatches: Number(averageBestMatches.toFixed(4)),

    maximumBestMatchCount,

    standardDeviation: Number(standardDeviation.toFixed(4)),

    standardError: Number(standardError.toFixed(4)),

    confidenceInterval95: {
      lower: Number((averageBestMatches - marginOfError).toFixed(4)),
      upper: Number((averageBestMatches + marginOfError).toFixed(4)),
    },

    topRankedMatches,

    bestMatchDistribution,

    matchDistribution,
  };
}

module.exports = {
  evaluateRandomBaseline,
};
