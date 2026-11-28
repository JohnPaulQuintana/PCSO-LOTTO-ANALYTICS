const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

const {
  evaluateRandomBaseline,
} = require("../analytics/prediction/random.baseline");

function test() {
  console.log("\nSEEDED RANDOM BASELINE TEST");
  console.log("===========================");

  const candidates = generateCombinations({
    minNumber: 1,
    maxNumber: 58,
    pickCount: 6,
    count: 1000,
    seed: 12345,
  });

  const actualNumbers = [5, 12, 23, 34, 45, 58];

  const options = {
    candidates,
    actualNumbers,
    recommendationCount: 20,
    trials: 100,
    seed: 98765,
  };

  const first = evaluateRandomBaseline(options);
  const second = evaluateRandomBaseline(options);

  const sameResults = JSON.stringify(first) === JSON.stringify(second);

  console.log("Trials:", first.trials);
  console.log("Average best matches:", first.averageBestMatches);
  console.log("Top ranked matches:", first.topRankedMatches);
  console.log("Standard deviation:", first.standardDeviation);
  console.log("Standard error:", first.standardError);
  console.log("95% confidence interval:", first.confidenceInterval95);
  console.log("Best match distribution:", first.bestMatchDistribution);
  console.log("Same seed:", sameResults);

  if (!sameResults) {
    throw new Error("Random baseline is not reproducible.");
  }

  if (first.trials !== 100 || first.recommendationCount !== 20) {
    throw new Error("Invalid random baseline configuration.");
  }

  if (
    typeof first.standardDeviation !== "number" ||
    typeof first.standardError !== "number"
  ) {
    throw new Error("Random baseline statistics are missing.");
  }

  if (
    typeof first.confidenceInterval95.lower !== "number" ||
    typeof first.confidenceInterval95.upper !== "number"
  ) {
    throw new Error("Confidence interval is invalid.");
  }

  const distributionTotal = Object.values(first.bestMatchDistribution).reduce(
    (total, value) => total + value,
    0,
  );

  if (distributionTotal !== first.trials) {
    throw new Error("Best match distribution count is incorrect.");
  }

  console.log("\nRANDOM BASELINE TEST PASSED.");
}

test();
