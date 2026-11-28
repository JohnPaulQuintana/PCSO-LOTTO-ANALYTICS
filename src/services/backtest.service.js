const { GAMES } = require("../config/games.config");
const { getAllResults } = require("./results.service");

const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

const {
  scoreCombinations,
  DEFAULT_WEIGHTS,
} = require("../analytics/prediction/combination.scorer");

const {
  evaluateRecommendations,
} = require("../analytics/prediction/backtest.calculator");

const {
  evaluateRandomBaseline,
} = require("../analytics/prediction/random.baseline");

const {
  movingBlockBootstrap,
} = require("../analytics/prediction/moving-block-bootstrap");

const STRATEGIES = {
  fullModel: { ...DEFAULT_WEIGHTS },

  frequencyOnly: {
    frequency: 100,
    recentFrequency: 0,
    parity: 0,
    range: 0,
    sum: 0,
  },

  recentFrequencyOnly: {
    frequency: 0,
    recentFrequency: 100,
    parity: 0,
    range: 0,
    sum: 0,
  },

  parityOnly: {
    frequency: 0,
    recentFrequency: 0,
    parity: 100,
    range: 0,
    sum: 0,
  },

  rangeOnly: {
    frequency: 0,
    recentFrequency: 0,
    parity: 0,
    range: 100,
    sum: 0,
  },

  sumOnly: {
    frequency: 0,
    recentFrequency: 0,
    parity: 0,
    range: 0,
    sum: 100,
  },
};

function createMatchDistribution() {
  return {
    "0Matches": 0,
    "1Matches": 0,
    "2Matches": 0,
    "3Matches": 0,
    "4Matches": 0,
    "5Matches": 0,
    "6Matches": 0,
  };
}

function summarizeStrategy(evaluations) {
  const totalDraws = evaluations.length;
  const matchDistribution = createMatchDistribution();

  for (const evaluation of evaluations) {
    for (const recommendation of evaluation.evaluated) {
      matchDistribution[`${recommendation.matchCount}Matches`]++;
    }
  }

  return {
    totalDraws,

    averageTopRankedMatches: Number(
      (
        evaluations.reduce((total, item) => total + item.topRankedMatches, 0) /
        totalDraws
      ).toFixed(4),
    ),

    averageBestMatches: Number(
      (
        evaluations.reduce((total, item) => total + item.bestMatchCount, 0) /
        totalDraws
      ).toFixed(4),
    ),

    maximumBestMatches: Math.max(
      ...evaluations.map((item) => item.bestMatchCount),
    ),

    matchDistribution,
  };
}

function summarizeRandomBaseline(evaluations) {
  const totalDraws = evaluations.length;

  const topRankedMatches = {
    top1: 0,
    top5: 0,
    top10: 0,
    top20: 0,
  };

  const matchDistribution = createMatchDistribution();

  let averageBestMatches = 0;
  let maximumBestMatchCount = 0;

  for (const evaluation of evaluations) {
    averageBestMatches += evaluation.averageBestMatches;

    maximumBestMatchCount = Math.max(
      maximumBestMatchCount,
      evaluation.maximumBestMatchCount,
    );

    for (const key of Object.keys(topRankedMatches)) {
      topRankedMatches[key] += evaluation.topRankedMatches[key];
    }

    for (const [key, value] of Object.entries(evaluation.matchDistribution)) {
      matchDistribution[key] += value / evaluation.trials;
    }
  }

  for (const key of Object.keys(topRankedMatches)) {
    topRankedMatches[key] = Number(
      (topRankedMatches[key] / totalDraws).toFixed(4),
    );
  }

  for (const key of Object.keys(matchDistribution)) {
    matchDistribution[key] = Number(
      (matchDistribution[key] / totalDraws).toFixed(2),
    );
  }

  return {
    totalDraws,

    trialsPerDraw: evaluations[0].trials,

    averageTopRankedMatches: topRankedMatches.top20,

    averageBestMatches: Number((averageBestMatches / totalDraws).toFixed(4)),

    maximumBestMatches: maximumBestMatchCount,

    topRankedMatches,

    matchDistribution,
  };
}

