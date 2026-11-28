const DEFAULT_WEIGHTS = {
  frequency: 25,
  recentFrequency: 25,
  parity: 15,
  range: 15,
  sum: 20,
};

function round(value) {
  return Number(value.toFixed(2));
}

function validateCombination(combination, game) {
  if (!Array.isArray(combination) || combination.length !== game.pickCount) {
    throw new Error(`Each combination must contain ${game.pickCount} numbers.`);
  }

  if (new Set(combination).size !== combination.length) {
    throw new Error("Combination cannot contain duplicate numbers.");
  }

  for (const number of combination) {
    if (
      !Number.isInteger(number) ||
      number < game.minNumber ||
      number > game.maxNumber
    ) {
      throw new Error(
        `Invalid number ${number}. Allowed range: ${game.minNumber}-${game.maxNumber}.`,
      );
    }
  }
}

function calculateFrequencyScores(draws, game, recentDrawCount) {
  const historicalFrequency = new Map();
  const recentFrequency = new Map();

  for (let number = game.minNumber; number <= game.maxNumber; number++) {
    historicalFrequency.set(number, 0);
    recentFrequency.set(number, 0);
  }

  for (const draw of draws) {
    for (const number of draw.numbers) {
      if (historicalFrequency.has(number)) {
        historicalFrequency.set(number, historicalFrequency.get(number) + 1);
      }
    }
  }

  const recentDraws = draws.slice(0, recentDrawCount);

  for (const draw of recentDraws) {
    for (const number of draw.numbers) {
      if (recentFrequency.has(number)) {
        recentFrequency.set(number, recentFrequency.get(number) + 1);
      }
    }
  }

  return {
    historicalFrequency,
    recentFrequency,
    maxHistoricalFrequency: Math.max(...historicalFrequency.values()),
    maxRecentFrequency: Math.max(...recentFrequency.values()),
  };
}

function calculateRangeBoundaries(game) {
  const totalRange = game.maxNumber - game.minNumber + 1;
  const baseSize = Math.floor(totalRange / 3);

  return {
    low: {
      min: game.minNumber,
      max: game.minNumber + baseSize - 1,
    },
    middle: {
      min: game.minNumber + baseSize,
      max: game.minNumber + baseSize * 2 - 1,
    },
    high: {
      min: game.minNumber + baseSize * 2,
      max: game.maxNumber,
    },
  };
}

function calculateHistoricalSumStats(draws, game) {
  const sums = draws.map((draw) =>
    draw.numbers.reduce((total, number) => total + number, 0),
  );

  const average = sums.reduce((total, sum) => total + sum, 0) / sums.length;

  const theoreticalMinimum =
    (game.pickCount * (2 * game.minNumber + game.pickCount - 1)) / 2;

  const theoreticalMaximum =
    (game.pickCount * (2 * game.maxNumber - game.pickCount + 1)) / 2;

  return {
    average,
    theoreticalMinimum,
    theoreticalMaximum,
    maximumDeviation: Math.max(
      average - theoreticalMinimum,
      theoreticalMaximum - average,
    ),
  };
}

