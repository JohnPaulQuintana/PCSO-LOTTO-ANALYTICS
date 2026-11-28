function evaluateRecommendations(recommendations, actualNumbers) {
  if (!Array.isArray(recommendations) || recommendations.length === 0) {
    throw new Error("Recommendations are required.");
  }

  if (!Array.isArray(actualNumbers) || actualNumbers.length !== 6) {
    throw new Error("Actual draw must contain exactly 6 numbers.");
  }

  if (new Set(actualNumbers).size !== actualNumbers.length) {
    throw new Error("Actual draw cannot contain duplicate numbers.");
  }

  const actualSet = new Set(actualNumbers);

  const evaluated = recommendations.map((item) => {
    const combination = item.combination;

    if (!Array.isArray(combination) || combination.length !== 6) {
      throw new Error("Each recommendation must contain 6 numbers.");
    }

    const matches = combination.filter((number) => actualSet.has(number));

    return {
      ranking: item.ranking,
      combination,
      score: item.score,
      matchedNumbers: matches.sort((a, b) => a - b),
      matchCount: matches.length,
    };
  });

  const bestMatchCount = Math.max(...evaluated.map((item) => item.matchCount));

  const bestCombinations = evaluated.filter(
    (item) => item.matchCount === bestMatchCount,
  );

  const topN = [1, 5, 10, 20];

  const bestMatchesByTopN = {};

  for (const count of topN) {
    const topRecommendations = evaluated.slice(0, count);

    bestMatchesByTopN[`top${count}`] = topRecommendations.length
      ? Math.max(...topRecommendations.map((item) => item.matchCount))
      : null;
  }

  return {
    actualNumbers: [...actualNumbers].sort((a, b) => a - b),
    recommendationCount: evaluated.length,
    topRankedMatches: evaluated[0].matchCount,
    bestMatchCount,
    bestCombinations,
    bestMatchesByTopN,
    evaluated,
  };
}

function summarizeBacktests(evaluations) {
  if (!Array.isArray(evaluations) || evaluations.length === 0) {
    throw new Error("Backtest evaluations are required.");
  }

  const totalDraws = evaluations.length;

  const topRankedMatches = evaluations.map((item) => item.topRankedMatches);

  const topNKeys = ["top1", "top5", "top10", "top20"];

  const bestMatches = {};

  for (const key of topNKeys) {
    const values = evaluations
      .map((item) => item.bestMatchesByTopN[key])
      .filter((value) => value !== null && value !== undefined);

    bestMatches[key] = {
      average: values.length
        ? Number(
            (
              values.reduce((total, value) => total + value, 0) / values.length
            ).toFixed(2),
          )
        : 0,
      maximum: values.length ? Math.max(...values) : 0,
    };
  }

  const matchDistribution = {};

  for (let matches = 0; matches <= 6; matches++) {
    matchDistribution[`${matches}Matches`] = 0;
  }

  for (const evaluation of evaluations) {
    for (const recommendation of evaluation.evaluated) {
      matchDistribution[`${recommendation.matchCount}Matches`]++;
    }
  }

  return {
    totalDraws,
    averageTopRankedMatches: Number(
      (
        topRankedMatches.reduce((total, value) => total + value, 0) / totalDraws
      ).toFixed(2),
    ),
    bestMatches,
    matchDistribution,
    totalRecommendationsEvaluated: evaluations.reduce(
      (total, item) => total + item.recommendationCount,
      0,
    ),
  };
}

module.exports = {
  evaluateRecommendations,
  summarizeBacktests,
};
