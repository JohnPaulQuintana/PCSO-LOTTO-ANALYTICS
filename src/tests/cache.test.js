
require("dotenv").config();

const {
  getCachedResults,
  setCachedResults,
  clearCachedResults,
  getCacheInfo,
} = require("../cache/results.cache");

function test() {
  console.log("\nCACHE MODULE TEST\n");

  console.log("1. Initial cache:");
  console.log(getCachedResults());

  const sampleData = {
    source: "LOTTO_TAYO",
    summary: {
      games: 9,
      totalImported: 3276,
    },
  };

  console.log("\n2. Saving sample data...");
  setCachedResults(sampleData);

  console.log("\n3. Reading cached data:");
  console.log(getCachedResults());

  console.log("\n4. Cache information:");
  console.log(getCacheInfo());

  console.log("\n5. Clearing cache...");
  clearCachedResults();

  console.log("\n6. Cache after clearing:");
  console.log(getCachedResults());

  console.log("\nCACHE TEST COMPLETED");
}

test();