function calculateCombinationMetrics(
  combination,
  game,
  frequencyData,
  rangeBoundaries,
  sumStats,
) {
  const historicalScores = combination.map((number) => {
    const count = frequencyData.historicalFrequency.get(number);

    return frequencyData.maxHistoricalFrequency
      ? (count / frequencyData.maxHistoricalFrequency) * 100
      : 0;
  });

  const recentScores = combination.map((number) => {
    const count = frequencyData.recentFrequency.get(number);

    return frequencyData.maxRecentFrequency
      ? (count / frequencyData.maxRecentFrequency) * 100
      : 0;
  });

  const frequencyScore =
    historicalScores.reduce((total, score) => total + score, 0) /
    combination.length;

  const recentFrequencyScore =
    recentScores.reduce((total, score) => total + score, 0) /
    combination.length;

  const oddCount = combination.filter((number) => number % 2 !== 0).length;

  const evenCount = combination.length - oddCount;

  const parityScore =
    (1 - Math.abs(oddCount - evenCount) / combination.length) * 100;

  const lowCount = combination.filter(
    (number) =>
      number >= rangeBoundaries.low.min && number <= rangeBoundaries.low.max,
  ).length;

  const middleCount = combination.filter(
    (number) =>
      number >= rangeBoundaries.middle.min &&
      number <= rangeBoundaries.middle.max,
  ).length;

  const highCount = combination.filter(
    (number) =>
      number >= rangeBoundaries.high.min && number <= rangeBoundaries.high.max,
  ).length;

  const idealRangeCount = combination.length / 3;

  const rangeDeviation =
    Math.abs(lowCount - idealRangeCount) +
    Math.abs(middleCount - idealRangeCount) +
    Math.abs(highCount - idealRangeCount);

  const maximumRangeDeviation = (combination.length * 4) / 3;

  const rangeScore = (1 - rangeDeviation / maximumRangeDeviation) * 100;

  const combinationSum = combination.reduce(
    (total, number) => total + number,
    0,
  );

  const sumScore = sumStats.maximumDeviation
    ? Math.max(
        0,
        100 -
          (Math.abs(combinationSum - sumStats.average) /
            sumStats.maximumDeviation) *
            100,
      )
    : 100;

  return {
    frequency: round(frequencyScore),
    recentFrequency: round(recentFrequencyScore),
    parity: round(parityScore),
    range: round(rangeScore),
    sum: round(sumScore),
  };
}

function scoreCombinations(combinations, draws, game, options = {}) {
  if (!Array.isArray(combinations) || combinations.length === 0) {
    throw new Error("At least one combination is required.");
  }

  if (!Array.isArray(draws) || draws.length === 0) {
    throw new Error("Historical draws are required for scoring.");
  }

  if (
    game.type !== "combination" ||
    !game.pickCount ||
    !game.minNumber ||
    !game.maxNumber
  ) {
    throw new Error("Unsupported game configuration.");
  }

  const weights = {
    ...DEFAULT_WEIGHTS,
    ...options.weights,
  };

  const factors = Object.keys(DEFAULT_WEIGHTS);

  if (
    Object.keys(weights).some((factor) => !factors.includes(factor)) ||
    Object.values(weights).some(
      (weight) => !Number.isFinite(weight) || weight < 0,
    )
  ) {
    throw new Error("Invalid scoring weights.");
  }

  const weightTotal = Object.values(weights).reduce(
    (total, weight) => total + weight,
    0,
  );

  if (weightTotal <= 0) {
    throw new Error(
      "Scoring weights must be non-negative and have a positive total.",
    );
  }

  const recentDrawCount = options.recentDrawCount ?? 20;

  if (!Number.isInteger(recentDrawCount) || recentDrawCount < 1) {
    throw new Error("Recent draw count must be a positive integer.");
  }

  for (const draw of draws) {
    if (
      !Array.isArray(draw.numbers) ||
      draw.numbers.length !== game.pickCount
    ) {
      throw new Error("Invalid historical draw data.");
    }
  }

  const frequencyData = calculateFrequencyScores(draws, game, recentDrawCount);

  const rangeBoundaries = calculateRangeBoundaries(game);
  const sumStats = calculateHistoricalSumStats(draws, game);

  const scoredCombinations = combinations.map((combination) => {
    validateCombination(combination, game);

    const metrics = calculateCombinationMetrics(
      combination,
      game,
      frequencyData,
      rangeBoundaries,
      sumStats,
    );

    const breakdown = {};
    let totalScore = 0;

    for (const [factor, weight] of Object.entries(weights)) {
      const contribution = (metrics[factor] * weight) / weightTotal;

      breakdown[factor] = round(contribution);
      totalScore += contribution;
    }

    return {
      combination: [...combination].sort((a, b) => a - b),
      score: round(totalScore),
      breakdown,
    };
  });

  scoredCombinations.sort(
    (a, b) =>
      b.score - a.score ||
      a.combination.join(",").localeCompare(b.combination.join(",")),
  );

  return scoredCombinations.map((item, index) => ({
    ...item,
    ranking: index + 1,
  }));
}

module.exports = {
  scoreCombinations,
  DEFAULT_WEIGHTS,
};
