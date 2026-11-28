const {
  movingBlockBootstrap,
} = require("../analytics/prediction/moving-block-bootstrap");

function test() {
  console.log("\nMOVING BLOCK BOOTSTRAP TEST");
  console.log("==========================");

  const differences = [
    0.2, -0.1, 0.3, 0.1, -0.2, 0.4, 0.1, -0.3, 0.2, 0.0, 0.3, -0.2, 0.1, 0.4,
    -0.1, 0.2, 0.0, -0.2, 0.3, 0.1,
  ];

  const options = {
    differences,
    blockLength: 5,
    bootstrapSamples: 5000,
    seed: 12345,
  };

  const first = movingBlockBootstrap(options);
  const second = movingBlockBootstrap(options);

  console.log("Observations:", first.sampleCount);
  console.log("Block length:", first.blockLength);
  console.log("Bootstrap samples:", first.bootstrapSamples);
  console.log("Observed mean:", first.observedMean);
  console.log("Bootstrap SE:", first.bootstrapStandardError);
  console.log("95% CI:", first.confidenceInterval95);
  console.log("Interpretation:", first.interpretation);

  const reproducible = JSON.stringify(first) === JSON.stringify(second);

  console.log("Same seed:", reproducible);

  if (!reproducible) {
    throw new Error("Bootstrap results are not reproducible.");
  }

  if (first.sampleCount !== differences.length) {
    throw new Error("Incorrect sample count.");
  }

  if (first.bootstrapSamples !== 5000) {
    throw new Error("Incorrect bootstrap sample count.");
  }

  if (first.confidenceInterval95.lower > first.confidenceInterval95.upper) {
    throw new Error("Invalid confidence interval.");
  }

  if (
    typeof first.bootstrapStandardError !== "number" ||
    !Number.isFinite(first.bootstrapStandardError)
  ) {
    throw new Error("Invalid bootstrap standard error.");
  }

  console.log("\nMOVING BLOCK BOOTSTRAP TEST PASSED.");
}

test();
