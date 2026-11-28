require("dotenv").config();

const { GAMES } = require("../config/games.config");

const { getAllResults } = require("../services/results.service");

const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

const {
  scoreCombinations,
} = require("../analytics/prediction/combination.scorer");

async function test() {
  try {
    const gameKey = "ULTRA_6_58";
    const game = GAMES[gameKey];

    console.log("\nLOADING HISTORICAL RESULTS...");
    console.log("============================");

    const results = await getAllResults();

    const draws = results.draws
      .filter((draw) => draw.game === gameKey)
      .sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);

        if (dateComparison !== 0) return dateComparison;

        return (b.time || "").localeCompare(a.time || "");
      });

    console.log("Game:", game.name);
    console.log("Historical draws:", draws.length);

    console.log("\nGENERATING CANDIDATES...");
    console.log("=======================");

    const combinations = generateCombinations({
      minNumber: game.minNumber,
      maxNumber: game.maxNumber,
      pickCount: game.pickCount,
      count: 1000,
    });

    console.log("Generated:", combinations.length);

    console.log("\nSCORING COMBINATIONS...");
    console.log("=======================");

    const ranked = scoreCombinations(combinations, draws, game, {
      recentDrawCount: 20,
    });

    console.log("Scored:", ranked.length);

    console.log("\nTOP 20 CANDIDATES");
    console.log("=================");

    console.table(
      ranked.slice(0, 20).map((item) => ({
        rank: item.ranking,
        combination: item.combination.join(" - "),
        score: item.score,
        frequency: item.breakdown.frequency,
        recentFrequency: item.breakdown.recentFrequency,
        parity: item.breakdown.parity,
        range: item.breakdown.range,
        sum: item.breakdown.sum,
      })),
    );

    console.log("\nVALIDATION");
    console.log("==========");

    const validScores = ranked.every(
      (item) => item.score >= 0 && item.score <= 100,
    );

    const validRankings = ranked.every(
      (item, index) => item.ranking === index + 1,
    );

    const validOrdering = ranked.every(
      (item, index) => index === 0 || ranked[index - 1].score >= item.score,
    );

    console.log("All scores valid:", validScores);
    console.log("All rankings valid:", validRankings);
    console.log("Correct score ordering:", validOrdering);

    console.log("\nSCORING TEST COMPLETED.");
  } catch (error) {
    console.error("\nSCORING TEST FAILED:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

test();