function summarizePairedComparisons(
  strategyEvaluations,
  randomEvaluations,
  { blockLength = 5, bootstrapSamples = 5000, seed = 12345 } = {},
) {
  const comparisons = {};
  const blockLengths = [...new Set([3, 5, 10, blockLength])];

  for (const [strategyName, evaluations] of Object.entries(
    strategyEvaluations,
  )) {
    if (evaluations.length !== randomEvaluations.length) {
      throw new Error("Paired evaluation counts do not match.");
    }

    if (evaluations.length < 2) {
      throw new Error("At least two paired observations are required.");
    }

    const differences = evaluations.map((evaluation, index) => {
      const randomEvaluation = randomEvaluations[index];

      if (typeof randomEvaluation.averageBestMatches !== "number") {
        throw new Error("Random baseline comparison data is missing.");
      }

      return evaluation.bestMatchCount - randomEvaluation.averageBestMatches;
    });

    const sensitivity = {};

    for (const length of blockLengths) {
      if (length > differences.length) continue;

      const result = movingBlockBootstrap({
        differences,
        blockLength: length,
        bootstrapSamples,
        seed,
      });

      sensitivity[`block${length}`] = {
        standardError: result.bootstrapStandardError,
        confidenceInterval95: result.confidenceInterval95,
        interpretation: result.interpretation,
      };
    }

    const primary = sensitivity[`block${blockLength}`];

    if (!primary) {
      throw new Error("Primary block length is invalid.");
    }

    comparisons[strategyName] = {
      pairedDraws: differences.length,
      meanDifference: Number(
        (
          differences.reduce((total, value) => total + value, 0) /
          differences.length
        ).toFixed(4),
      ),
      bootstrapStandardError: primary.standardError,
      confidenceInterval95: primary.confidenceInterval95,
      interpretation: primary.interpretation,
      bootstrap: {
        blockLength,
        samples: bootstrapSamples,
        seed,
      },
      blockLengthSensitivity: sensitivity,
    };
  }

  return comparisons;
}

