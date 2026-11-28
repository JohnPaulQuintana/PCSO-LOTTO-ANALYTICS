require("dotenv").config();
const { getFrequencyByGame } = require("../services/frequency.service");

async function runTest() {
  console.log("Testing frequency service...\n");

  const result = await getFrequencyByGame("6-58");

  if (!result) {
    throw new Error("Game was not found.");
  }

  console.log("Game:", result.game.name);
  console.log("Total draws:", result.totalDraws);
  console.log("Total possible numbers:", result.totalNumbers);

  console.log("\nTop 10 most frequent numbers:");
  console.table(result.frequency.slice(0, 10));

  console.log("\nMost frequent:");
  console.table(result.mostFrequent);

  console.log("\nLeast frequent:");
  console.table(result.leastFrequent);

  console.log("\nNever drawn:");
  console.table(result.neverDrawn);

  console.log("\nFrequency service test completed.");
}

runTest().catch((error) => {
  console.error("Frequency service test failed:", error.message);
  process.exitCode = 1;
});
