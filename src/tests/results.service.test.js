require("dotenv").config();

const {
  getAllResults,
  getResultsByGame,
} = require("../services/results.service");

async function test() {
  try {
    console.log("\nRESULTS SERVICE TEST\n");

    console.log("1. Fetching all results...");
    const allResults = await getAllResults();

    console.log("Summary:");
    console.table(allResults.summary);

    console.log("\n2. Fetching Ultra Lotto 6/58...");
    const ultraResults = await getResultsByGame("ULTRA_6_58");

    console.log("Game:");
    console.log(ultraResults.game);

    console.log("Total draws:", ultraResults.summary.totalDraws);

    console.log("\n3. Fetching 2D Lotto using slug...");
    const twoDResults = await getResultsByGame("2d");

    console.log("Game:");
    console.log(twoDResults.game);

    console.log("Total draws:", twoDResults.summary.totalDraws);

    console.log("\n4. Testing invalid game...");
    const invalidResults = await getResultsByGame("INVALID_GAME");

    console.log("Invalid game result:", invalidResults);

    console.log("\nRESULTS SERVICE TEST COMPLETED");
  } catch (error) {
    console.error("Test failed:", error);
  }
}

test();
