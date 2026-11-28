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

      const valid = result.recommendations.every((item) => {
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

      console.log("Valid recommendations:", valid);

      if (!valid) {
        throw new Error(`Validation failed for ${slug}.`);
      }
    }

    console.log("\nALL PREDICTION TESTS PASSED.");
  } catch (error) {
    console.error("\nPREDICTION TEST FAILED:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

test();
