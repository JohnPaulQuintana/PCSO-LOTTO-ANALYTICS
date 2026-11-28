require("dotenv").config();

const { runBacktest } = require("../services/backtest.service");

async function test() {
  try {
    const experiments = 5;
    const baseSeed = 12345;
    const experimentResults = [];

    console.log("\nRUNNING FIVE SEEDED ABLATION BACKTESTS...\n");

    for (let i = 1; i <= experiments; i++) {
      const seed = baseSeed + (i - 1) * 10000;

      console.log(`\nEXPERIMENT ${i}/${experiments}`);
      console.log("Seed:", seed);

      const result = await runBacktest("6-58", {
        candidateCount: 5000,
        resultCount: 20,
        testDrawCount: 120,
        recentDrawCount: 20,
        randomTrials: 100,
        seed,
      });

      if (!result) {
        throw new Error("Game not found.");
      }

      experimentResults.push(result);

      console.log("\nSTRATEGY RESULTS");

      console.table(
        result.comparison.map((item) => ({
          strategy: item.strategy,
          averageBestMatches: item.averageBestMatches,
          differenceFromRandom: item.differenceFromRandom,
        })),
      );

      console.log("\nBLOCK LENGTH SENSITIVITY ANALYSIS");

      console.table(
        Object.entries(result.pairedComparisons).flatMap(
          ([strategy, statistics]) =>
            Object.entries(statistics.blockLengthSensitivity).map(
              ([block, values]) => ({
                strategy,
                blockLength: block,
                meanDifference: statistics.meanDifference,
                bootstrapSE: values.standardError,
                confidenceLower: values.confidenceInterval95.lower,
                confidenceUpper: values.confidenceInterval95.upper,
                interpretation: values.interpretation,
              }),
            ),
        ),
      );
    }

    const strategyNames = Object.keys(experimentResults[0].strategies);

    const overallSummary = {};

    for (const strategyName of strategyNames) {
      const values = experimentResults.map(
        (result) => result.strategies[strategyName].averageBestMatches,
      );

      overallSummary[strategyName] = {
        average: Number(
          (
            values.reduce((total, value) => total + value, 0) / values.length
          ).toFixed(3),
        ),
        minimum: Math.min(...values),
        maximum: Math.max(...values),
      };
    }

    const randomValues = experimentResults.map(
      (result) => result.randomBaseline.averageBestMatches,
    );

    overallSummary.randomBaseline = {
      average: Number(
        (
          randomValues.reduce((total, value) => total + value, 0) /
          randomValues.length
        ).toFixed(3),
      ),
      minimum: Math.min(...randomValues),
      maximum: Math.max(...randomValues),
    };

    console.log("\nOVERALL SEEDED ABLATION RESULTS");
    console.log("===============================");

    console.table(
      Object.entries(overallSummary).map(([strategy, values]) => ({
        strategy,
        average: values.average,
        minimum: values.minimum,
        maximum: values.maximum,
      })),
    );

    console.log("\nSEED CONFIGURATION");

    console.table(
      experimentResults.map((result, index) => ({
        experiment: index + 1,
        seed: result.configuration.seed,
        testedDraws: result.testedDraws,
      })),
    );

    console.log("\nSEEDED ABLATION BACKTEST COMPLETED.");
  } catch (error) {
    console.error("\nBACKTEST FAILED:");
    console.error(error.message);
    console.error(error.stack);
  }
}

test();
