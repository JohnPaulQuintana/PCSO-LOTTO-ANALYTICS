
require("dotenv").config();

const { getPredictionsByGame } = require("../services/prediction.service");

const GAMES_TO_TEST = ["6-58", "6-55", "6-49", "6-45", "6-42"];

async function test() {
  try {
    console.log("\nPREDICTION SERVICE TEST");
    console.log("=======================");

    for (const slug of GAMES_TO_TEST) {
      console.log(`\nTesting game: ${slug}`);
      console.log("-----------------------");

      const result = await getPredictionsByGame(slug, {
        candidateCount: 1000,
        resultCount: 5,
        recentDrawCount: 20,
      });

      console.log("Game:", result.game.name);
      console.log("Game slug:", result.game.slug);
      console.log("Historical draws:", result.historicalDraws);
      console.log("Candidates generated:", result.generatedCandidates);

      console.table(
        result.recommendations.map((item) => ({
          ranking: item.ranking,
          combination: item.combination.join(" - "),
          score: item.score,
        })),
      );

      const validRecommendations = result.recommendations.every((item) => {
        return (
          item.combination.length === 6 &&
          new Set(item.combination).size === 6 &&
          item.combination.every(
            (number) =>
              number >= result.game.minNumber &&
              number <= result.game.maxNumber,
          ) &&
          item.score >= 0 &&
          item.score <= 100
        );
      });

      if (!validRecommendations) {
        throw new Error(`Invalid recommendations for ${slug}.`);
      }

      const validBreakdown = result.recommendations.every((item) => {
        const factors = [
          "frequency",
          "recentFrequency",
          "parity",
          "range",
          "sum",
        ];

        return (
          item.breakdown &&
          factors.every(
            (factor) =>
              Number.isFinite(item.breakdown[factor]) &&
              item.breakdown[factor] >= 0,
          )
        );
      });

      if (!validBreakdown) {
        throw new Error(`Invalid score breakdown for ${slug}.`);
      }

      const validAnalysis = result.recommendations.every((item) => {
        const analysis = item.analysis;

        return (
          analysis &&
          analysis.historicalFrequency.numbers.length === 6 &&
          analysis.recentFrequency.numbers.length === 6 &&
          analysis.parity.odd + analysis.parity.even === 6 &&
          analysis.range.distribution.low +
            analysis.range.distribution.middle +
            analysis.range.distribution.high ===
            6 &&
          Number.isFinite(analysis.sum.combinationSum) &&
          Number.isFinite(analysis.sum.historicalAverage)
        );
      });

      if (!validAnalysis) {
        throw new Error(`Invalid recommendation analysis for ${slug}.`);
      }

      const topRecommendation = result.recommendations[0];

      console.log("\nTop Recommendation Explanation:");
      console.log(
        "Combination:",
        topRecommendation.combination.join(" - "),
      );

      console.log(
        "Historical Frequency:",
        topRecommendation.analysis.historicalFrequency,
      );

      console.log(
        "Recent Frequency:",
        topRecommendation.analysis.recentFrequency,
      );

      console.log(
        "Parity:",
        topRecommendation.analysis.parity,
      );

      console.log(
        "Range:",
        topRecommendation.analysis.range,
      );

      console.log(
        "Sum:",
        topRecommendation.analysis.sum,
      );

      console.log("\nValidation:");
      console.log("Valid combinations:", validRecommendations);
      console.log("Valid breakdown:", validBreakdown);
      console.log("Valid analysis:", validAnalysis);
    }

    console.log("\nALL PREDICTION TESTS PASSED.");
  } catch (error) {
    console.error("\nPREDICTION TEST FAILED:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

test();
