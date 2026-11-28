function calculateRangeComposition(draws, game) {
  const totalRange = game.maxNumber - game.minNumber + 1;

  const baseSize = Math.floor(totalRange / 3);
  const remainder = totalRange % 3;

  // Keep the same range distribution as distribution.calculator.js.
  // Any remaining numbers are assigned to the high range.
  const lowSize = baseSize;
  const middleSize = baseSize;

  const ranges = {
    low: {
      min: game.minNumber,
      max: game.minNumber + lowSize - 1,
    },
    middle: {
      min: game.minNumber + lowSize,
      max: game.minNumber + lowSize + middleSize - 1,
    },
    high: {
      min: game.minNumber + lowSize + middleSize,
      max: game.maxNumber,
    },
  };

  const compositionFrequency = new Map();
  const drawCompositions = [];

  for (const draw of draws) {
    const low = draw.numbers.filter(
      (number) => number >= ranges.low.min && number <= ranges.low.max,
    ).length;

    const middle = draw.numbers.filter(
      (number) => number >= ranges.middle.min && number <= ranges.middle.max,
    ).length;

    const high = draw.numbers.filter(
      (number) => number >= ranges.high.min && number <= ranges.high.max,
    ).length;

    const composition = `${low} low / ${middle} middle / ${high} high`;

    compositionFrequency.set(
      composition,
      (compositionFrequency.get(composition) || 0) + 1,
    );

    drawCompositions.push({
      date: draw.date,
      numbers: draw.numbers,
      low,
      middle,
      high,
      composition,
    });
  }

  const frequency = Array.from(
    compositionFrequency,
    ([composition, count]) => ({
      composition,
      count,
      percentage: draws.length
        ? Number(((count / draws.length) * 100).toFixed(2))
        : 0,
    }),
  ).sort(
    (a, b) => b.count - a.count || a.composition.localeCompare(b.composition),
  );

  const highestCount = frequency.length ? frequency[0].count : 0;

  const lowestCount = frequency.length
    ? Math.min(...frequency.map((item) => item.count))
    : 0;

  return {
    totalDraws: draws.length,
    ranges,

    mostCommonCompositions: frequency.filter(
      (item) => item.count === highestCount,
    ),

    leastCommonCompositions: frequency.filter(
      (item) => item.count === lowestCount,
    ),

    frequency,
    drawCompositions,
  };
}

module.exports = {
  calculateRangeComposition,
};
