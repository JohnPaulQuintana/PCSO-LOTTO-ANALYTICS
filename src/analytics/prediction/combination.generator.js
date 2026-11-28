const { createSeededRandom } = require("../../utils/random");

function generateCombinations({
  minNumber = 1,
  maxNumber = 58,
  pickCount = 6,
  count = 1000,
  exclude = [],
  seed,
} = {}) {
  if (
    !Number.isInteger(minNumber) ||
    !Number.isInteger(maxNumber) ||
    minNumber < 1 ||
    maxNumber < minNumber
  ) {
    throw new Error("Invalid number range.");
  }

  if (
    !Number.isInteger(pickCount) ||
    pickCount < 1 ||
    pickCount > maxNumber - minNumber + 1
  ) {
    throw new Error("Invalid pick count.");
  }

  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Count must be a positive integer.");
  }

  if (!Array.isArray(exclude)) {
    throw new Error("Exclude must be an array.");
  }

  if (seed !== undefined && !Number.isInteger(seed)) {
    throw new Error("Seed must be an integer.");
  }

  const random = seed === undefined ? Math.random : createSeededRandom(seed);

  const excluded = new Set(
    exclude.map((combination) =>
      [...combination].sort((a, b) => a - b).join("-"),
    ),
  );

  const availableNumbers = Array.from(
    { length: maxNumber - minNumber + 1 },
    (_, index) => minNumber + index,
  );

  const combinations = new Map();

  const maxAttempts = count * 50;

  let attempts = 0;

  while (combinations.size < count && attempts < maxAttempts) {
    attempts++;

    const pool = [...availableNumbers];

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));

      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const combination = pool.slice(0, pickCount).sort((a, b) => a - b);

    const key = combination.join("-");

    if (excluded.has(key)) continue;

    combinations.set(key, combination);
  }

  return Array.from(combinations.values());
}

module.exports = {
  generateCombinations,
};
