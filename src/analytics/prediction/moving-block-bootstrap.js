const { createSeededRandom } = require("../../utils/random");

function calculateMean(values) {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function calculateStandardDeviation(values) {
  if (values.length < 2) return 0;

  const mean = calculateMean(values);

  const variance =
    values.reduce((total, value) => total + (value - mean) ** 2, 0) /
    (values.length - 1);

  return Math.sqrt(variance);
}

function calculateQuantile(values, probability) {
  const sorted = [...values].sort((a, b) => a - b);

  const position = (sorted.length - 1) * probability;
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);

  if (lowerIndex === upperIndex) {
    return sorted[lowerIndex];
  }

  const fraction = position - lowerIndex;

  return sorted[lowerIndex] * (1 - fraction) + sorted[upperIndex] * fraction;
}

function movingBlockBootstrap({
  differences,
  blockLength = 5,
  bootstrapSamples = 5000,
  seed = 12345,
} = {}) {
  if (!Array.isArray(differences) || differences.length < 2) {
    throw new Error("At least two paired differences are required.");
  }

  if (
    differences.some(
      (value) => typeof value !== "number" || !Number.isFinite(value),
    )
  ) {
    throw new Error("Differences must contain finite numbers.");
  }

  if (
    !Number.isInteger(blockLength) ||
    blockLength < 1 ||
    blockLength > differences.length
  ) {
    throw new Error("Invalid block length.");
  }

  if (!Number.isInteger(bootstrapSamples) || bootstrapSamples < 100) {
    throw new Error("At least 100 bootstrap samples are required.");
  }

  if (!Number.isInteger(seed)) {
    throw new Error("Seed must be an integer.");
  }

  const random = createSeededRandom(seed);

  const sampleCount = differences.length;
  const bootstrapMeans = [];

  for (let iteration = 0; iteration < bootstrapSamples; iteration++) {
    const resampled = [];

    while (resampled.length < sampleCount) {
      const startIndex = Math.floor(random() * sampleCount);

      for (
        let offset = 0;
        offset < blockLength && resampled.length < sampleCount;
        offset++
      ) {
        const index = (startIndex + offset) % sampleCount;

        resampled.push(differences[index]);
      }
    }

    bootstrapMeans.push(calculateMean(resampled));
  }

  const observedMean = calculateMean(differences);

  const standardError = calculateStandardDeviation(bootstrapMeans);

  const lowerBound = calculateQuantile(bootstrapMeans, 0.025);
  const upperBound = calculateQuantile(bootstrapMeans, 0.975);

  let interpretation = "inconclusive";

  if (lowerBound > 0) {
    interpretation = "aboveRandom";
  } else if (upperBound < 0) {
    interpretation = "belowRandom";
  }

  return {
    sampleCount,
    blockLength,
    bootstrapSamples,
    seed,

    observedMean: Number(observedMean.toFixed(4)),

    bootstrapStandardError: Number(standardError.toFixed(4)),

    confidenceInterval95: {
      lower: Number(lowerBound.toFixed(4)),
      upper: Number(upperBound.toFixed(4)),
    },

    interpretation,
  };
}

module.exports = {
  movingBlockBootstrap,
};
