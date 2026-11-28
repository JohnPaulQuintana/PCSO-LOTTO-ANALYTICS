const { createSeededRandom } = require("../utils/random");

function test() {
  const randomA = createSeededRandom(12345);
  const randomB = createSeededRandom(12345);
  const randomC = createSeededRandom(54321);

  const sequenceA = Array.from({ length: 5 }, () => randomA());

  const sequenceB = Array.from({ length: 5 }, () => randomB());

  const sequenceC = Array.from({ length: 5 }, () => randomC());

  console.log("\nSEEDED RANDOM TEST");
  console.log("==================");

  console.log("Seed 12345:", sequenceA);
  console.log(
    "Same seed:",
    JSON.stringify(sequenceA) === JSON.stringify(sequenceB),
  );
  console.log(
    "Different seed:",
    JSON.stringify(sequenceA) !== JSON.stringify(sequenceC),
  );

  if (JSON.stringify(sequenceA) !== JSON.stringify(sequenceB)) {
    throw new Error("Same seed produced different sequences.");
  }

  if (JSON.stringify(sequenceA) === JSON.stringify(sequenceC)) {
    throw new Error("Different seeds produced identical sequences.");
  }

  console.log("\nSEEDED RANDOM TEST PASSED.");
}

test();