async function runBacktest(gameIdentifier, options = {}) {
  const gameEntry = Object.entries(GAMES).find(
    ([gameKey, game]) =>
      gameKey === gameIdentifier || game.slug === gameIdentifier,
  );

  if (!gameEntry) return null;

  const [gameKey, game] = gameEntry;

  if (
    game.type !== "combination" ||
    game.pickCount !== 6 ||
    !game.minNumber ||
    !game.maxNumber
  ) {
    const error = new Error(`Backtesting is not supported for ${game.name}.`);

    error.statusCode = 400;
    throw error;
  }

  const candidateCount = options.candidateCount ?? 1000;
  const resultCount = options.resultCount ?? 20;
  const testDrawCount = options.testDrawCount ?? 30;
  const recentDrawCount = options.recentDrawCount ?? 20;
  const randomTrials = options.randomTrials ?? 100;
  const seed = options.seed;

  if (seed !== undefined && !Number.isInteger(seed)) {
    throw new Error("Seed must be an integer.");
  }

  if (
    !Number.isInteger(candidateCount) ||
    candidateCount < 1 ||
    candidateCount > 100000
  ) {
    throw new Error("Invalid candidate count.");
  }

  if (
    !Number.isInteger(resultCount) ||
    resultCount < 1 ||
    resultCount > candidateCount
  ) {
    throw new Error("Invalid recommendation count.");
  }

  if (
    !Number.isInteger(testDrawCount) ||
    testDrawCount < 1 ||
    testDrawCount > 120
  ) {
    throw new Error("Test draw count must be between 1 and 120.");
  }

  if (!Number.isInteger(recentDrawCount) || recentDrawCount < 1) {
    throw new Error("Recent draw count must be positive.");
  }

  if (
    !Number.isInteger(randomTrials) ||
    randomTrials < 1 ||
    randomTrials > 10000
  ) {
    throw new Error("Random trials must be between 1 and 10000.");
  }

  const results = await getAllResults();

  const draws = results.draws
    .filter((draw) => draw.game === gameKey)
    .sort((a, b) => {
      const dateComparison = a.date.localeCompare(b.date);

      if (dateComparison !== 0) return dateComparison;

      return (a.time || "").localeCompare(b.time || "");
    });

  const minimumTrainingDraws = Math.max(30, recentDrawCount);

  if (draws.length <= minimumTrainingDraws) {
    throw new Error(
      `At least ${minimumTrainingDraws + 1} historical draws are required.`,
    );
  }

  const firstTestIndex = Math.max(
    minimumTrainingDraws,
    draws.length - testDrawCount,
  );

  const strategyEvaluations = Object.fromEntries(
    Object.keys(STRATEGIES).map((name) => [name, []]),
  );

  const randomEvaluations = [];

  for (
    let targetIndex = firstTestIndex;
    targetIndex < draws.length;
    targetIndex++
  ) {
    const actualDraw = draws[targetIndex];

    // Only use draws that occurred before the target draw.
    const trainingDraws = draws.slice(0, targetIndex).reverse();

    // Derive a deterministic seed for this historical draw.
    const drawSeed =
      seed === undefined ? undefined : (seed + targetIndex) >>> 0;

    // Generate one candidate pool shared by every strategy.
    const combinations = generateCombinations({
      minNumber: game.minNumber,
      maxNumber: game.maxNumber,
      pickCount: game.pickCount,
      count: candidateCount,
      seed: drawSeed,
    });

    for (const [strategyName, weights] of Object.entries(STRATEGIES)) {
      const ranked = scoreCombinations(combinations, trainingDraws, game, {
        recentDrawCount,
        weights,
      });

      const recommendations = ranked.slice(0, resultCount);

      const evaluation = evaluateRecommendations(
        recommendations,
        actualDraw.numbers,
      );

      strategyEvaluations[strategyName].push({
        date: actualDraw.date,
        trainingDraws: trainingDraws.length,
        ...evaluation,
      });
    }

    // Use a separate deterministic seed for the random baseline.
    const randomSeed =
      drawSeed === undefined ? undefined : (drawSeed + 1) >>> 0;

    const randomEvaluation = evaluateRandomBaseline({
      candidates: combinations,
      actualNumbers: actualDraw.numbers,
      recommendationCount: resultCount,
      trials: randomTrials,
      seed: randomSeed,
    });

    randomEvaluations.push({
      date: actualDraw.date,
      ...randomEvaluation,
    });
  }

  const strategySummaries = {};

  for (const [name, evaluations] of Object.entries(strategyEvaluations)) {
    strategySummaries[name] = summarizeStrategy(evaluations);
  }

  const randomBaseline = summarizeRandomBaseline(randomEvaluations);

  const comparison = [
    ...Object.entries(strategySummaries).map(([name, summary]) => ({
      strategy: name,
      averageBestMatches: summary.averageBestMatches,

      differenceFromRandom: Number(
        (
          summary.averageBestMatches - randomBaseline.averageBestMatches
        ).toFixed(4),
      ),
    })),

    {
      strategy: "randomBaseline",
      averageBestMatches: randomBaseline.averageBestMatches,
      differenceFromRandom: 0,
    },
  ];

  return {
    game: {
      key: gameKey,
      name: game.name,
      slug: game.slug,
    },

    source: results.source,
    fetchedAt: results.fetchedAt,

    configuration: {
      candidateCount,
      resultCount,
      recentDrawCount,
      requestedTestDraws: testDrawCount,
      randomTrials,
      seed: seed ?? null,
    },

    testedDraws: randomEvaluations.length,

    strategies: strategySummaries,

    randomBaseline,
    pairedComparisons: summarizePairedComparisons(
      strategyEvaluations,
      randomEvaluations,
      {
        blockLength: 5,
        bootstrapSamples: 5000,
        seed: seed ?? 12345,
      },
    ),

    comparison,

    evaluations: strategyEvaluations,
  };
}

module.exports = {
  runBacktest,
};
