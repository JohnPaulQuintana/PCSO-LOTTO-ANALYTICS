const {
  generateCombinations,
} = require("../analytics/prediction/combination.generator");

function test() {
  console.log("\nSEEDED COMBINATION GENERATOR TEST");
  console.log("=================================");

  const options = {
    minNumber: 1,
    maxNumber: 58,
    pickCount: 6,
    count: 1000,
    seed: 12345,
  };

  const first = generateCombinations(options);
  const second = generateCombinations(options);

  const third = generateCombinations({
    ...options,
    seed: 54321,
  });

  const firstKeys = first.map((item) => item.join("-"));
  const secondKeys = second.map((item) => item.join("-"));
  const thirdKeys = third.map((item) => item.join("-"));

  const sameSeed = JSON.stringify(firstKeys) === JSON.stringify(secondKeys);

  const differentSeed = JSON.stringify(firstKeys) !== JSON.stringify(thirdKeys);

  const allUnique = new Set(firstKeys).size === first.length;

  const allValid = first.every(
    (combination) =>
      combination.length === 6 &&
      combination.every(
        (number) => Number.isInteger(number) && number >= 1 && number <= 58,
      ),
  );

  console.log("Generated:", first.length);
  console.log("Same seed:", sameSeed);
  console.log("Different seed:", differentSeed);
  console.log("All unique:", allUnique);
  console.log("All valid:", allValid);
  console.log("Sample:", first.slice(0, 5));

  if (
    first.length !== 1000 ||
    !sameSeed ||
    !differentSeed ||
    !allUnique ||
    !allValid
  ) {
    throw new Error("Combination generator test failed.");
  }

  console.log("\nCOMBINATION GENERATOR TEST PASSED.");
}

test();
